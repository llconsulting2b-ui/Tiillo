
import { config } from 'dotenv';
config({ path: '.env' });
import { prisma } from '../lib/db';

async function debugJobs() {
  try {
    console.log('🔍 Vérification des offres d\'emploi en base de données...\n');
    
    // Compter toutes les offres
    const totalJobs = await prisma.jobOffer.count();
    console.log(`📊 Total des offres d'emploi: ${totalJobs}`);
    
    // Compter par statut de modération
    const jobsByStatus = await prisma.jobOffer.groupBy({
      by: ['moderationStatus'],
      _count: true
    });
    
    console.log('\n📋 Répartition par statut de modération:');
    jobsByStatus.forEach((status: any) => {
      console.log(`  - ${status.moderationStatus}: ${status._count} offres`);
    });
    
    // Récupérer les 5 dernières offres créées
    const recentJobs = await prisma.jobOffer.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        position: true,
        moderationStatus: true,
        createdAt: true,
        recruiterId: true,
        recruiter: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });
    
    console.log('\n📝 Les 5 dernières offres créées:');
    recentJobs.forEach((job, index) => {
      console.log(`  ${index + 1}. ${job.title} - ${job.position}`);
      console.log(`     ID: ${job.id}`);
      console.log(`     Statut: ${job.moderationStatus}`);
      console.log(`     Créé le: ${job.createdAt.toLocaleString()}`);
      console.log(`     Recruteur: ${job.recruiter?.name || job.recruiter?.email} (ID: ${job.recruiterId})`);
      console.log('');
    });
    
    // Vérifier les utilisateurs de type établissement
    const establishments = await prisma.user.findMany({
      where: { role: 'user' }, // Les établissements ont le rôle 'user'
      take: 3,
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      }
    });
    
    console.log('\n🏢 Établissements récents:');
    establishments.forEach((establishment, index) => {
      console.log(`  ${index + 1}. ${establishment.name || establishment.email}`);
      console.log(`     ID: ${establishment.id}`);
      console.log(`     Email: ${establishment.email}`);
      console.log('');
    });
    
  } catch (error) {
    console.error('❌ Erreur lors du diagnostic:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugJobs();
