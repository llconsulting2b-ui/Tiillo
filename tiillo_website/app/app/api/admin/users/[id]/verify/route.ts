
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const userId = params.id;

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        candidateProfile: true,
        recruiterProfile: true,
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Mettre à jour le statut de vérification selon le type d'utilisateur
    if (user.candidateProfile) {
      await prisma.candidateProfile.update({
        where: { userId: userId },
        data: { isVerified: true }
      });
    }

    if (user.recruiterProfile) {
      await prisma.recruiterProfile.update({
        where: { userId: userId },
        data: { isVerified: true }
      });
    }
    
    return NextResponse.json({ 
      success: true, 
      message: 'Utilisateur vérifié avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la vérification:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
