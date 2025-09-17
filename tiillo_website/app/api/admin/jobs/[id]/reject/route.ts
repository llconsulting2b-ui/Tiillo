

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { adminId, notes } = body;

    if (!notes || notes.trim().length === 0) {
      return NextResponse.json(
        { error: 'Rejection reason is required' },
        { status: 400 }
      );
    }

    const jobOffer = await prisma.jobOffer.update({
      where: {
        id: params.id,
      },
      data: {
        moderationStatus: 'rejected',
        moderationNotes: notes,
        moderatedAt: new Date(),
        moderatedBy: adminId,
        isActive: false, // Désactiver l'offre rejetée
      },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true,
          },
        },
      },
    });

    // Créer une notification pour l'établissement
    await prisma.notification.create({
      data: {
        userId: jobOffer.recruiterId,
        type: 'job_offer_rejected',
        category: 'job_offer',
        title: 'Offre d\'emploi rejetée',
        message: `Votre offre "${jobOffer.title}" a été rejetée. Raison: ${notes}`,
        relatedEntity: {
          jobOfferId: jobOffer.id,
          jobOfferTitle: jobOffer.title,
          rejectionReason: notes,
        },
      },
    });

    return NextResponse.json({ 
      message: 'Job offer rejected successfully',
      jobOffer 
    });
  } catch (error) {
    console.error('Error rejecting job offer:', error);
    return NextResponse.json(
      { error: 'Failed to reject job offer' },
      { status: 500 }
    );
  }
}

