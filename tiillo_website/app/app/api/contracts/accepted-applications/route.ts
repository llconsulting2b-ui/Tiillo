
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Récupérer les candidatures acceptées sans contrat pour un recruteur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json(
        { message: 'recruiterId est requis' },
        { status: 400 }
      );
    }

    // Récupérer les candidatures acceptées
    const acceptedApplications = await prisma.jobApplication.findMany({
      where: {
        status: 'accepted',
        jobOffer: {
          recruiterId: recruiterId
        }
      },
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
                experience: true,
                skills: true,
                rating: true,
                isVerified: true
              }
            }
          }
        },
        jobOffer: {
          select: {
            id: true,
            title: true,
            position: true,
            contractType: true,
            salary: true,
            location: true,
            description: true
          }
        }
      }
    });

    // Filtrer celles qui n'ont pas encore de contrat
    const applicationsWithoutContract = [];
    
    for (const application of acceptedApplications) {
      const existingContract = await prisma.contract.findFirst({
        where: {
          candidateId: application.candidateId,
          recruiterId: recruiterId,
          jobOfferId: application.jobOfferId
        }
      });

      if (!existingContract) {
        applicationsWithoutContract.push({
          ...application,
          contractPreFill: {
            candidateId: application.candidateId,
            candidateName: application.candidate.name,
            jobOfferId: application.jobOfferId,
            title: `Contrat ${application.jobOffer.position} - ${application.jobOffer.title}`,
            position: application.jobOffer.position,
            description: application.jobOffer.description,
            contractType: application.jobOffer.contractType,
            salary: application.jobOffer.salary,
            location: application.jobOffer.location
          }
        });
      }
    }

    return NextResponse.json({ applications: applicationsWithoutContract });
  } catch (error) {
    console.error('Erreur lors de la récupération des candidatures acceptées:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération des candidatures acceptées' },
      { status: 500 }
    );
  }
}
