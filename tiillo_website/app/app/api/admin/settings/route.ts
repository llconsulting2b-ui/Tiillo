
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export const dynamic = "force-dynamic";

const DEFAULT_SETTINGS = {
  general: {
    appName: 'Tiillo MarketJob',
    appDescription: 'La plateforme de recrutement spécialisée dans l\'hôtellerie-restauration',
    supportEmail: 'support@tiillo.com',
    maintenanceMode: false,
    registrationEnabled: true,
    maxUsersPerPlan: 1000,
  },
  matching: {
    minMatchScore: 60,
    autoMatchEnabled: true,
    matchingCooldown: 24,
    maxMatchesPerDay: 10,
  },
  notifications: {
    emailNotifications: true,
    pushNotifications: true,
    matchNotifications: true,
    applicationNotifications: true,
  },
  pricing: {
    basicPlanPrice: 9.99,
    premiumPlanPrice: 29.99,
    commission: 5.0,
    stripeEnabled: true,
  },
  security: {
    passwordMinLength: 8,
    requireEmailVerification: true,
    sessionTimeout: 120,
    maxLoginAttempts: 5,
  },
};

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // En production, ces paramètres seraient stockés en base de données
    // Pour la démonstration, on retourne les paramètres par défaut
    return NextResponse.json(DEFAULT_SETTINGS);
  } catch (error) {
    console.error('Erreur lors de la récupération des paramètres:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const settings = await request.json();

    // En production, on sauvegarderait ces paramètres en base de données
    // Pour la démonstration, on simule une sauvegarde réussie
    console.log('Paramètres sauvegardés:', settings);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur lors de la sauvegarde des paramètres:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
