
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    // Pour l'instant, retourner toutes les offres actives
    // TODO: Implémenter le système de recommandation basé sur le profil
    const offers = await prisma.jobOffer.findMany({
      where: {
        isActive: true
      },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    });

    const formattedOffers = offers.map(offer => ({
      id: offer.id,
      title: offer.title,
      position: offer.position,
      location: offer.location,
      contractType: offer.contractType,
      salary: offer.salary,
      companyName: offer.recruiter.recruiterProfile?.companyName || 'Établissement',
      isUrgent: offer.isUrgent,
      createdAt: offer.createdAt.toISOString()
    }));

    return NextResponse.json({
      offers: formattedOffers
    });

  } catch (error) {
    console.error('Erreur lors du chargement des offres:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
