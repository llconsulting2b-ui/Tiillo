
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// Helpers
const DEFAULT_CONTRACT_TYPE = 'CDI';

const ensureDate = (value?: string | Date | null) => {
  if (!value) {
    return new Date();
  }
  if (value instanceof Date) {
    return value;
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }
  return parsed;
};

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

// POST - Créer un contrat à partir d'une candidature acceptée
export async function POST(request: NextRequest) {
  try {
    const { applicationId, recruiterId, contractData } = await request.json();

    if (!applicationId || !recruiterId) {
      return NextResponse.json(
        { success: false, message: 'applicationId et recruiterId sont requis' },
        { status: 400 }
      );
    }

    const application = await prisma.jobApplication.findFirst({
      where: {
        id: applicationId,
        status: 'accepted',
        jobOffer: { recruiterId },
      },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
          },
        },
        jobOffer: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { success: false, message: 'Candidature acceptée introuvable pour ce recruteur' },
        { status: 404 }
      );
    }

    const existingContract = await prisma.contract.findFirst({
      where: {
        recruiterId,
        candidateId: application.candidateId,
        jobOfferId: application.jobOfferId ?? undefined,
      },
    });

    if (existingContract) {
      return NextResponse.json({
        success: true,
        message: 'Un contrat existe déjà pour cette candidature',
        contract: existingContract,
      });
    }

    const jobOffer = application.jobOffer;
    const safeTitle = contractData?.title || jobOffer?.title || 'Contrat de travail';
    const safePosition = contractData?.position || jobOffer?.position || jobOffer?.title || 'Poste';
    const safeContractType = contractData?.contractType || jobOffer?.contractType || DEFAULT_CONTRACT_TYPE;
    const safeLocation = contractData?.location || jobOffer?.location || 'À préciser';

    const contract = await prisma.contract.create({
      data: {
        candidateId: application.candidateId,
        recruiterId,
        jobOfferId: application.jobOfferId,
        title: safeTitle,
        position: safePosition,
        positionId: jobOffer?.positionId,
        description: contractData?.description || jobOffer?.description,
        contractType: safeContractType,
        salary: contractData?.salary || jobOffer?.salary,
        location: safeLocation,
        workHours: contractData?.workHours || jobOffer?.workHours,
        startDate: ensureDate(contractData?.startDate || jobOffer?.startDate),
        endDate: contractData?.endDate ? ensureDate(contractData.endDate) : jobOffer?.endDate || null,
        status: contractData?.status || 'draft',
        terms: contractData?.terms || null,
        notes: contractData?.notes || null,
      },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
          },
        },
        jobOffer: {
          select: {
            id: true,
            title: true,
            position: true,
            contractType: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Contrat créé à partir de la candidature',
      contract,
    });
  } catch (error) {
    console.error('Erreur lors de la création du contrat depuis candidature:', error);
    return NextResponse.json(
      { success: false, message: 'Erreur lors de la création du contrat' },
      { status: 500 }
    );
  }
}
