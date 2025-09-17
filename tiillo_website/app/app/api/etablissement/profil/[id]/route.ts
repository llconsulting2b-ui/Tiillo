
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        recruiterProfile: true
      }
    });

    if (!user || !user.recruiterProfile) {
      return NextResponse.json(
        { message: 'Profil établissement non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      profile: user.recruiterProfile
    });

  } catch (error) {
    console.error('Erreur lors du chargement du profil:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
