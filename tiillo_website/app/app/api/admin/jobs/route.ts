
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'all';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Construire les filtres
    const whereClause: any = {};
    
    if (status !== 'all') {
      whereClause.moderationStatus = status;
    }

    const [jobOffers, total] = await Promise.all([
      prisma.jobOffer.findMany({
        where: whereClause,
        include: {
          recruiter: {
            include: {
              recruiterProfile: true,
              accommodationUnits: true,
            },
          },
          applications: true,
        },
        orderBy: [
          { moderationStatus: 'asc' }, // pending en premier
          { createdAt: 'desc' },
        ],
        skip,
        take: limit,
      }),
      prisma.jobOffer.count({
        where: whereClause,
      }),
    ]);

    // Statistiques
    const stats = await prisma.jobOffer.groupBy({
      by: ['moderationStatus'],
      _count: true,
    });

    const statistics = {
      total,
      pending: stats.find((s: any) => s.moderationStatus === 'pending')?._count || 0,
      approved: stats.find((s: any) => s.moderationStatus === 'approved')?._count || 0,
      rejected: stats.find((s: any) => s.moderationStatus === 'rejected')?._count || 0,
    };

    return NextResponse.json({
      jobOffers,
      statistics,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching job offers for admin:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job offers' },
      { status: 500 }
    );
  }
}
