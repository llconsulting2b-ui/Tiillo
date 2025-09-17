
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
    const mockStats = {
      totalMatches: 127,
      successfulMatches: 89,
      averageScore: 76.8,
      matchingRate: 70.1,
      topSkills: [
        { skill: 'Service', matches: 45 },
        { skill: 'Cuisine', matches: 38 },
        { skill: 'Réception', matches: 32 },
        { skill: 'Bar', matches: 28 },
        { skill: 'Nettoyage', matches: 22 },
        { skill: 'Caisse', matches: 19 }
      ],
      scoreDistribution: [
        { range: '90-100%', count: 18 },
        { range: '80-89%', count: 32 },
        { range: '70-79%', count: 41 },
        { range: '60-69%', count: 28 },
        { range: '50-59%', count: 8 }
      ]
    };

    return NextResponse.json(mockStats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
