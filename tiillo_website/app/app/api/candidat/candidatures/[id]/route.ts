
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
        candidateId: userId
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
      },
      orderBy: {
        appliedAt: 'desc'
      }
    });

    const formattedApplications = applications.map(app => ({
      id: app.id,
      status: app.status,
      appliedAt: app.appliedAt.toISOString(),
      interviewDate: app.interviewDate ? app.interviewDate.toISOString() : null,
      interviewLocation: app.interviewLocation,
      interviewNotes: app.interviewNotes,
      message: app.message,
      jobOffer: {
        id: app.jobOffer.id,
        title: app.jobOffer.title,
        position: app.jobOffer.position,
        location: app.jobOffer.location,
        contractType: app.jobOffer.contractType,
        companyName: app.jobOffer.recruiter.recruiterProfile?.companyName || 'Établissement'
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
