import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    const limitParam = searchParams.get('limit');
    const limit = Math.min(Number.parseInt(limitParam || '20', 10) || 20, 50);

    const matchScores = new Map<string, number>();

    if (candidateId) {
      const matches = await prisma.match.findMany({
        where: { candidateId },
        select: { jobOfferId: true, score: true },
      });
      matches.forEach((match) => {
        matchScores.set(match.jobOfferId, match.score);
      });
    }

    const offers = await prisma.jobOffer.findMany({
      where: {
        isActive: true,
        moderationStatus: { not: 'rejected' },
      },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const news = offers.map((offer) => {
      const profile = offer.recruiter.recruiterProfile;
      return {
        job: {
          id: offer.id,
          title: offer.title,
          position: offer.position,
          location: offer.location,
          contractType: offer.contractType,
          createdAt: offer.createdAt.toISOString(),
          isUrgent: offer.isUrgent,
          matchScore: matchScores.get(offer.id) ?? null,
          benefits: offer.benefits,
          includesAccommodation: offer.includesAccommodation,
        },
        establishment: {
          companyName: profile?.companyName || offer.recruiter.name || 'Établissement',
          companyType: profile?.companyType || 'Entreprise',
          city: profile?.city || '',
          logo: profile?.logo || null,
          rating: profile?.rating ?? null,
          totalReviews: profile?.totalReviews ?? 0,
          benefits: profile?.benefits || [],
          hasAccommodation: profile?.hasAccommodation || false,
        },
      };
    });

    return NextResponse.json({ success: true, news });
  } catch (error) {
    console.error('Erreur news feed candidat:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
