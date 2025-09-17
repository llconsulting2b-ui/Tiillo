
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('📊 Vérification des établissements créés...\n');

  // Récupérer tous les recruteurs avec leurs profils et offres
  const recruiters = await prisma.user.findMany({
    where: { role: 'recruiter' },
    include: {
      recruiterProfile: true,
      jobOffers: {
        where: { isActive: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  console.log(`🏢 Total des établissements: ${recruiters.length}\n`);

  for (const recruiter of recruiters) {
    const profile = recruiter.recruiterProfile;
    if (!profile) continue;

    console.log(`🏪 ${profile.companyName}`);
    console.log(`   📧 Email: ${recruiter.email}`);
    console.log(`   🏙️ Ville: ${profile.city}`);
    console.log(`   ⭐ Note: ${profile.rating}/5 (${profile.totalReviews} avis)`);
    console.log(`   ✅ Vérifié: ${profile.isVerified ? 'Oui' : 'Non'}`);
    
    if (profile.hasAccommodation) {
      console.log(`   🏠 Logement: Oui`);
    }
    if (profile.hasTransport) {
      console.log(`   🚗 Transport: Oui`);
    }
    if (profile.hasMeals) {
      console.log(`   🍽️ Repas: Oui`);
    }
    if (profile.hasTraining) {
      console.log(`   📚 Formation: Oui`);
    }

    console.log(`   💼 Offres d'emploi actives: ${recruiter.jobOffers.length}`);
    
    for (const offer of recruiter.jobOffers) {
      console.log(`      - ${offer.title} (${offer.contractType})`);
      console.log(`        💰 ${offer.salary || 'Salaire à négocier'}`);
      console.log(`        📍 ${offer.location}`);
      console.log(`        📅 Statut: ${offer.moderationStatus}`);
      if (offer.isUrgent) {
        console.log(`        🚨 URGENT`);
      }
    }

    console.log('');
  }

  // Statistiques globales
  const totalOffers = await prisma.jobOffer.count({ where: { isActive: true } });
  const approvedOffers = await prisma.jobOffer.count({ 
    where: { isActive: true, moderationStatus: 'approved' } 
  });
  const urgentOffers = await prisma.jobOffer.count({ 
    where: { isActive: true, isUrgent: true } 
  });

  console.log('📈 Statistiques globales:');
  console.log(`   💼 Total offres actives: ${totalOffers}`);
  console.log(`   ✅ Offres approuvées: ${approvedOffers}`);
  console.log(`   🚨 Offres urgentes: ${urgentOffers}`);

  const positions = await prisma.position.findMany({
    include: {
      _count: {
        select: {
          jobOffers: { where: { isActive: true } }
        }
      }
    },
    orderBy: {
      jobOffers: { _count: 'desc' }
    }
  });

  console.log('\n📋 Répartition par positions:');
  for (const position of positions.slice(0, 10)) {
    if (position._count.jobOffers > 0) {
      console.log(`   ${position.name}: ${position._count.jobOffers} offre(s)`);
    }
  }
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
