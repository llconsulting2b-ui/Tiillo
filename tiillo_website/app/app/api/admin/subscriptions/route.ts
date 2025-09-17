
import { NextResponse } from 'next/server';

export const dynamic = "force-dynamic";

// Données mock pour les abonnements
const mockSubscriptions = [
  {
    id: '1',
    type: 'premium',
    userType: 'recruiter',
    price: 49.99,
    currency: 'EUR',
    interval: 'monthly',
    status: 'active',
    startDate: '2024-01-01T00:00:00Z',
    endDate: null,
    stripeId: 'sub_1234567890',
    features: {
      jobPosts: 50,
      candidateViews: 1000,
      prioritySupport: true,
      analytics: true,
      featuredPosts: 10
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
    user: {
      firstName: 'Pierre',
      lastName: 'Martin',
      email: 'pierre.martin@restaurant.com',
      role: 'recruiter'
    }
  },
  {
    id: '2',
    type: 'basic',
    userType: 'recruiter',
    price: 19.99,
    currency: 'EUR',
    interval: 'monthly',
    status: 'active',
    startDate: '2024-02-01T00:00:00Z',
    endDate: null,
    stripeId: 'sub_0987654321',
    features: {
      jobPosts: 10,
      candidateViews: 100,
      prioritySupport: false,
      analytics: false,
      featuredPosts: 2
    },
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-02-01T00:00:00Z',
    user: {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean.dupont@hotel.com',
      role: 'recruiter'
    }
  },
  {
    id: '3',
    type: 'premium',
    userType: 'candidate',
    price: 9.99,
    currency: 'EUR',
    interval: 'monthly',
    status: 'cancelled',
    startDate: '2024-01-15T00:00:00Z',
    endDate: '2024-02-15T00:00:00Z',
    stripeId: 'sub_1111222233',
    features: {
      priorityApplications: true,
      profileBoost: true,
      advancedFilters: true,
      messageRecruiters: true
    },
    createdAt: '2024-01-15T00:00:00Z',
    updatedAt: '2024-02-15T00:00:00Z',
    user: {
      firstName: 'Marie',
      lastName: 'Dubois',
      email: 'marie.dubois@example.com',
      role: 'user'
    }
  },
  {
    id: '4',
    type: 'basic',
    userType: 'candidate',
    price: 4.99,
    currency: 'EUR',
    interval: 'monthly',
    status: 'active',
    startDate: '2024-02-10T00:00:00Z',
    endDate: null,
    stripeId: 'sub_4444555566',
    features: {
      priorityApplications: false,
      profileBoost: true,
      advancedFilters: false,
      messageRecruiters: false
    },
    createdAt: '2024-02-10T00:00:00Z',
    updatedAt: '2024-02-10T00:00:00Z',
    user: {
      firstName: 'Sophie',
      lastName: 'Bernard',
      email: 'sophie.bernard@example.com',
      role: 'user'
    }
  },
  {
    id: '5',
    type: 'free',
    userType: 'candidate',
    price: 0,
    currency: 'EUR',
    interval: 'monthly',
    status: 'active',
    startDate: '2024-02-12T00:00:00Z',
    endDate: null,
    stripeId: null,
    features: {
      priorityApplications: false,
      profileBoost: false,
      advancedFilters: false,
      messageRecruiters: false
    },
    createdAt: '2024-02-12T00:00:00Z',
    updatedAt: '2024-02-12T00:00:00Z',
    user: {
      firstName: 'Thomas',
      lastName: 'Leroy',
      email: 'thomas.leroy@example.com',
      role: 'user'
    }
  }
];

export async function GET() {
  try {
    // Simulation d'un léger délai pour l'API
    await new Promise(resolve => setTimeout(resolve, 120));
    
    return NextResponse.json(mockSubscriptions);
  } catch (error) {
    console.error('Erreur lors de la récupération des abonnements:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
