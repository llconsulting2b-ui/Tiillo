
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const include = searchParams.get('include')?.split(',') || [];

    if (!recruiterId) {
      return NextResponse.json({ error: 'recruiterId requis' }, { status: 400 });
    }

    // Construire l'objet include dynamiquement
    const includeObj: any = {};
    if (include.includes('candidate')) {
      includeObj.candidate = {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          candidateProfile: {
            select: {
              phone: true,
              rating: true,
              totalReviews: true,
              cv: true
            }
          }
        }
      };
    }
    if (include.includes('jobOffer')) {
      includeObj.jobOffer = {
        select: {
          id: true,
          title: true,
          position: true,
          location: true
        }
      };
    }

    // Récupérer les candidatures pour ce recruteur
    const applications = await prisma.jobApplication.findMany({
      where: {
        jobOffer: {
          recruiterId: recruiterId
        }
      },
      include: includeObj,
      orderBy: {
        appliedAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      applications,
      total: applications.length
    });

  } catch (error) {
    console.error('Erreur récupération candidatures:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des candidatures' },
      { status: 500 }
    );
  }
}
