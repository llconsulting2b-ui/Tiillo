
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    const offers = await prisma.jobOffer.findMany({
      where: {
        recruiterId: userId
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      offers: offers
    });

  } catch (error) {
    console.error('Erreur lors du chargement des offres:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
