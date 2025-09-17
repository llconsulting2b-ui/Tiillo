
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Vérification du profil de Marie Dupont...\n');

  // Trouver Marie Dupont
  const marie = await prisma.user.findUnique({
    where: { email: 'marie.dupont@email.com' },
    include: {
      candidateProfile: {
        include: {
          desiredPositionIds: {
            include: {
              position: true
            }
          }
        }
      }
    }
  });

  if (!marie) {
    console.log('❌ Marie Dupont non trouvée');
    return;
  }

  console.log('👤 Profil de Marie Dupont:');
  console.log(`   📧 Email: ${marie.email}`);
  console.log(`   🏙️ Ville: ${marie.candidateProfile?.city || 'Non renseigné'}`);
  console.log(`   📝 Expérience: ${marie.candidateProfile?.experience || 'Non renseigné'}`);
  console.log(`   🎯 Postes recherchés (legacy): ${marie.candidateProfile?.desiredPositions || []}`);
  console.log(`   🎯 Postes recherchés (nouveau): ${marie.candidateProfile?.desiredPositionIds.map(dp => dp.position.name) || []}`);
  console.log(`   💡 Compétences: ${marie.candidateProfile?.skills || []}`);
  console.log(`   ✅ Actif: ${marie.candidateProfile?.isActive}`);

  console.log('\n🔍 Recherche des offres recommandées...\n');

  // Simuler l'algorithme de matching
  let jobOffers = await prisma.jobOffer.findMany({
    where: {
      isActive: true,
      moderationStatus: 'approved'
    },
    include: {
      recruiter: {
        include: {
          recruiterProfile: true
        }
      }
    }
  });

  console.log(`📋 Total des offres actives et approuvées: ${jobOffers.length}\n`);

  // Filtrer selon le profil de Marie
  const candidateProfile = marie.candidateProfile;
  if (candidateProfile) {
    // Récupérer toutes les positions désirées (legacy + nouveau)
    let desiredPositions: string[] = [];
    
    // Legacy field
    if (candidateProfile.desiredPositions && candidateProfile.desiredPositions.length > 0) {
      desiredPositions = [...candidateProfile.desiredPositions];
    }
    
    // New field
    if (candidateProfile.desiredPositionIds && candidateProfile.desiredPositionIds.length > 0) {
      const newPositions = candidateProfile.desiredPositionIds.map(dp => dp.position.name);
      desiredPositions = [...desiredPositions, ...newPositions];
    }

    console.log(`🎯 Positions recherchées par Marie: ${desiredPositions}`);

    if (desiredPositions.length > 0) {
      // Filtrer par position
      const matchingOffers = jobOffers.filter(offer => {
        const matches = desiredPositions.some(pos => 
          offer.position.toLowerCase().includes(pos.toLowerCase()) ||
          pos.toLowerCase().includes(offer.position.toLowerCase()) ||
          offer.title.toLowerCase().includes(pos.toLowerCase())
        );
        
        if (matches) {
          console.log(`✅ Match trouvé: ${offer.title} (${offer.position}) - ${offer.recruiter.recruiterProfile?.companyName}`);
        } else {
          console.log(`❌ Pas de match: ${offer.title} (${offer.position}) - ${offer.recruiter.recruiterProfile?.companyName}`);
        }
        
        return matches;
      });

      console.log(`\n🎯 Offres correspondantes: ${matchingOffers.length}`);
      
      for (const offer of matchingOffers) {
        console.log(`   - ${offer.title} chez ${offer.recruiter.recruiterProfile?.companyName}`);
        console.log(`     Position: ${offer.position}`);
        console.log(`     Ville: ${offer.location}`);
        console.log('');
      }
    } else {
      console.log('⚠️ Aucune position désirée définie pour Marie');
    }
  }

  console.log('\n📊 Détails de toutes les offres:');
  for (const offer of jobOffers) {
    console.log(`🏢 ${offer.recruiter.recruiterProfile?.companyName}`);
    console.log(`   💼 ${offer.title}`);
    console.log(`   📍 Position: ${offer.position}`);
    console.log(`   🏙️ Ville: ${offer.location}`);
    console.log(`   📅 Statut: ${offer.moderationStatus}`);
    console.log('');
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
