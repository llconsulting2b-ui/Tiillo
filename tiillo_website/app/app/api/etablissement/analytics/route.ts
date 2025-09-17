
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// GET - Récupérer les analytics détaillés d'un établissement
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const period = searchParams.get('period') || 'monthly'; // daily, weekly, monthly
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    // Construction de la clause where pour les dates
    let whereClause: any = { recruiterId };
    
    if (startDate && endDate) {
      whereClause.date = {
        gte: new Date(startDate),
        lte: new Date(endDate)
      };
    }

    // Récupération des analytics existants
    const existingAnalytics = await prisma.detailedAnalytics.findMany({
      where: { ...whereClause, period },
      orderBy: { date: 'desc' },
      take: 30 // Derniers 30 records
    });

    // Calcul des analytics en temps réel si pas de données récentes
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const recentAnalytics = existingAnalytics.find(a => 
      a.date.toDateString() === today.toDateString()
    );

    let currentAnalytics;
    if (!recentAnalytics) {
      currentAnalytics = await calculateCurrentAnalytics(recruiterId);
      
      // Enregistrer les analytics calculés
      await prisma.detailedAnalytics.upsert({
        where: {
          recruiterId_date_period: {
            recruiterId,
            date: today,
            period
          }
        },
        update: currentAnalytics,
        create: {
          recruiterId,
          date: today,
          period,
          ...currentAnalytics
        }
      });
    } else {
      currentAnalytics = recentAnalytics;
    }

    // Métriques globales
    const globalMetrics = await calculateGlobalMetrics(recruiterId);

    // Tendances (comparaison avec période précédente)
    const trends = await calculateTrends(recruiterId, period);

    return NextResponse.json({
      success: true,
      current: currentAnalytics,
      history: existingAnalytics,
      global: globalMetrics,
      trends
    });

  } catch (error) {
    console.error('Erreur récupération analytics:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Calcul des analytics actuels
async function calculateCurrentAnalytics(recruiterId: string) {
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  // Offres et candidatures
  const [jobOffers, applications, contracts, conversations] = await Promise.all([
    prisma.jobOffer.findMany({
      where: { recruiterId },
      include: { applications: true }
    }),
    prisma.jobApplication.findMany({
      where: {
        jobOffer: { recruiterId }
      },
      include: {
        jobOffer: true
      }
    }),
    prisma.contract.findMany({
      where: { recruiterId }
    }),
    prisma.conversation.findMany({
      where: { recruiterId },
      include: { messages: true }
    })
  ]);

  // Calcul des métriques
  const offersViews = jobOffers.reduce((sum, offer) => sum + offer.viewCount, 0);
  const offersApplied = applications.length;

  // Temps de réponse moyen (en heures)
  const responseTimes = applications
    .filter(app => app.respondedAt)
    .map(app => {
      const applied = new Date(app.appliedAt).getTime();
      const responded = new Date(app.respondedAt!).getTime();
      return (responded - applied) / (1000 * 60 * 60); // En heures
    });

  const responseTime = responseTimes.length > 0
    ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length
    : null;

  // Taux de conversion candidature -> embauche
  const hiredContracts = contracts.filter(c => c.status === 'active' || c.status === 'completed').length;
  const conversionRate = offersApplied > 0 ? (hiredContracts / offersApplied) * 100 : 0;

  // Score qualité moyen des offres
  const completenessScores = await prisma.completenessScore.findMany({
    where: {
      recruiterId,
      entityType: 'job_offer'
    }
  });

  const avgOfferScore = completenessScores.length > 0
    ? completenessScores.reduce((sum, score) => sum + score.overallScore, 0) / completenessScores.length
    : null;

  // Taux de conformité
  const complianceDocuments = await prisma.complianceDocument.findMany({
    where: { recruiterId }
  });

  const requiredDocTypes = ['haccp', 'assurance_rc', 'duerp', 'reglement_interieur', 'kbis'];
  const validRequiredDocs = complianceDocuments.filter(doc => 
    requiredDocTypes.includes(doc.type) && doc.status === 'valid'
  ).length;

  const complianceRate = (validRequiredDocs / requiredDocTypes.length) * 100;

  // Métriques messagerie
  const messagesSent = conversations.reduce((sum, conv) => 
    sum + conv.messages.filter(msg => msg.senderId === recruiterId).length, 0
  );

  const messagesReceived = conversations.reduce((sum, conv) => 
    sum + conv.messages.filter(msg => msg.senderId !== recruiterId).length, 0
  );

  // Temps de réponse messagerie (en minutes)
  const msgResponseTimes = conversations.map(conv => {
    const messages = conv.messages.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const responseTimes = [];
    
    for (let i = 0; i < messages.length - 1; i++) {
      const current = messages[i];
      const next = messages[i + 1];
      
      if (current.senderId !== recruiterId && next.senderId === recruiterId) {
        const responseTime = (next.createdAt.getTime() - current.createdAt.getTime()) / (1000 * 60);
        responseTimes.push(responseTime);
      }
    }
    
    return responseTimes;
  }).flat();

  const avgResponseTime = msgResponseTimes.length > 0
    ? msgResponseTimes.reduce((sum, time) => sum + time, 0) / msgResponseTimes.length
    : null;

  return {
    offersViews,
    offersApplied,
    responseTime,
    conversionRate,
    avgOfferScore,
    complianceRate,
    messagesSent,
    messagesReceived,
    avgResponseTime,
    rawData: {
      totalOffers: jobOffers.length,
      activeOffers: jobOffers.filter(offer => offer.isActive).length,
      totalContracts: contracts.length,
      activeContracts: contracts.filter(c => c.status === 'active').length,
      totalConversations: conversations.length
    }
  };
}

// Calcul des métriques globales
async function calculateGlobalMetrics(recruiterId: string) {
  const [profile, verificationRecords, mediaAssets] = await Promise.all([
    prisma.recruiterProfile.findUnique({
      where: { userId: recruiterId }
    }),
    prisma.verificationRecord.findMany({
      where: { recruiterId },
      orderBy: { verifiedAt: 'desc' }
    }),
    prisma.mediaAsset.findMany({
      where: { recruiterId }
    })
  ]);

  const latestVerification = verificationRecords[0];
  const avgMediaQuality = mediaAssets.length > 0
    ? mediaAssets.reduce((sum, asset) => sum + asset.qualityScore, 0) / mediaAssets.length
    : 0;

  return {
    establishmentRating: profile?.rating || 0,
    totalReviews: profile?.totalReviews || 0,
    isVerified: profile?.isVerified || false,
    siretStatus: latestVerification?.status || 'not_verified',
    siretVerifiedAt: latestVerification?.verifiedAt || null,
    totalMediaAssets: mediaAssets.length,
    avgMediaQuality,
    profileCompleteness: await getProfileCompleteness(recruiterId)
  };
}

// Calcul des tendances
async function calculateTrends(recruiterId: string, period: string) {
  const now = new Date();
  let previousPeriodStart: Date;
  let currentPeriodStart: Date;

  switch (period) {
    case 'daily':
      currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      previousPeriodStart = new Date(currentPeriodStart);
      previousPeriodStart.setDate(previousPeriodStart.getDate() - 1);
      break;
    case 'weekly':
      currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
      previousPeriodStart = new Date(currentPeriodStart);
      previousPeriodStart.setDate(previousPeriodStart.getDate() - 7);
      break;
    case 'monthly':
    default:
      currentPeriodStart = new Date(now.getFullYear(), now.getMonth(), 1);
      previousPeriodStart = new Date(currentPeriodStart);
      previousPeriodStart.setMonth(previousPeriodStart.getMonth() - 1);
      break;
  }

  // Récupération des analytics des deux périodes
  const [currentPeriod, previousPeriod] = await Promise.all([
    prisma.detailedAnalytics.findMany({
      where: {
        recruiterId,
        date: { gte: currentPeriodStart },
        period
      }
    }),
    prisma.detailedAnalytics.findMany({
      where: {
        recruiterId,
        date: { 
          gte: previousPeriodStart,
          lt: currentPeriodStart
        },
        period
      }
    })
  ]);

  // Calcul des tendances
  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const currentTotal = currentPeriod.reduce((acc, p) => ({
    offersViews: acc.offersViews + p.offersViews,
    offersApplied: acc.offersApplied + p.offersApplied,
    messagesSent: acc.messagesSent + p.messagesSent,
    messagesReceived: acc.messagesReceived + p.messagesReceived
  }), { offersViews: 0, offersApplied: 0, messagesSent: 0, messagesReceived: 0 });

  const previousTotal = previousPeriod.reduce((acc, p) => ({
    offersViews: acc.offersViews + p.offersViews,
    offersApplied: acc.offersApplied + p.offersApplied,
    messagesSent: acc.messagesSent + p.messagesSent,
    messagesReceived: acc.messagesReceived + p.messagesReceived
  }), { offersViews: 0, offersApplied: 0, messagesSent: 0, messagesReceived: 0 });

  return {
    offersViews: calculateTrend(currentTotal.offersViews, previousTotal.offersViews),
    offersApplied: calculateTrend(currentTotal.offersApplied, previousTotal.offersApplied),
    messagesSent: calculateTrend(currentTotal.messagesSent, previousTotal.messagesSent),
    messagesReceived: calculateTrend(currentTotal.messagesReceived, previousTotal.messagesReceived),
    period: {
      current: currentPeriodStart.toISOString(),
      previous: previousPeriodStart.toISOString()
    }
  };
}

// Calcul du niveau de complétude du profil
async function getProfileCompleteness(recruiterId: string): Promise<number> {
  try {
    const completenessScore = await prisma.completenessScore.findFirst({
      where: {
        recruiterId,
        entityType: 'profile'
      },
      orderBy: { lastCalculated: 'desc' }
    });

    return completenessScore?.overallScore || 0;
  } catch (error) {
    return 0;
  }
}
