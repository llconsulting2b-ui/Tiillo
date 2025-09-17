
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

    // Pour la démonstration, on génère des données fictives
    // En production, ces données viendraient de la table Match
    const mockMatches = [
      {
        id: '1',
        score: 85,
        status: 'pending',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        candidate: {
          id: 'cand1',
          firstName: 'Marie',
          lastName: 'Dupont',
          email: 'marie.dupont@email.com',
          candidateProfile: {
            city: 'Nice',
            skills: ['Service', 'Accueil', 'Caisse'],
            rating: 4.5,
            totalReviews: 12
          }
        },
        jobOffer: {
          id: 'job1',
          title: 'Serveur/Serveuse expérimenté(e)',
          position: 'Serveur',
          location: 'Bastia, Corse',
          recruiter: {
            firstName: 'Pierre',
            lastName: 'Rossi',
            recruiterProfile: {
              companyName: 'Restaurant Marina'
            }
          }
        }
      },
      {
        id: '2',
        score: 92,
        status: 'approved',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        candidate: {
          id: 'cand2',
          firstName: 'Julien',
          lastName: 'Martin',
          email: 'julien.martin@email.com',
          candidateProfile: {
            city: 'Ajaccio',
            skills: ['Cuisine', 'Pâtisserie', 'Gestion équipe'],
            rating: 4.8,
            totalReviews: 25
          }
        },
        jobOffer: {
          id: 'job2',
          title: 'Chef de cuisine',
          position: 'Chef',
          location: 'Corte, Corse',
          recruiter: {
            firstName: 'Sophie',
            lastName: 'Bernardi',
            recruiterProfile: {
              companyName: 'Hôtel Impérial Palace'
            }
          }
        }
      },
      {
        id: '3',
        score: 75,
        status: 'viewed',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        candidate: {
          id: 'cand3',
          firstName: 'Sophie',
          lastName: 'Bernard',
          email: 'sophie.bernard@email.com',
          candidateProfile: {
            city: 'Calvi',
            skills: ['Réception', 'Langues étrangères', 'Réservations'],
            rating: 4.2,
            totalReviews: 8
          }
        },
        jobOffer: {
          id: 'job3',
          title: 'Réceptionniste H/F',
          position: 'Réceptionniste',
          location: 'Porto-Vecchio, Corse',
          recruiter: {
            firstName: 'Marc',
            lastName: 'Albertini',
            recruiterProfile: {
              companyName: 'Hôtel des Golfs'
            }
          }
        }
      }
    ];

    return NextResponse.json(mockMatches);
  } catch (error) {
    console.error('Erreur lors de la récupération des matches:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
