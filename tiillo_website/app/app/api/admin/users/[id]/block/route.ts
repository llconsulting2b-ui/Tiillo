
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

    // Bloquer l'utilisateur en désactivant son profil
    if (user.candidateProfile) {
      await prisma.candidateProfile.update({
        where: { userId: userId },
        data: { isActive: false }
      });
    }

    if (user.recruiterProfile) {
      // Pour les recruteurs, on peut aussi désactiver leurs offres d'emploi
      await prisma.recruiterProfile.update({
        where: { userId: userId },
        data: { isVerified: false }
      });
    }

    // Désactiver toutes les souscriptions actives de l'utilisateur
    await prisma.subscription.updateMany({
      where: { 
        userId: userId,
        status: 'active'
      },
      data: { status: 'suspended' }
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Utilisateur bloqué avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors du blocage:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
