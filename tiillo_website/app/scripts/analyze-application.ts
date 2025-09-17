
import { config } from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Load environment variables
config();

const prisma = new PrismaClient();

interface AnalysisResult {
  category: string;
  issue: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'working' | 'broken' | 'partial' | 'missing';
  description: string;
  solution?: string;
}

async function analyzeApplication(): Promise<AnalysisResult[]> {
  const results: AnalysisResult[] = [];

  console.log('🔍 Analyse de l\'application Tiillo...\n');

  // 1. Test de la base de données
  try {
    const userCount = await prisma.user.count();
    const candidateCount = await prisma.candidateProfile.count();
    const recruiterCount = await prisma.recruiterProfile.count();
    const jobOfferCount = await prisma.jobOffer.count();
    const applicationCount = await prisma.jobApplication.count();
    
    console.log('📊 Statistiques de la base de données:');
    console.log(`   - Utilisateurs: ${userCount}`);
    console.log(`   - Profils candidats: ${candidateCount}`);
    console.log(`   - Profils recruteurs: ${recruiterCount}`);
    console.log(`   - Offres d'emploi: ${jobOfferCount}`);
    console.log(`   - Candidatures: ${applicationCount}\n`);

    if (userCount === 0) {
      results.push({
        category: 'Database',
        issue: 'Empty database',
        severity: 'critical',
        status: 'broken',
        description: 'Base de données vide - nécessite un seeding',
        solution: 'Exécuter npx prisma db seed'
      });
    }
  } catch (error) {
    results.push({
      category: 'Database',
      issue: 'Database connection failed',
      severity: 'critical',
      status: 'broken',
      description: `Erreur de connexion à la base de données: ${error}`,
      solution: 'Vérifier DATABASE_URL et l\'état de PostgreSQL'
    });
  }

  // 2. Test des API routes critiques
  const criticalRoutes = [
    '/api/candidat/connexion',
    '/api/etablissement/connexion',
    '/api/candidat/profil/test',
    '/api/etablissement/profil/test',
    '/api/job-applications',
    '/api/contracts',
    '/api/messages',
    '/api/admin/dashboard'
  ];

  console.log('🌐 Test des API routes critiques:');
  for (const route of criticalRoutes) {
    try {
      const response = await fetch(`http://localhost:3000${route}`);
      const status = response.status;
      
      if (status === 404) {
        results.push({
          category: 'API Routes',
          issue: `Missing route: ${route}`,
          severity: 'high',
          status: 'missing',
          description: `Route ${route} n'existe pas`,
          solution: `Créer la route ${route}`
        });
        console.log(`   ❌ ${route} - 404 Not Found`);
      } else if (status >= 500) {
        results.push({
          category: 'API Routes',
          issue: `Server error: ${route}`,
          severity: 'high',
          status: 'broken',
          description: `Route ${route} retourne une erreur serveur (${status})`,
          solution: `Corriger la logique de la route ${route}`
        });
        console.log(`   🔥 ${route} - ${status} Server Error`);
      } else {
        console.log(`   ✅ ${route} - ${status}`);
      }
    } catch (error) {
      results.push({
        category: 'API Routes',
        issue: `Route unreachable: ${route}`,
        severity: 'high',
        status: 'broken',
        description: `Impossible de tester ${route}: ${error}`,
        solution: `Vérifier le serveur et la route ${route}`
      });
      console.log(`   💥 ${route} - Error: ${error}`);
    }
  }

  // 3. Test des fonctionnalités métier
  console.log('\n💼 Test des fonctionnalités métier:');
  
  // Test du système de matching
  try {
    const matchingResponse = await fetch('http://localhost:3000/api/matching/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ candidateId: 'test', jobOfferId: 'test' })
    });
    
    if (matchingResponse.status === 404) {
      results.push({
        category: 'Business Logic',
        issue: 'Matching system missing',
        severity: 'high',
        status: 'missing',
        description: 'Système de matching non implémenté',
        solution: 'Implémenter l\'algorithme de matching candidat-offre'
      });
      console.log('   ❌ Système de matching - Non implémenté');
    } else {
      console.log('   ✅ Système de matching - Présent');
    }
  } catch (error) {
    console.log('   💥 Système de matching - Erreur de test');
  }

  // Test des évaluations
  try {
    const evaluationCount = await prisma.evaluation.count();
    if (evaluationCount === 0) {
      results.push({
        category: 'Business Logic',
        issue: 'No evaluations data',
        severity: 'medium',
        status: 'partial',
        description: 'Aucune évaluation en base de données',
        solution: 'Ajouter des données d\'évaluation de test'
      });
      console.log('   ⚠️  Évaluations - Pas de données');
    } else {
      console.log('   ✅ Évaluations - Données présentes');
    }
  } catch (error) {
    console.log('   💥 Évaluations - Erreur de test');
  }

  // 4. Test des composants UI critiques
  console.log('\n🎨 Composants UI critiques:');
  const uiComponents = [
    '/components/ui/messaging-improved.tsx',
    '/components/ui/profile-edit-modal.tsx', 
    '/components/ui/detailed-job-offer-card.tsx',
    '/components/ui/establishment-dashboard-new.tsx'
  ];

  const fs = require('fs');
  const path = require('path');

  for (const component of uiComponents) {
    const fullPath = path.join('/home/ubuntu/tiillo_website/app', component);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('TODO') || content.includes('PLACEHOLDER') || content.length < 1000) {
        results.push({
          category: 'UI Components',
          issue: `Incomplete component: ${component}`,
          severity: 'medium',
          status: 'partial',
          description: `Composant ${component} semble incomplet`,
          solution: `Compléter l'implémentation de ${component}`
        });
        console.log(`   ⚠️  ${component} - Possiblement incomplet`);
      } else {
        console.log(`   ✅ ${component} - Semble complet`);
      }
    } else {
      results.push({
        category: 'UI Components',
        issue: `Missing component: ${component}`,
        severity: 'high',
        status: 'missing',
        description: `Composant ${component} n'existe pas`,
        solution: `Créer le composant ${component}`
      });
      console.log(`   ❌ ${component} - Manquant`);
    }
  }

  return results;
}

async function generateReport(results: AnalysisResult[]) {
  console.log('\n📋 RAPPORT D\'ANALYSE\n');
  console.log('='.repeat(50));
  
  const categories = ['Database', 'API Routes', 'Business Logic', 'UI Components'];
  
  for (const category of categories) {
    const categoryResults = results.filter(r => r.category === category);
    if (categoryResults.length > 0) {
      console.log(`\n${category.toUpperCase()}:`);
      console.log('-'.repeat(category.length + 1));
      
      categoryResults.forEach(result => {
        const statusIcon = {
          'working': '✅',
          'broken': '🔥',
          'partial': '⚠️',
          'missing': '❌'
        }[result.status];
        
        const severityIcon = {
          'low': '🟢',
          'medium': '🟡', 
          'high': '🟠',
          'critical': '🔴'
        }[result.severity];
        
        console.log(`  ${statusIcon} ${severityIcon} ${result.issue}`);
        console.log(`     ${result.description}`);
        if (result.solution) {
          console.log(`     💡 Solution: ${result.solution}`);
        }
        console.log('');
      });
    }
  }
  
  // Statistiques
  const totalIssues = results.length;
  const criticalIssues = results.filter(r => r.severity === 'critical').length;
  const highIssues = results.filter(r => r.severity === 'high').length;
  const mediumIssues = results.filter(r => r.severity === 'medium').length;
  const lowIssues = results.filter(r => r.severity === 'low').length;
  
  console.log('\n📊 RÉSUMÉ:');
  console.log('='.repeat(15));
  console.log(`Total des problèmes identifiés: ${totalIssues}`);
  console.log(`🔴 Critiques: ${criticalIssues}`);
  console.log(`🟠 Élevés: ${highIssues}`);  
  console.log(`🟡 Moyens: ${mediumIssues}`);
  console.log(`🟢 Faibles: ${lowIssues}`);
  
  // Sauvegarde du rapport
  const reportData = {
    timestamp: new Date().toISOString(),
    totalIssues,
    severityBreakdown: {
      critical: criticalIssues,
      high: highIssues,
      medium: mediumIssues,
      low: lowIssues
    },
    issues: results
  };
  
  const fs = require('fs');
  fs.writeFileSync('/home/ubuntu/tiillo_website/app/analysis-report.json', JSON.stringify(reportData, null, 2));
  console.log('\n💾 Rapport sauvegardé dans analysis-report.json');
}

async function main() {
  try {
    const results = await analyzeApplication();
    await generateReport(results);
  } catch (error) {
    console.error('Erreur lors de l\'analyse:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
