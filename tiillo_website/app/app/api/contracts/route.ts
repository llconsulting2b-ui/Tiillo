
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// Créer un nouveau contrat
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      candidateId,
      recruiterId,
      jobOfferId,
      title,
      position,
      description,
      contractType,
      salary,
      location,
      workHours,
      startDate,
      endDate,
      terms
    } = body;

    // Vérifier que les utilisateurs existent
    const candidate = await prisma.user.findUnique({
      where: { id: candidateId }
    });

    const recruiter = await prisma.user.findUnique({
      where: { id: recruiterId }
    });

    if (!candidate || !recruiter) {
      return NextResponse.json(
        { message: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const contract = await prisma.contract.create({
      data: {
        candidateId,
        recruiterId,
        jobOfferId: jobOfferId || null,
        title,
        position,
        description,
        contractType,
        salary,
        location,
        workHours,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        terms
      },
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true,
            recruiterProfile: {
              select: {
                companyName: true
              }
            }
          }
        },
        jobOffer: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Contrat créé avec succès',
      contract
    });

  } catch (error) {
    console.error('Erreur lors de la création du contrat:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la création du contrat' },
      { status: 500 }
    );
  }
}

// Récupérer les contrats d'un utilisateur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType'); // 'candidate' ou 'recruiter'

    if (!userId || !userType) {
      return NextResponse.json(
        { message: 'Paramètres manquants' },
        { status: 400 }
      );
    }

    const whereClause = userType === 'candidate' ? 
      { candidateId: userId } : 
      { recruiterId: userId };

    const contracts = await prisma.contract.findMany({
      where: whereClause,
      include: {
        candidate: {
          select: {
            id: true,
            name: true,
            email: true,
            candidateProfile: {
              select: {
                phone: true,
                city: true,
                rating: true
              }
            }
          }
        },
        recruiter: {
          select: {
            id: true,
            name: true,
            email: true,
            recruiterProfile: {
              select: {
                companyName: true,
                companyType: true,
                phone: true,
                city: true,
                rating: true
              }
            }
          }
        },
        jobOffer: {
          select: {
            id: true,
            title: true,
            position: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ contracts });

  } catch (error) {
    console.error('Erreur lors de la récupération des contrats:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des contrats' },
      { status: 500 }
    );
  }
}
