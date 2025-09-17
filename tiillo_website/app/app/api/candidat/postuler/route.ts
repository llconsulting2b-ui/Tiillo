
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { candidateId, jobOfferId, message } = body;

    // Vérifier si les paramètres requis sont présents
    if (!candidateId || !jobOfferId) {
      return NextResponse.json(
        { message: 'ID du candidat et ID de l\'offre requis' },
        { status: 400 }
      );
    }

    // Vérifier si le candidat existe
    const candidate = await prisma.user.findUnique({
      where: {
        id: candidateId
      },
      include: {
        candidateProfile: true
      }
    });

    if (!candidate || candidate.role !== 'user' || !candidate.candidateProfile) {
      return NextResponse.json(
        { message: 'Candidat non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si l'offre d'emploi existe
    const jobOffer = await prisma.jobOffer.findUnique({
      where: {
        id: jobOfferId
      }
    });

    if (!jobOffer) {
      return NextResponse.json(
        { message: 'Offre d\'emploi non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier si le candidat a déjà postulé à cette offre
    const existingApplication = await prisma.jobApplication.findFirst({
      where: {
        candidateId: candidateId,
        jobOfferId: jobOfferId
      }
    });

    if (existingApplication) {
      return NextResponse.json(
        { message: 'Vous avez déjà postulé à cette offre' },
        { status: 409 }
      );
    }

    // Créer la candidature
    const application = await prisma.jobApplication.create({
      data: {
        candidateId,
        jobOfferId,
        message: message || null,
        status: 'pending',
        appliedAt: new Date()
      },
      include: {
        jobOffer: {
          include: {
            recruiter: {
              include: {
                recruiterProfile: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Candidature envoyée avec succès',
      application: {
        id: application.id,
        status: application.status,
        appliedAt: application.appliedAt.toISOString(),
        jobOffer: {
          id: application.jobOffer.id,
          title: application.jobOffer.title,
          position: application.jobOffer.position,
          companyName: application.jobOffer.recruiter.recruiterProfile?.companyName || 'Établissement'
        }
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors de la création de la candidature:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
