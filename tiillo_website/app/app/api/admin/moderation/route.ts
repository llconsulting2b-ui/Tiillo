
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

    // Pour ce mock, on génère des éléments de modération fictifs
    // En production, cela viendrait de signalements réels d'utilisateurs
    const mockModerationItems = [
      {
        id: '1',
        type: 'user',
        title: 'Profil suspect - Informations incohérentes',
        description: 'L\'utilisateur a fourni des informations contradictoires sur son expérience professionnelle.',
        priority: 'high',
        status: 'pending',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2h ago
        reportedBy: 'Système automatique',
        targetUser: {
          firstName: 'Jean',
          lastName: 'Dubois',
          email: 'jean.dubois@email.com',
          role: 'user'
        },
        data: {
          reason: 'Incohérences détectées dans le CV',
          details: 'Expérience déclarée de 10 ans mais âge de 22 ans',
          reviewsCount: 0,
          accountAge: '2 jours'
        }
      },
      {
        id: '2',
        type: 'job_offer',
        title: 'Offre d\'emploi avec conditions suspectes',
        description: 'Offre proposant un salaire anormalement élevé avec peu d\'exigences.',
        priority: 'critical',
        status: 'pending',
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4h ago
        reportedBy: 'Candidat',
        targetUser: {
          firstName: 'Marie',
          lastName: 'Martin',
          email: 'marie@fakecompany.com',
          role: 'recruiter'
        },
        data: {
          jobTitle: 'Serveur - 5000€/mois',
          description: 'Job très facile, aucune expérience requise',
          salary: '5000€',
          location: 'Paris'
        }
      },
      {
        id: '3',
        type: 'review',
        title: 'Avis inapproprié',
        description: 'Avis contenant du langage offensant et des accusations non fondées.',
        priority: 'medium',
        status: 'pending',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6h ago
        reportedBy: 'Recruteur',
        targetUser: {
          firstName: 'Paul',
          lastName: 'Durand',
          email: 'paul.durand@email.com',
          role: 'user'
        },
        data: {
          rating: 1,
          comment: 'Cette entreprise est une arnaque totale !!! Patron malhonnête...',
          reviewDate: '2024-01-10',
          targetCompany: 'Restaurant La Bonne Table'
        }
      },
      {
        id: '4',
        type: 'user',
        title: 'Compte vérifié - Profil validé',
        description: 'Profil candidat vérifié manuellement suite à une demande.',
        priority: 'low',
        status: 'approved',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        targetUser: {
          firstName: 'Sophie',
          lastName: 'Bernard',
          email: 'sophie.bernard@email.com',
          role: 'user'
        },
        data: {
          verificationReason: 'Documents fournis valides',
          documentsChecked: ['CV', 'Pièce d\'identité', 'Diplômes']
        }
      },
      {
        id: '5',
        type: 'job_offer',
        title: 'Offre non conforme - Contenu inapproprié',
        description: 'Offre d\'emploi contenant des exigences discriminatoires.',
        priority: 'critical',
        status: 'rejected',
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(), // 2 days ago
        reportedBy: 'Modération automatique',
        targetUser: {
          firstName: 'Antoine',
          lastName: 'Leblanc',
          email: 'antoine@restaurant-xyz.com',
          role: 'recruiter'
        },
        data: {
          jobTitle: 'Serveur/Serveuse jeune et dynamique',
          discriminatoryContent: 'Recherche personnes de moins de 25 ans uniquement',
          rejectionReason: 'Discrimination par l\'âge'
        }
      }
    ];

    return NextResponse.json(mockModerationItems);
  } catch (error) {
    console.error('Erreur lors de la récupération des éléments de modération:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
