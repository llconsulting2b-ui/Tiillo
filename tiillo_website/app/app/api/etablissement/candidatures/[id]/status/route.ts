

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// PUT - Mettre à jour le statut d'une candidature
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const { status, interviewDate, interviewLocation, notes } = await request.json();

    if (!status) {
      return NextResponse.json(
        { message: 'Le statut est requis' },
        { status: 400 }
      );
    }

    // Valider le statut
    const validStatuses = ['pending', 'interview', 'accepted', 'rejected', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { message: 'Statut invalide' },
        { status: 400 }
      );
    }

    const interviewDateValue =
      status === 'interview' && interviewDate ? new Date(interviewDate) : null;

    // Mettre à jour la candidature
    const updatedApplication = await prisma.jobApplication.update({
      where: { id },
      data: {
        status,
        respondedAt: status !== 'pending' ? new Date() : null,
        interviewDate: interviewDateValue,
        interviewLocation: status === 'interview' ? interviewLocation || null : null,
        interviewNotes: notes || null,
      },
      include: {
        candidate: {
          include: {
            candidateProfile: true
          }
        },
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

    // Si acceptée, préparer les données pour un éventuel contrat
    let contractPreFill = null;
    if (status === 'accepted') {
      contractPreFill = {
        candidateId: updatedApplication.candidateId,
        title: `Contrat ${updatedApplication.jobOffer.position} - ${updatedApplication.jobOffer.recruiter.recruiterProfile?.companyName || updatedApplication.jobOffer.recruiter.name}`,
        position: updatedApplication.jobOffer.position,
        description: updatedApplication.jobOffer.description,
        contractType: updatedApplication.jobOffer.contractType,
        salary: updatedApplication.jobOffer.salary,
        location: updatedApplication.jobOffer.location,
        jobOfferId: updatedApplication.jobOfferId
      };
    }

    return NextResponse.json({
      application: updatedApplication,
      contractPreFill,
      message: `Candidature ${getStatusText(status)} avec succès`
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour du statut:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la mise à jour du statut' },
      { status: 500 }
    );
  }
}

function getStatusText(status: string): string {
  switch (status) {
    case 'pending': return 'remise en attente';
    case 'interview': return 'programmée pour entretien';
    case 'accepted': return 'acceptée';
    case 'rejected': return 'refusée';
    case 'cancelled': return 'annulée';
    default: return 'mise à jour';
  }
}
