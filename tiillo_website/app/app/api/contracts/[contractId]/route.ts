
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Récupérer un contrat spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { contractId: string } }
) {
  try {
    const { contractId } = params;

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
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
                rating: true,
                experience: true,
                skills: true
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
            position: true,
            description: true
          }
        },
        contractNotes: {
          include: {
            author: {
              select: {
                id: true,
                name: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    });

    if (!contract) {
      return NextResponse.json(
        { message: 'Contrat non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({ contract });

  } catch (error) {
    console.error('Erreur lors de la récupération du contrat:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération du contrat' },
      { status: 500 }
    );
  }
}

// Mettre à jour un contrat
export async function PUT(
  request: NextRequest,
  { params }: { params: { contractId: string } }
) {
  try {
    const { contractId } = params;
    const body = await request.json();

    const {
      status,
      terminationReason,
      candidateRating,
      candidateComment,
      recruiterRating,
      recruiterComment,
      userId,
      userType
    } = body;

    const existingContract = await prisma.contract.findUnique({
      where: { id: contractId }
    });

    if (!existingContract) {
      return NextResponse.json(
        { message: 'Contrat non trouvé' },
        { status: 404 }
      );
    }

    let updateData: any = {};

    // Mise à jour du statut
    if (status) {
      updateData.status = status;
      
      // Mettre à jour les dates selon le statut
      const now = new Date();
      
      if (status === 'accepted' && !existingContract.signedAt) {
        updateData.signedAt = now;
      }
      if (status === 'active' && !existingContract.activatedAt) {
        updateData.activatedAt = now;
      }
      if (status === 'completed' && !existingContract.completedAt) {
        updateData.completedAt = now;
      }
      if (status === 'terminated') {
        updateData.terminatedAt = now;
        if (terminationReason) {
          updateData.terminationReason = terminationReason;
        }
      }
    }

    // Mise à jour des évaluations
    if (userType === 'candidate') {
      if (candidateRating) {
        updateData.candidateRating = candidateRating;
        updateData.candidateEvaluatedAt = new Date();
      }
      if (candidateComment) {
        updateData.candidateComment = candidateComment;
      }
    }

    if (userType === 'recruiter') {
      if (recruiterRating) {
        updateData.recruiterRating = recruiterRating;
        updateData.recruiterEvaluatedAt = new Date();
      }
      if (recruiterComment) {
        updateData.recruiterComment = recruiterComment;
      }
    }

    const updatedContract = await prisma.contract.update({
      where: { id: contractId },
      data: updateData,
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
        }
      }
    });

    return NextResponse.json({
      message: 'Contrat mis à jour avec succès',
      contract: updatedContract
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour du contrat:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la mise à jour du contrat' },
      { status: 500 }
    );
  }
}
