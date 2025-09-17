
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUserId() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'llconsulting2b@gmail.com' },
      include: {
        recruiterProfile: true
      }
    });
    
    if (user) {
      console.log(`✅ Utilisateur trouvé:`);
      console.log(`   ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Nom: ${user.name}`);
      console.log(`   Rôle: ${user.role}`);
      console.log(`   Nom compagnie: ${user.recruiterProfile?.companyName || 'Non défini'}`);
      
      // Maintenant vérifier les offres liées à cet ID
      const offers = await prisma.jobOffer.findMany({
        where: { recruiterId: user.id }
      });
      
      console.log(`\n📊 Offres liées à cet ID (${user.id}):`);
      console.log(`   Nombre total: ${offers.length}`);
      offers.forEach((offer, index) => {
        console.log(`   ${index + 1}. "${offer.title}" - ${offer.moderationStatus}`);
      });
      
    } else {
      console.log('❌ Utilisateur non trouvé');
    }
    
    await prisma.$disconnect();
    
  } catch (error) {
    console.error('❌ Erreur:', error);
    await prisma.$disconnect();
  }
}

checkUserId();
