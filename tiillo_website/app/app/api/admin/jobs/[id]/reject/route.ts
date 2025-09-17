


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

    if (!notes || !notes.trim()) {
      return NextResponse.json(
        { error: 'La raison du rejet est obligatoire' },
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

    // Rejeter l'offre
    const updatedOffer = await prisma.jobOffer.update({
      where: { id: jobOfferId },
      data: {
        moderationStatus: 'rejected',
        moderationNotes: notes.trim(),
        moderatedAt: new Date(),
        moderatedBy: adminId,
        isActive: false, // Désactiver l'offre rejetée
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Offre rejetée avec succès',
      jobOffer: updatedOffer
    });

  } catch (error) {
    console.error('Error rejecting job offer:', error);
    return NextResponse.json(
      { error: 'Erreur lors du rejet de l\'offre' },
      { status: 500 }
    );
  }
}
