
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    const applications = await prisma.jobApplication.findMany({
      where: {
        jobOffer: {
          recruiterId: userId
        }
      },
      include: {
        candidate: {
          include: {
            candidateProfile: true
          }
        },
        jobOffer: true
      },
      orderBy: {
        appliedAt: 'desc'
      }
    });

    const formattedApplications = applications.map(app => ({
      id: app.id,
      status: app.status,
      appliedAt: app.appliedAt.toISOString(),
      message: app.message,
      candidate: {
        id: app.candidate.id,
        name: app.candidate.name || `${app.candidate.firstName} ${app.candidate.lastName}`,
        email: app.candidate.email,
        candidateProfile: app.candidate.candidateProfile
      },
      jobOffer: {
        id: app.jobOffer.id,
        title: app.jobOffer.title
      }
    }));

    return NextResponse.json({
      applications: formattedApplications
    });

  } catch (error) {
    console.error('Erreur lors du chargement des candidatures:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
