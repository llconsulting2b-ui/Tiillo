
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Données fictives pour la démonstration
    // En production, ces données viendraient de la base de données et d'outils d'analytics
    const mockAnalyticsData = {
      userGrowth: [
        { date: '2024-01-01', totalUsers: 1200, newUsers: 45, candidates: 800, recruiters: 400 },
        { date: '2024-01-02', totalUsers: 1250, newUsers: 50, candidates: 830, recruiters: 420 },
        { date: '2024-01-03', totalUsers: 1305, newUsers: 55, candidates: 865, recruiters: 440 },
        { date: '2024-01-04', totalUsers: 1340, newUsers: 35, candidates: 890, recruiters: 450 },
        { date: '2024-01-05', totalUsers: 1390, newUsers: 50, candidates: 920, recruiters: 470 },
        { date: '2024-01-06', totalUsers: 1445, newUsers: 55, candidates: 955, recruiters: 490 },
        { date: '2024-01-07', totalUsers: 1485, newUsers: 40, candidates: 985, recruiters: 500 }
      ],
      jobStats: [
        { date: '2024-01-01', jobsPosted: 25, applications: 120, matches: 18 },
        { date: '2024-01-02', jobsPosted: 30, applications: 135, matches: 22 },
        { date: '2024-01-03', jobsPosted: 28, applications: 145, matches: 25 },
        { date: '2024-01-04', jobsPosted: 35, applications: 165, matches: 28 },
        { date: '2024-01-05', jobsPosted: 32, applications: 155, matches: 24 },
        { date: '2024-01-06', jobsPosted: 38, applications: 175, matches: 30 },
        { date: '2024-01-07', jobsPosted: 42, applications: 190, matches: 35 }
      ],
      revenueData: [
        { month: 'Oct 2023', revenue: 2450, subscriptions: 89 },
        { month: 'Nov 2023', revenue: 2680, subscriptions: 102 },
        { month: 'Déc 2023', revenue: 2920, subscriptions: 118 },
        { month: 'Jan 2024', revenue: 3150, subscriptions: 134 },
        { month: 'Fév 2024', revenue: 3380, subscriptions: 149 },
        { month: 'Mar 2024', revenue: 3650, subscriptions: 167 }
      ],
      geographicData: [
        { region: 'Corse', users: 450, jobs: 125 },
        { region: 'PACA', users: 380, jobs: 95 },
        { region: 'Île-de-France', users: 320, jobs: 85 },
        { region: 'Occitanie', users: 280, jobs: 70 },
        { region: 'Nouvelle-Aquitaine', users: 220, jobs: 55 },
        { region: 'Auvergne-Rhône-Alpes', users: 180, jobs: 45 }
      ],
      conversionFunnel: [
        { stage: 'Visiteurs', count: 15000, percentage: 100 },
        { stage: 'Inscriptions', count: 1485, percentage: 9.9 },
        { stage: 'Profils complétés', count: 1250, percentage: 84.2 },
        { stage: 'Première candidature', count: 890, percentage: 71.2 },
        { stage: 'Matches obtenus', count: 445, percentage: 50.0 },
        { stage: 'Entretiens', count: 178, percentage: 40.0 },
        { stage: 'Embauches', count: 89, percentage: 50.0 }
      ],
      topMetrics: {
        totalUsers: 1485,
        totalJobs: 267,
        totalMatches: 445,
        totalRevenue: 3650,
        averageTimeToHire: 12,
        satisfactionScore: 4.3,
        retentionRate: 78.5,
        growthRate: 15.2
      }
    };

    return NextResponse.json(mockAnalyticsData);
  } catch (error) {
    console.error('Erreur lors de la récupération des analytics:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
