
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const applicationId = params.id;
    const { status } = await request.json();

    // Validation du statut
    if (!status || !['accepted', 'rejected', 'interview'].includes(status)) {
      return NextResponse.json(
        { message: 'Statut invalide' },
        { status: 400 }
      );
    }

    // Vérifier si la candidature existe
    const existingApplication = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        candidate: true,
        jobOffer: {
          include: {
            recruiter: true
          }
        }
      }
    });

    if (!existingApplication) {
      return NextResponse.json(
        { message: 'Candidature non trouvée' },
        { status: 404 }
      );
    }

    // Mettre à jour le statut de la candidature
    const updatedApplication = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: { status },
      include: {
        candidate: {
          include: {
            candidateProfile: true
          }
        },
        jobOffer: true
      }
    });

    // Préparer les données pour un contrat éventuel si candidature acceptée
    let contractPreFill = null;
    if (status === 'accepted') {
      contractPreFill = {
        candidateId: updatedApplication.candidate.id,
        candidateName: updatedApplication.candidate.name || `${updatedApplication.candidate.firstName} ${updatedApplication.candidate.lastName}`,
        candidateEmail: updatedApplication.candidate.email,
        jobOfferId: updatedApplication.jobOffer.id,
        title: `Contrat - ${updatedApplication.jobOffer.title}`,
        position: updatedApplication.jobOffer.position || updatedApplication.jobOffer.title,
        location: updatedApplication.jobOffer.location,
        contractType: updatedApplication.jobOffer.contractType || 'cdi',
        description: updatedApplication.jobOffer.description,
        salary: updatedApplication.jobOffer.salary || ''
      };
    }

    return NextResponse.json({
      message: `Candidature ${status === 'accepted' ? 'acceptée' : status === 'rejected' ? 'refusée' : 'marquée pour entretien'}`,
      application: {
        id: updatedApplication.id,
        status: updatedApplication.status,
        candidate: {
          id: updatedApplication.candidate.id,
          name: updatedApplication.candidate.name || `${updatedApplication.candidate.firstName} ${updatedApplication.candidate.lastName}`,
          email: updatedApplication.candidate.email
        },
        jobOffer: {
          id: updatedApplication.jobOffer.id,
          title: updatedApplication.jobOffer.title
        }
      },
      contractPreFill: contractPreFill
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la candidature:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
