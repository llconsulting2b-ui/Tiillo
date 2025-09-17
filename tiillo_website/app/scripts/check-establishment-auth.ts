
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Charger les variables d'environnement
dotenv.config();

const prisma = new PrismaClient();

async function checkEstablishmentAuth() {
  try {
    console.log('🔍 Vérification de l\'authentification établissement...\n');

    // 1. Compter les utilisateurs établissement
    const recruiterUsers = await prisma.user.findMany({
      where: { role: 'recruiter' },
      include: {
        recruiterProfile: true
      }
    });

    console.log(`📊 Nombre d'utilisateurs établissement trouvés: ${recruiterUsers.length}\n`);

    if (recruiterUsers.length === 0) {
      console.log('❌ Aucun utilisateur établissement trouvé');
      
      // Créer un utilisateur établissement de test
      console.log('🔨 Création d\'un utilisateur établissement de test...');
      
      const hashedPassword = await bcrypt.hash('Test123!', 12);
      
      const testUser = await prisma.user.create({
        data: {
          email: 'test@etablissement.com',
          password: hashedPassword,
          name: 'Établissement Test',
          firstName: 'Test',
          lastName: 'Établissement',
          role: 'recruiter',
          recruiterProfile: {
            create: {
              companyName: 'Restaurant Test',
              companyType: 'restaurant',
              phone: '0123456789',
              city: 'Paris',
              description: 'Restaurant test pour Tiillo',
              isVerified: true
            }
          }
        },
        include: {
          recruiterProfile: true
        }
      });

      console.log('✅ Utilisateur établissement créé:');
      console.log(`   Email: ${testUser.email}`);
      console.log(`   Mot de passe: Test123!`);
      console.log(`   Entreprise: ${testUser.recruiterProfile?.companyName}`);
    } else {
      console.log('📋 Liste des établissements existants:');
      recruiterUsers.forEach((user, index) => {
        console.log(`   ${index + 1}. Email: ${user.email}`);
        console.log(`      Nom: ${user.name}`);
        console.log(`      Entreprise: ${user.recruiterProfile?.companyName || 'N/A'}`);
        console.log(`      Vérifié: ${user.recruiterProfile?.isVerified ? '✅' : '❌'}`);
        console.log('');
      });
    }

    // 2. Tester la connexion avec le premier utilisateur
    if (recruiterUsers.length > 0) {
      const firstUser = recruiterUsers[0];
      console.log(`🧪 Test de connexion avec: ${firstUser.email}`);
      
      // Simuler une connexion
      try {
        const testPassword = 'Test123!'; // Mot de passe de test
        const isValid = await bcrypt.compare(testPassword, firstUser.password);
        
        if (isValid) {
          console.log('✅ Connexion test réussie avec mot de passe: Test123!');
        } else {
          console.log('❌ Échec de la connexion test. Le mot de passe pourrait avoir changé.');
          console.log('🔄 Réinitialisation du mot de passe...');
          
          const newHashedPassword = await bcrypt.hash('Test123!', 12);
          await prisma.user.update({
            where: { id: firstUser.id },
            data: { password: newHashedPassword }
          });
          
          console.log('✅ Mot de passe réinitialisé à: Test123!');
        }
      } catch (error) {
        console.error('❌ Erreur lors du test de connexion:', error);
      }
    }

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkEstablishmentAuth();
