
import { NextResponse } from 'next/server';

export const dynamic = "force-dynamic";

// Données mock pour les statistiques des abonnements
const mockStats = {
  totalSubscriptions: 5,
  activeSubscriptions: 3,
  monthlyRevenue: 84.97,
  yearlyRevenue: 1019.64,
  revenueGrowth: 12.5,
  subscriptionsByType: [
    { type: 'premium', count: 2, revenue: 59.98 },
    { type: 'basic', count: 2, revenue: 24.98 },
    { type: 'free', count: 1, revenue: 0 }
  ],
  monthlyRevenueTrend: [
    { month: 'févr. 2023', revenue: 45.50, subscriptions: 2 },
    { month: 'mars 2023', revenue: 52.30, subscriptions: 3 },
    { month: 'avr. 2023', revenue: 48.90, subscriptions: 2 },
    { month: 'mai 2023', revenue: 67.80, subscriptions: 4 },
    { month: 'juin 2023', revenue: 72.15, subscriptions: 4 },
    { month: 'juil. 2023', revenue: 58.60, subscriptions: 3 },
    { month: 'août 2023', revenue: 81.20, subscriptions: 5 },
    { month: 'sept. 2023', revenue: 76.45, subscriptions: 4 },
    { month: 'oct. 2023', revenue: 89.30, subscriptions: 5 },
    { month: 'nov. 2023', revenue: 93.75, subscriptions: 6 },
    { month: 'déc. 2023', revenue: 78.90, subscriptions: 4 },
    { month: 'janv. 2024', revenue: 84.97, subscriptions: 5 }
  ]
};

export async function GET() {
  try {
    // Simulation d'un léger délai pour l'API
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return NextResponse.json(mockStats);
  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
