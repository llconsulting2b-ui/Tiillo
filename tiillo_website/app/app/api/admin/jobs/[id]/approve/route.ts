


import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { adminId, notes } = await request.json();
    const jobOfferId = params.id;

    if (!jobOfferId) {
      return NextResponse.json(
        { error: 'ID de l\'offre manquant' },
        { status: 400 }
      );
    }

    // Vérifier que l'offre existe
    const jobOffer = await prisma.jobOffer.findUnique({
      where: { id: jobOfferId }
    });

    if (!jobOffer) {
      return NextResponse.json(
        { error: 'Offre d\'emploi non trouvée' },
        { status: 404 }
      );
    }

    // Approuver l'offre
    const updatedOffer = await prisma.jobOffer.update({
      where: { id: jobOfferId },
      data: {
        moderationStatus: 'approved',
        moderationNotes: notes || null,
        moderatedAt: new Date(),
        moderatedBy: adminId,
        isActive: true, // Activer automatiquement l'offre approuvée
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Offre approuvée avec succès',
      jobOffer: updatedOffer
    });

  } catch (error) {
    console.error('Error approving job offer:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'approbation de l\'offre' },
      { status: 500 }
    );
  }
}
