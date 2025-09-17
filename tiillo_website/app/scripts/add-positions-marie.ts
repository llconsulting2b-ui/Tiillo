
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Ajout de positions désirées à Marie Dupont...\n');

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

  if (!marie || !marie.candidateProfile) {
    console.log('❌ Marie Dupont ou son profil candidat non trouvé');
    return;
  }

  console.log('👤 Profil actuel de Marie:');
  console.log(`   🎯 Postes recherchés (legacy): ${marie.candidateProfile.desiredPositions || []}`);
  console.log(`   🎯 Postes recherchés (nouveau): ${marie.candidateProfile.desiredPositionIds.map(dp => dp.position.name) || []}`);
  console.log(`   💡 Compétences: ${marie.candidateProfile.skills || []}`);

  // Récupérer quelques positions appropriées pour ses compétences
  const availablePositions = await prisma.position.findMany({
    where: {
      OR: [
        { name: { contains: 'Serveur', mode: 'insensitive' } },
        { name: { contains: 'Réception', mode: 'insensitive' } },
        { name: { contains: 'Accueil', mode: 'insensitive' } },
        { name: { contains: 'Barman', mode: 'insensitive' } },
        { name: { contains: 'Chef de rang', mode: 'insensitive' } }
      ]
    }
  });

  console.log(`\n📋 Positions disponibles appropriées pour Marie: ${availablePositions.length}`);
  for (const pos of availablePositions) {
    console.log(`   - ${pos.name}`);
  }

  // Sélectionner 3-4 positions qui correspondent à ses compétences
  const positionsToAdd = availablePositions.slice(0, 4);

  if (positionsToAdd.length === 0) {
    console.log('❌ Aucune position appropriée trouvée');
    return;
  }

  console.log(`\n✅ Ajout de ${positionsToAdd.length} positions à Marie:`);

  // Ajouter les positions dans le nouveau système
  for (const position of positionsToAdd) {
    try {
      await prisma.candidateDesiredPosition.create({
        data: {
          candidateProfileId: marie.candidateProfile.id,
          positionId: position.id
        }
      });
      console.log(`   ✅ Ajouté: ${position.name}`);
    } catch (error) {
      console.log(`   ⚠️ ${position.name} déjà présent ou erreur:`, error);
    }
  }

  // Mettre à jour aussi le champ legacy pour compatibilité
  const legacyPositions = positionsToAdd.map(p => p.name);
  await prisma.candidateProfile.update({
    where: { id: marie.candidateProfile.id },
    data: {
      desiredPositions: legacyPositions
    }
  });

  console.log(`\n🎯 Positions mises à jour (legacy): ${legacyPositions.join(', ')}`);

  // Vérifier le résultat
  const updatedProfile = await prisma.candidateProfile.findUnique({
    where: { id: marie.candidateProfile.id },
    include: {
      desiredPositionIds: {
        include: {
          position: true
        }
      }
    }
  });

  console.log(`\n✅ Profil mis à jour de Marie:`);
  console.log(`   🎯 Postes recherchés (legacy): ${updatedProfile?.desiredPositions || []}`);
  console.log(`   🎯 Postes recherchés (nouveau): ${updatedProfile?.desiredPositionIds.map(dp => dp.position.name) || []}`);

  console.log('\n🎉 Marie peut maintenant voir plus d\'offres dans son feed !');
}

main()
  .catch((e) => {
    console.error('❌ Erreur:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
