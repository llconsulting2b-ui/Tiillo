
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Création de 8 établissements avec leurs offres d\'emploi...');

  // Récupérer les positions existantes
  const positions = await prisma.position.findMany({
    select: { id: true, name: true }
  });

  if (positions.length === 0) {
    console.log('❌ Aucune position trouvée. Veuillez d\'abord exécuter le seeding principal.');
    return;
  }

  console.log(`📋 ${positions.length} positions disponibles:`, positions.map(p => p.name));

  // Données des 8 établissements
  const establishments = [
    {
      name: 'Le Grand Café de Paris',
      email: 'contact@grandcafeparis.fr',
      companyType: 'Brasserie',
      city: 'Paris',
      description: 'Brasserie parisienne historique située en plein cœur de Saint-Germain-des-Prés, réputée pour son ambiance authentique et sa cuisine traditionnelle française.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop'
      ],
      rating: 4.5,
      totalReviews: 128,
      jobs: [
        {
          title: 'Serveur/se expérimenté(e) - Service en salle',
          position: 'Serveur',
          description: 'Nous recherchons un(e) serveur(se) passionné(e) pour rejoindre notre équipe dans notre brasserie parisienne. Vous serez en charge d\'accueillir nos clients et de leur offrir une expérience gastronomique mémorable.',
          contractType: 'CDI',
          salary: '2200€ - 2800€',
          benefits: ['Tickets restaurant', 'Primes de service', 'Formation continue'],
          languages: ['Français', 'Anglais'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=800&h=600&fit=crop'
          ]
        },
        {
          title: 'Cuisinier de partie - Brigade cuisine',
          position: 'Cuisinier',
          description: 'Rejoignez notre brigade de cuisine dans une brasserie emblématique de Paris. Poste de cuisinier de partie pour candidat motivé souhaitant évoluer dans un environnement gastronomique exigeant.',
          contractType: 'CDI',
          salary: '2400€ - 3000€',
          benefits: ['Repas fournis', 'Évolution de carrière', '13ème mois'],
          languages: ['Français'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Hôtel des Alpes',
      email: 'recrutement@hoteldesalpes.com',
      companyType: 'Hôtel',
      city: 'Chamonix',
      description: 'Hôtel 4 étoiles situé au pied du Mont-Blanc, offrant une vue exceptionnelle sur la vallée de Chamonix. Nous proposons un service haut de gamme dans un cadre montagnard unique.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&h=600&fit=crop'
      ],
      hasAccommodation: true,
      accommodationDescription: 'Logement fourni dans résidence du personnel avec vue montagne',
      accommodationPhotos: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&h=600&fit=crop'
      ],
      rating: 4.7,
      totalReviews: 89,
      jobs: [
        {
          title: 'Réceptionniste H/F - Accueil clientèle',
          position: 'Réceptionniste',
          description: 'Nous cherchons un(e) réceptionniste pour assurer l\'accueil de notre clientèle internationale dans notre hôtel 4 étoiles. Maîtrise de l\'anglais indispensable.',
          contractType: 'Saisonnier',
          salary: '2000€ - 2400€',
          benefits: ['Logement fourni', 'Forfait ski', 'Primes performance'],
          languages: ['Français', 'Anglais', 'Allemand'],
          includesAccommodation: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop'
          ]
        },
        {
          title: 'Femme/Valet de chambre - Étages',
          position: 'Femme de chambre',
          description: 'Poste de gouvernante d\'étage dans hôtel haut de gamme. Vous serez responsable de l\'entretien et de la préparation des chambres selon nos standards de qualité élevés.',
          contractType: 'Saisonnier',
          salary: '1800€ - 2200€',
          benefits: ['Logement inclus', 'Repas fournis', 'Transport'],
          languages: ['Français'],
          includesAccommodation: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1584132915807-fd1f5fbc078f?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'La Plage Dorée',
      email: 'jobs@plage-doree.fr',
      companyType: 'Restaurant de plage',
      city: 'Cannes',
      description: 'Restaurant de plage privée sur la Croisette cannoise. Ambiance décontractée le jour, sophistiquée le soir. Une adresse incontournable de la Côte d\'Azur.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=600&fit=crop',
        'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjZbLPtO8N5rK71j5zgtcAKFERs8o_Of_LpYG2Kf8aukQuQGZLSwq_paAqMjtv7gmKdMyK1yjSJeOknWOsyEYV7S5WqyU-bouHXKfDnGjKgyJRBVfkeihju3p-sFaQn3sP66cc4PhyphenhyphenHUgW9q0-ojUVrg39K1ng5uxyGDq-zDUK5W98bp_H_fbpmSnRjDHA9/s5712/Cannes%20beach%20restaurants10.jpg'
      ],
      hasTransport: true,
      hasMeals: true,
      rating: 4.3,
      totalReviews: 156,
      jobs: [
        {
          title: 'Chef de rang - Service plage et restaurant',
          position: 'Chef de rang',
          description: 'Recherchons chef de rang expérimenté pour service sur notre plage privée et restaurant gastronomique. Clientèle haut de gamme, ambiance premium.',
          contractType: 'Saisonnier',
          salary: '2500€ - 3200€',
          benefits: ['Pourboires élevés', 'Repas fournis', 'Transport', 'Logement aidé'],
          languages: ['Français', 'Anglais', 'Italien'],
          isUrgent: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1428515613728-6b4607e44363?w=800&h=600&fit=crop'
          ]
        },
        {
          title: 'Commis de bar - Cocktails et service',
          position: 'Barman',
          description: 'Rejoignez notre équipe bar pour la saison estivale ! Préparation de cocktails, service au bar de plage et en soirée. Formation cocktails assurée.',
          contractType: 'Saisonnier',
          salary: '2200€ - 2800€',
          benefits: ['Formation cocktails', 'Pourboires', 'Repas', 'Ambiance jeune'],
          languages: ['Français', 'Anglais'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Brasserie du Marché',
      email: 'rh@brasseriedumarche.com',
      companyType: 'Brasserie',
      city: 'Lyon',
      description: 'Brasserie lyonnaise traditionnelle située aux Halles de Lyon. Spécialisée dans la cuisine du terroir lyonnais et les bouchons authentiques.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?w=800&h=600&fit=crop'
      ],
      hasTraining: true,
      rating: 4.1,
      totalReviews: 203,
      jobs: [
        {
          title: 'Commis de cuisine - Apprentissage',
          position: 'Commis de cuisine',
          description: 'Opportunité d\'apprentissage dans une brasserie lyonnaise réputée. Formation à la cuisine traditionnelle lyonnaise, bouchons et spécialités régionales.',
          contractType: 'Stage',
          salary: '800€ - 1200€',
          benefits: ['Formation complète', 'Repas fournis', 'Certification', 'Évolution rapide'],
          languages: ['Français'],
          positionPhotos: [
            'https://i.ytimg.com/vi/OLhPfGa1ZWs/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLC0yF5-1ugIyBHVjH3LoWluvxDo7w'
          ]
        },
        {
          title: 'Serveur polyvalent - Brasserie et terrasse',
          position: 'Serveur',
          description: 'Serveur polyvalent pour brasserie lyonnaise animée. Service en salle et terrasse, conseil clientèle sur spécialités lyonnaises et vins régionaux.',
          contractType: 'CDD',
          salary: '2100€ - 2600€',
          benefits: ['Primes', 'Formation vins', 'Horaires flexibles', 'Équipe sympa'],
          languages: ['Français'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Le Château Resort & Spa',
      email: 'careers@chateau-resort.fr',
      companyType: 'Hôtel de luxe',
      city: 'Bordeaux',
      description: 'Hôtel 5 étoiles dans un château du XVIIIe siècle au cœur des vignobles bordelais. Spa, restaurant gastronomique et expériences œnotouristiques uniques.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop'
      ],
      hasAccommodation: true,
      hasTransport: true,
      hasTraining: true,
      accommodationDescription: 'Logements dans dépendances du château, cadre exceptionnel',
      rating: 4.9,
      totalReviews: 67,
      jobs: [
        {
          title: 'Sommelier - Restaurant gastronomique',
          position: 'Sommelier',
          description: 'Sommelier expérimenté recherché pour notre restaurant gastronomique étoilé. Conseil clientèle, accord mets-vins, gestion cave de 2000 références.',
          contractType: 'CDI',
          salary: '3500€ - 4500€',
          benefits: ['Logement château', 'Formation continue', 'Primes excellence'],
          languages: ['Français', 'Anglais'],
          includesAccommodation: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop'
          ]
        },
        {
          title: 'Spa Manager - Gestion bien-être',
          position: 'Manager',
          description: 'Manager spa recherché pour superviser notre espace bien-être de 800m². Gestion équipe, développement soins, relation clientèle haut de gamme.',
          contractType: 'CDI',
          salary: '3800€ - 4800€',
          benefits: ['Logement inclus', 'Soins gratuits', 'Prime objectifs', 'Formation'],
          languages: ['Français', 'Anglais'],
          includesAccommodation: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1600334129128-685c5582fd35?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Pizzeria Napoli',
      email: 'emploi@pizzerianapoli.fr',
      companyType: 'Pizzeria',
      city: 'Marseille',
      description: 'Authentique pizzeria napolitaine dans le Vieux-Port de Marseille. Four à bois, pâtes fraîches et produits italiens importés. Ambiance familiale et chaleureuse.',
      establishmentPhotos: [
        'https://i.ytimg.com/vi/d9Ejt5iFM50/maxresdefault.jpg',
        'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=800&h=600&fit=crop'
      ],
      hasMeals: true,
      hasUniform: true,
      rating: 4.4,
      totalReviews: 312,
      jobs: [
        {
          title: 'Pizzaiolo traditionnel - Four à bois',
          position: 'Pizzaiolo',
          description: 'Pizzaiolo expérimenté pour pizzeria authentique. Maîtrise du four à bois, pâte napolitaine traditionnelle. Formation possible si motivation.',
          contractType: 'CDI',
          salary: '2300€ - 2900€',
          benefits: ['Repas fournis', 'Primes weekend', 'Formation Italie possible'],
          languages: ['Français', 'Italien appréciés'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=800&h=600&fit=crop'
          ]
        },
        {
          title: 'Serveur italien - Accueil et service',
          position: 'Serveur',
          description: 'Serveur pour pizzeria familiale marseillaise. Accueil chaleureux, conseil cartes, ambiance méditerranéenne. Italien bienvenu mais pas obligatoire.',
          contractType: 'CDI',
          salary: '2000€ - 2500€',
          benefits: ['Pourboires', 'Repas offerts', 'Horaires flexibles', 'Ambiance familiale'],
          languages: ['Français', 'Italien apprécié'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Le Bistrot du Coin',
      email: 'contact@bistrotducoin.fr',
      companyType: 'Bistrot',
      city: 'Toulouse',
      description: 'Bistrot convivial dans le centre historique de Toulouse. Cuisine de bistrot moderne, vins naturels et ambiance décontractée. Clientèle locale et étudiante.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800&h=600&fit=crop'
      ],
      hasMeals: true,
      rating: 4.0,
      totalReviews: 189,
      jobs: [
        {
          title: 'Cuisinier bistrot - Carte courte et fraîche',
          position: 'Cuisinier',
          description: 'Cuisinier pour bistrot moderne toulousain. Carte courte renouvelée, produits frais et locaux, cuisine créative dans esprit bistrot.',
          contractType: 'CDD',
          salary: '2200€ - 2700€',
          benefits: ['Repas fournis', 'Créativité encouragée', 'Produits de qualité'],
          languages: ['Français'],
          positionPhotos: [
            'https://www.shutterstock.com/image-photo/bar-barman-serve-couple-alcohol-600nw-2260981009.jpg'
          ]
        },
        {
          title: 'Barman/Serveur - Service polyvalent',
          position: 'Barman',
          description: 'Poste polyvalent bar/service dans bistrot animé. Préparation cocktails simples, service au comptoir et en salle. Ambiance décontractée.',
          contractType: 'CDD',
          salary: '2100€ - 2600€',
          benefits: ['Pourboires corrects', 'Équipe jeune', 'Flexibilité horaires'],
          languages: ['Français'],
          positionPhotos: [
            'https://images.unsplash.com/photo-1544427920-c49ccfb85579?w=800&h=600&fit=crop'
          ]
        }
      ]
    },
    {
      name: 'Mountain Lodge',
      email: 'recrutement@mountain-lodge.fr',
      companyType: 'Auberge de montagne',
      city: 'Annecy',
      description: 'Auberge de montagne avec vue sur le lac d\'Annecy. Restaurant de spécialités savoyardes, bar à vin et hébergement en chalets. Cadre exceptionnel.',
      establishmentPhotos: [
        'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800&h=600&fit=crop',
        'https://images.unsplash.com/photo-1586375300773-8384e3e4916f?w=800&h=600&fit=crop'
      ],
      hasAccommodation: true,
      hasTransport: true,
      hasMeals: true,
      accommodationDescription: 'Chalet du personnel au bord du lac, cadre idyllique',
      rating: 4.6,
      totalReviews: 94,
      jobs: [
        {
          title: 'Chef de cuisine - Spécialités savoyardes',
          position: 'Chef de cuisine',
          description: 'Chef de cuisine pour auberge de montagne. Spécialités savoyardes, produits locaux, fondue et raclette. Gestion d\'équipe et créativité.',
          contractType: 'Saisonnier',
          salary: '3200€ - 4000€',
          benefits: ['Logement lac', 'Repas fournis', 'Sports montagne', 'Primes'],
          languages: ['Français'],
          includesAccommodation: true,
          isUrgent: true,
          positionPhotos: [
            'https://www.skamania.com/site/assets/files/16100/ska_3000x2000_websitebannermodeling_dining_2025.2000x1333.jpg?1uhevf'
          ]
        },
        {
          title: 'Serveur de restaurant - Service montagne',
          position: 'Serveur',
          description: 'Serveur pour restaurant d\'auberge avec vue lac. Service spécialités savoyardes, conseil vins et fromages. Clientèle touristique internationale.',
          contractType: 'Saisonnier',
          salary: '2300€ - 2900€',
          benefits: ['Logement fourni', 'Activités montagne', 'Pourboires', 'Formation'],
          languages: ['Français', 'Anglais', 'Allemand apprécié'],
          includesAccommodation: true,
          positionPhotos: [
            'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=800&h=600&fit=crop'
          ]
        }
      ]
    }
  ];

  // Créer les établissements et leurs offres
  let createdCount = 0;
  
  for (const estab of establishments) {
    try {
      console.log(`🏢 Création de l'établissement: ${estab.name}...`);

      // Vérifier si l'utilisateur existe déjà
      let user = await prisma.user.findUnique({
        where: { email: estab.email }
      });

      if (user) {
        console.log(`  ⚠️ Utilisateur ${estab.email} existe déjà, création des offres seulement...`);
      } else {
        // Créer l'utilisateur
        const hashedPassword = await bcrypt.hash('motdepasse123', 10);
        
        user = await prisma.user.create({
          data: {
            name: estab.name,
            email: estab.email,
            password: hashedPassword,
            role: 'recruiter'
          }
        });

        // Créer le profil recruteur
        await prisma.recruiterProfile.create({
          data: {
            userId: user.id,
            companyName: estab.name,
            companyType: estab.companyType,
            city: estab.city,
            description: estab.description,
            establishmentPhotos: estab.establishmentPhotos,
            hasAccommodation: estab.hasAccommodation || false,
            accommodationDetails: estab.accommodationDescription,
            accommodationPhotos: estab.accommodationPhotos || [],
            hasTransport: estab.hasTransport || false,
            hasMeals: estab.hasMeals || false,
            hasUniform: estab.hasUniform || false,
            hasTraining: estab.hasTraining || false,
            benefits: (estab as any).benefits || [],
            rating: estab.rating,
            totalReviews: estab.totalReviews,
            isVerified: true
          }
        });
      }

      // Créer les offres d'emploi
      for (const job of estab.jobs) {
        // Trouver la position correspondante
        const position = positions.find(p => 
          p.name.toLowerCase().includes(job.position.toLowerCase()) ||
          job.position.toLowerCase().includes(p.name.toLowerCase())
        );

        const jobOffer = await prisma.jobOffer.create({
          data: {
            title: job.title,
            position: job.position,
            positionId: position?.id,
            category: position?.name || job.position,
            description: job.description,
            contractType: job.contractType,
            salary: job.salary,
            location: estab.city,
            positionPhotos: job.positionPhotos || [],
            workToolsPhotos: [],
            benefits: job.benefits,
            languages: job.languages,
            includesAccommodation: (job as any).includesAccommodation || false,
            isUrgent: (job as any).isUrgent || false,
            moderationStatus: 'approved', // Pré-approuvé pour les tests
            recruiterId: user.id,
            startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Dans 7 jours
          }
        });

        console.log(`  ✅ Offre créée: ${job.title}`);
      }

      createdCount++;
      console.log(`✅ ${estab.name} créé avec succès (${estab.jobs.length} offres)`);
      
    } catch (error) {
      console.error(`❌ Erreur lors de la création de ${estab.name}:`, error);
    }
  }

  console.log(`\n🎉 Seeding terminé ! ${createdCount}/8 établissements créés avec succès.`);
}

main()
  .catch((e) => {
    console.error('❌ Erreur during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
