
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugJobOffers() {
  try {
    console.log('🔍 Vérification des offres d\'emploi dans la base...\n');
    
    // Récupérer toutes les offres
    const allOffers = await prisma.jobOffer.findMany({
      include: {
        recruiter: {
          select: {
            id: true,
            email: true,
            name: true,
            recruiterProfile: {
              select: {
                companyName: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`📊 Total offres d'emploi : ${allOffers.length}\n`);
    
    if (allOffers.length > 0) {
      // Statistiques par statut
      const statusStats = allOffers.reduce((acc, offer) => {
        acc[offer.moderationStatus] = (acc[offer.moderationStatus] || 0) + 1;
        return acc;
      }, {});
      
      console.log('📈 Statistiques par statut:');
      Object.entries(statusStats).forEach(([status, count]) => {
        console.log(`  - ${status}: ${count}`);
      });
      
      console.log('\n📋 Liste détaillée des offres:\n');
      
      allOffers.forEach((offer, index) => {
        const statusEmoji = offer.moderationStatus === 'pending' ? '🟡' :
                           offer.moderationStatus === 'approved' ? '🟢' :
                           offer.moderationStatus === 'rejected' ? '🔴' : '⚫';
        
        console.log(`${index + 1}. ${statusEmoji} "${offer.title}"`);
        console.log(`   📧 Recruteur: ${offer.recruiter.email} (${offer.recruiter.recruiterProfile?.companyName || 'Non défini'})`);
        console.log(`   📊 Statut: ${offer.moderationStatus}`);
        console.log(`   📅 Créée le: ${new Date(offer.createdAt).toLocaleString('fr-FR')}`);
        console.log(`   📍 Lieu: ${offer.location}`);
        console.log(`   💼 Poste: ${offer.position}`);
        console.log(`   🏃 Urgente: ${offer.isUrgent ? 'Oui' : 'Non'}`);
        console.log(`   ✅ Active: ${offer.isActive ? 'Oui' : 'Non'}`);
        
        if (offer.moderationStatus === 'approved') {
          console.log(`   👍 Approuvée le: ${offer.moderatedAt ? new Date(offer.moderatedAt).toLocaleString('fr-FR') : 'Date inconnue'}`);
        } else if (offer.moderationStatus === 'rejected') {
          console.log(`   👎 Rejetée le: ${offer.moderatedAt ? new Date(offer.moderatedAt).toLocaleString('fr-FR') : 'Date inconnue'}`);
          if (offer.moderationNotes) {
            console.log(`   💬 Commentaire: ${offer.moderationNotes}`);
          }
        }
        
        console.log('   ─────────────────────────────────────────\n');
      });
      
      // Vérifier spécifiquement pour l'email llconsulting2b@gmail.com
      console.log('🔍 Recherche spécifique pour llconsulting2b@gmail.com:\n');
      const userOffers = allOffers.filter(offer => 
        offer.recruiter.email === 'llconsulting2b@gmail.com'
      );
      
      if (userOffers.length > 0) {
        console.log(`✅ ${userOffers.length} offre(s) trouvée(s) pour cet utilisateur:\n`);
        userOffers.forEach((offer, index) => {
          console.log(`${index + 1}. "${offer.title}" - Statut: ${offer.moderationStatus}`);
        });
      } else {
        console.log('❌ Aucune offre trouvée pour cet email');
      }
      
    } else {
      console.log('⚠️  Aucune offre d\'emploi dans la base de données');
    }
    
    await prisma.$disconnect();
    
  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

debugJobOffers();
