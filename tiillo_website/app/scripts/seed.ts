
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Démarrage du seeding de la base de données...');

  // Créer un utilisateur admin test
  const adminPassword = await bcrypt.hash('johndoe123', 10);
  const testAdmin = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: adminPassword,
      firstName: 'John',
      lastName: 'Doe',
      role: 'admin',
      name: 'John Doe'
    },
  });

  // Créer des candidats de test
  const candidatePassword = await bcrypt.hash('password123', 10);
  
  const candidate1 = await prisma.user.upsert({
    where: { email: 'marie.dupont@email.com' },
    update: {},
    create: {
      email: 'marie.dupont@email.com',
      password: candidatePassword,
      firstName: 'Marie',
      lastName: 'Dupont',
      role: 'user',
      name: 'Marie Dupont'
    },
  });

  await prisma.candidateProfile.upsert({
    where: { userId: candidate1.id },
    update: {},
    create: {
      userId: candidate1.id,
      phone: '06 12 34 56 78',
      dateOfBirth: new Date('1995-03-15'),
      gender: 'F',
      city: 'Nice',
      postalCode: '06000',
      experience: '3 ans',
      skills: ['Service', 'Accueil client', 'Caisse'],
      languages: { francais: 5, anglais: 3, italien: 2 },
      availability: 'Immédiate',
      workType: ['seasonal', 'temporary'],
      desiredPositions: ['Serveuse', 'Hôtesse d\'accueil'],
      desiredSalary: 1800,
      isActive: true,
      isVerified: true,
      rating: 4.5,
      totalReviews: 12
    },
  });

  const candidate2 = await prisma.user.upsert({
    where: { email: 'julien.martin@email.com' },
    update: {},
    create: {
      email: 'julien.martin@email.com',
      password: candidatePassword,
      firstName: 'Julien',
      lastName: 'Martin',
      role: 'user',
      name: 'Julien Martin'
    },
  });

  await prisma.candidateProfile.upsert({
    where: { userId: candidate2.id },
    update: {},
    create: {
      userId: candidate2.id,
      phone: '06 98 76 54 32',
      dateOfBirth: new Date('1988-07-22'),
      gender: 'M',
      city: 'Ajaccio',
      postalCode: '20000',
      experience: '8 ans',
      skills: ['Cuisine', 'Pâtisserie', 'Gestion d\'équipe'],
      languages: { francais: 5, anglais: 4, espagnol: 3 },
      availability: 'Flexible',
      workType: ['permanent', 'seasonal'],
      desiredPositions: ['Chef de cuisine', 'Sous-chef'],
      desiredSalary: 2500,
      isActive: true,
      isVerified: true,
      rating: 4.8,
      totalReviews: 25
    },
  });

  // Créer des recruteurs de test
  const recruiterPassword = await bcrypt.hash('recruiter123', 10);
  
  const recruiter1 = await prisma.user.upsert({
    where: { email: 'contact@restaurant-marina.fr' },
    update: {},
    create: {
      email: 'contact@restaurant-marina.fr',
      password: recruiterPassword,
      firstName: 'Pierre',
      lastName: 'Rossi',
      role: 'recruiter',
      name: 'Pierre Rossi'
    },
  });

  await prisma.recruiterProfile.upsert({
    where: { userId: recruiter1.id },
    update: {},
    create: {
      userId: recruiter1.id,
      companyName: 'Restaurant Marina',
      companyType: 'restaurant',
      siret: '12345678901234',
      phone: '04 95 12 34 56',
      address: '15 Quai Napoléon',
      city: 'Bastia',
      postalCode: '20200',
      website: 'www.restaurant-marina.fr',
      description: 'Restaurant gastronomique face au port de Bastia. Spécialités corses et méditerranéennes.',
      isVerified: true,
      rating: 4.3,
      totalReviews: 18
    },
  });

  const recruiter2 = await prisma.user.upsert({
    where: { email: 'rh@hotel-imperial.com' },
    update: {},
    create: {
      email: 'rh@hotel-imperial.com',
      password: recruiterPassword,
      firstName: 'Sophie',
      lastName: 'Bernardi',
      role: 'recruiter',
      name: 'Sophie Bernardi'
    },
  });

  await prisma.recruiterProfile.upsert({
    where: { userId: recruiter2.id },
    update: {},
    create: {
      userId: recruiter2.id,
      companyName: 'Hôtel Impérial Palace',
      companyType: 'hotel',
      siret: '98765432109876',
      phone: '04 95 98 76 54',
      address: '25 Boulevard Paoli',
      city: 'Corte',
      postalCode: '20250',
      website: 'www.hotel-imperial.com',
      description: 'Hôtel 4 étoiles au cœur de la Corse. 120 chambres, restaurant gastronomique, spa et piscine.',
      isVerified: true,
      rating: 4.6,
      totalReviews: 32
    },
  });

  // Créer des offres d'emploi
  const jobOffer1 = await prisma.jobOffer.create({
    data: {
      title: 'Serveur/Serveuse expérimenté(e)',
      position: 'Serveur',
      category: 'Service',
      description: 'Nous recherchons un(e) serveur/serveuse expérimenté(e) pour notre restaurant face au port. Excellente présentation et connaissance des vins requises.',
      requirements: 'Expérience minimum 2 ans, bonne présentation, connaissance des vins',
      contractType: 'seasonal',
      salary: '1800-2200€ + pourboires',
      location: 'Bastia, Corse',
      startDate: new Date('2024-04-01'),
      endDate: new Date('2024-10-31'),
      isUrgent: true,
      isActive: true,
      viewCount: 45,
      applicationCount: 12,
      recruiterId: recruiter1.id
    },
  });

  const jobOffer2 = await prisma.jobOffer.create({
    data: {
      title: 'Réceptionniste H/F',
      position: 'Réceptionniste',
      category: 'Réception',
      description: 'Poste de réceptionniste dans hôtel 4 étoiles. Accueil clientèle internationale, gestion des réservations, coordination avec les services.',
      requirements: 'Anglais courant, expérience hôtellerie, maîtrise logiciels de réservation',
      contractType: 'seasonal',
      salary: '2000-2400€',
      location: 'Corte, Corse',
      startDate: new Date('2024-05-15'),
      endDate: new Date('2024-09-30'),
      isUrgent: false,
      isActive: true,
      viewCount: 78,
      applicationCount: 23,
      recruiterId: recruiter2.id
    },
  });

  // Créer des candidatures
  await prisma.jobApplication.create({
    data: {
      message: 'Bonjour, je suis très intéressée par votre offre. J\'ai 3 ans d\'expérience dans le service.',
      status: 'pending',
      candidateId: candidate1.id,
      jobOfferId: jobOffer1.id,
      appliedAt: new Date('2024-01-15')
    },
  });

  // Créer des abonnements
  await prisma.subscription.create({
    data: {
      type: 'basic',
      userType: 'candidate',
      price: 9.99,
      currency: 'EUR',
      interval: 'monthly',
      status: 'active',
      features: { applications: 5, priority: false, analytics: false },
      userId: candidate1.id
    },
  });

  await prisma.subscription.create({
    data: {
      type: 'premium',
      userType: 'recruiter',
      price: 49.99,
      currency: 'EUR',
      interval: 'monthly',
      status: 'active',
      features: { jobPosts: 10, priority: true, analytics: true, support: true },
      userId: recruiter1.id
    },
  });

  // Créer des données analytiques
  const today = new Date();
  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    await prisma.analytics.upsert({
      where: {
        date_metric: {
          date: date,
          metric: 'registrations'
        }
      },
      update: {},
      create: {
        date: date,
        metric: 'registrations',
        value: Math.floor(Math.random() * 20) + 5,
        metadata: { breakdown: { candidates: Math.floor(Math.random() * 15) + 3, recruiters: Math.floor(Math.random() * 5) + 1 } }
      }
    });

    await prisma.analytics.upsert({
      where: {
        date_metric: {
          date: date,
          metric: 'applications'
        }
      },
      update: {},
      create: {
        date: date,
        metric: 'applications',
        value: Math.floor(Math.random() * 50) + 10
      }
    });
  }

  console.log('✅ Seeding terminé avec succès !');
  console.log(`👤 Admin créé: ${testAdmin.email}`);
  console.log(`👥 Candidats créés: ${candidate1.email}, ${candidate2.email}`);
  console.log(`🏢 Recruteurs créés: ${recruiter1.email}, ${recruiter2.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Erreur lors du seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
