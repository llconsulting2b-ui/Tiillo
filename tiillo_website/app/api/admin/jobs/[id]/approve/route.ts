

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { adminId, notes } = body;

    const jobOffer = await prisma.jobOffer.update({
      where: {
        id: params.id,
      },
      data: {
        moderationStatus: 'approved',
        moderationNotes: notes || '',
        moderatedAt: new Date(),
        moderatedBy: adminId,
        isActive: true, // Activer automatiquement l'offre approuvée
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
        type: 'job_offer_approved',
        title: 'Offre d\'emploi approuvée',
        message: `Votre offre "${jobOffer.title}" a été approuvée et est maintenant visible par les candidats.`,
        relatedEntity: {
          jobOfferId: jobOffer.id,
          jobOfferTitle: jobOffer.title,
        },
        category: 'job_offer',
      },
    });

    return NextResponse.json({ 
      message: 'Job offer approved successfully',
      jobOffer 
    });
  } catch (error) {
    console.error('Error approving job offer:', error);
    return NextResponse.json(
      { error: 'Failed to approve job offer' },
      { status: 500 }
    );
  }
}

