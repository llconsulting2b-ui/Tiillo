const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting local database seed...');

  const positionsSeed = [
    {
      name: 'Serveur',
      category: 'Service',
      description: 'Service en salle pour restaurant et bar.'
    },
    {
      name: 'Chef de cuisine',
      category: 'Cuisine',
      description: 'Gestion de brigade et elaboration des menus.'
    },
    {
      name: 'Barman',
      category: 'Bar',
      description: 'Preparation des cocktails et service bar.'
    },
    {
      name: 'Receptionniste',
      category: 'Reception',
      description: 'Accueil des clients et gestion des reservations.'
    }
  ];

  const positions = {};
  for (const data of positionsSeed) {
    const record = await prisma.position.upsert({
      where: { name: data.name },
      update: {
        category: data.category,
        description: data.description,
        isActive: true
      },
      create: {
        name: data.name,
        category: data.category,
        description: data.description
      }
    });
    positions[data.name] = record;
  }

  const adminPassword = await bcrypt.hash('admin123', 10);
  const recruiterPassword = await bcrypt.hash('test123', 10);
  const candidatePassword = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@tiillo.com' },
    update: {},
    create: {
      email: 'admin@tiillo.com',
      password: adminPassword,
      role: 'admin',
      firstName: 'Admin',
      lastName: 'Local',
      name: 'Admin Tiillo'
    }
  });

  const recruiter = await prisma.user.upsert({
    where: { email: 'test@restaurant.com' },
    update: {},
    create: {
      email: 'test@restaurant.com',
      password: recruiterPassword,
      role: 'recruiter',
      firstName: 'Claire',
      lastName: 'Martin',
      name: 'Restaurant Demo'
    }
  });

  const recruiterProfile = await prisma.recruiterProfile.upsert({
    where: { userId: recruiter.id },
    update: {},
    create: {
      userId: recruiter.id,
      companyName: 'Restaurant Demo',
      companyType: 'restaurant',
      siret: '12345678900011',
      phone: '0611223344',
      address: '10 Rue du Port',
      city: 'Ajaccio',
      postalCode: '20000',
      website: 'https://restaurant-demo.local',
      description: 'Restaurant saisonnier en bord de mer.',
      establishmentPhotos: [],
      hasAccommodation: true,
      accommodationDetails: 'Studios partages pour le personnel.',
      accommodationPhotos: [],
      hasTransport: false,
      hasMeals: true,
      hasUniform: true,
      hasTraining: true,
      benefits: ['Repas inclus', 'Equipe familiale'],
      workEnvironment: 'Service dynamique face a la mer.',
      teamSize: 15,
      cityInfo: 'Station balneaire en Corse.',
      nearbyAttractions: ['Plage', 'Port'],
      publicTransport: 'Bus urbain a proximite.',
      siretValidated: false,
      isVerified: true,
      rating: 4.2,
      totalReviews: 12
    }
  });

  const candidate = await prisma.user.upsert({
    where: { email: 'marie.dupont@email.com' },
    update: {},
    create: {
      email: 'marie.dupont@email.com',
      password: candidatePassword,
      role: 'user',
      firstName: 'Marie',
      lastName: 'Dupont',
      name: 'Marie Dupont'
    }
  });

  const candidateProfile = await prisma.candidateProfile.upsert({
    where: { userId: candidate.id },
    update: {},
    create: {
      userId: candidate.id,
      phone: '0601020304',
      dateOfBirth: new Date('1995-03-15'),
      gender: 'F',
      address: '5 Avenue du Soleil',
      city: 'Bastia',
      postalCode: '20200',
      experience: '3 ans en restauration',
      skills: ['Service en salle', 'Gestion des clients', 'Encaissement'],
      languages: { francais: 5, anglais: 3, italien: 2 },
      availability: 'Immediate',
      workType: ['seasonal', 'temporary'],
      desiredPositions: ['Serveur'],
      desiredSalary: 1800,
      cv: null,
      isActive: true,
      isVerified: true,
      rating: 4.5,
      totalReviews: 10
    }
  });

  if (positions['Serveur']) {
    await prisma.candidateDesiredPosition.upsert({
      where: {
        candidateProfileId_positionId: {
          candidateProfileId: candidateProfile.id,
          positionId: positions['Serveur'].id
        }
      },
      update: {},
      create: {
        candidateProfileId: candidateProfile.id,
        positionId: positions['Serveur'].id
      }
    });
  }

  const jobOffer = await prisma.jobOffer.upsert({
    where: { id: 'job-offer-serveur-local' },
    update: {
      isActive: true,
      recruiterId: recruiter.id
    },
    create: {
      id: 'job-offer-serveur-local',
      title: 'Serveur(se) saisonnier(e)',
      position: 'Serveur',
      positionId: positions['Serveur'] ? positions['Serveur'].id : null,
      category: 'Service',
      description: 'Service en salle pour restaurant saisonnier avec vue mer.',
      requirements: 'Experience 1 an, anglais intermediaire.',
      contractType: 'seasonal',
      salary: '1800 EUR nets + pourboires',
      location: 'Ajaccio, Corse',
      startDate: new Date('2024-06-01'),
      endDate: new Date('2024-09-30'),
      positionPhotos: [],
      workToolsPhotos: [],
      workEnvironmentDescription: 'Terrasse panoramique de 80 couverts.',
      benefits: ['Logement sur place', 'Repas inclus'],
      workSchedule: '39h par semaine, 2 jours off',
      dresscode: 'Tenue fournie',
      physicalRequirements: 'Station debout prolongee',
      languages: ['Francais', 'Anglais'],
      includesAccommodation: true,
      accommodationDescription: 'Studios partages avec cuisine equipee.',
      recruiterId: recruiter.id,
      viewCount: 0,
      applicationCount: 0
    }
  });

  await prisma.jobApplication.upsert({
    where: {
      candidateId_jobOfferId: {
        candidateId: candidate.id,
        jobOfferId: jobOffer.id
      }
    },
    update: {
      status: 'pending'
    },
    create: {
      message: 'Bonjour, je suis disponible des maintenant pour la saison estivale.',
      status: 'pending',
      candidateId: candidate.id,
      jobOfferId: jobOffer.id,
      appliedAt: new Date()
    }
  });

  await prisma.subscription.upsert({
    where: { id: 'sub_local_candidate' },
    update: {
      userId: candidate.id
    },
    create: {
      id: 'sub_local_candidate',
      type: 'premium',
      userType: 'candidate',
      price: 9.99,
      currency: 'EUR',
      interval: 'monthly',
      status: 'active',
      features: { applications: 10, matching: true },
      userId: candidate.id
    }
  });

  await prisma.subscription.upsert({
    where: { id: 'sub_local_recruiter' },
    update: {
      userId: recruiter.id
    },
    create: {
      id: 'sub_local_recruiter',
      type: 'business',
      userType: 'recruiter',
      price: 59.9,
      currency: 'EUR',
      interval: 'monthly',
      status: 'active',
      features: { jobPosts: 10, analytics: true, support: 'priority' },
      userId: recruiter.id
    }
  });

  console.log('Local database seed completed.');
  console.log(`Admin: ${admin.email} / admin123`);
  console.log(`Recruiter: ${recruiter.email} / test123`);
  console.log(`Candidate: ${candidate.email} / password123`);
}

main()
  .catch((error) => {
    console.error('Seed failed', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
