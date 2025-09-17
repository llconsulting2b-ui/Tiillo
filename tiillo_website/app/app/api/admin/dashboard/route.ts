
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Statistiques générales
    const [
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalJobs,
      totalApplications,
      totalSubscriptions,
      activeJobs,
      urgentJobs,
      pendingApplications
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'user' } }),
      prisma.user.count({ where: { role: 'recruiter' } }),
      prisma.jobOffer.count(),
      prisma.jobApplication.count(),
      prisma.subscription.count({ where: { status: 'active' } }),
      prisma.jobOffer.count({ where: { isActive: true } }),
      prisma.jobOffer.count({ where: { isUrgent: true, isActive: true } }),
      prisma.jobApplication.count({ where: { status: 'pending' } })
    ]);

    // Calcul des revenus mensuels
    const activeSubscriptions = await prisma.subscription.findMany({
      where: { status: 'active' },
      select: { price: true }
    });

    const monthlyRevenue = activeSubscriptions.reduce((sum, sub) => sum + sub.price, 0);

    // Inscriptions des 30 derniers jours
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentRegistrations = [];
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const [candidates, recruiters] = await Promise.all([
        prisma.user.count({
          where: {
            role: 'user',
            createdAt: {
              gte: new Date(date.setHours(0, 0, 0, 0)),
              lt: new Date(date.setHours(23, 59, 59, 999))
            }
          }
        }),
        prisma.user.count({
          where: {
            role: 'recruiter',
            createdAt: {
              gte: new Date(date.setHours(0, 0, 0, 0)),
              lt: new Date(date.setHours(23, 59, 59, 999))
            }
          }
        })
      ]);

      recentRegistrations.unshift({
        date: new Date(date).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' }),
        candidates,
        recruiters
      });
    }

    // Top des villes
    const candidateProfiles = await prisma.candidateProfile.findMany({
      select: { city: true },
      where: { city: { not: null } }
    });

    const recruiterProfiles = await prisma.recruiterProfile.findMany({
      select: { city: true },
      where: { city: { not: null } }
    });

    const cityCount: { [key: string]: number } = {};
    [...candidateProfiles, ...recruiterProfiles].forEach(profile => {
      if (profile.city) {
        cityCount[profile.city] = (cityCount[profile.city] || 0) + 1;
      }
    });

    const topCities = Object.entries(cityCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([city, count]) => ({ city, count }));

    // Répartition des abonnements
    const subscriptionStats = await prisma.subscription.groupBy({
      by: ['type'],
      where: { status: 'active' },
      _count: { type: true },
      _sum: { price: true }
    });

    const subscriptionBreakdown = subscriptionStats.map(stat => ({
      type: stat.type,
      count: stat._count.type,
      revenue: stat._sum.price || 0
    }));

    const dashboardStats = {
      totalUsers,
      totalCandidates,
      totalRecruiters,
      totalJobs,
      totalApplications,
      totalSubscriptions,
      monthlyRevenue,
      activeJobs,
      urgentJobs,
      pendingApplications,
      recentRegistrations: recentRegistrations.slice(-7), // 7 derniers jours
      topCities,
      subscriptionBreakdown
    };

    return NextResponse.json(dashboardStats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
