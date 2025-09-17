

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

    // Réactiver le profil de l'utilisateur selon son type
    if (user.candidateProfile) {
      await prisma.candidateProfile.update({
        where: { userId: userId },
        data: { isActive: true }
      });
    }

    if (user.recruiterProfile) {
      // Réactiver les offres d'emploi du recruteur qui sont approuvées
      // (Le profil recruteur n'a pas de champ isActive)
      await prisma.jobOffer.updateMany({
        where: { 
          recruiterId: userId,
          moderationStatus: 'approved' // Seulement celles qui sont approuvées
        },
        data: { isActive: true }
      });
    }

    // Réactiver les souscriptions suspendues de l'utilisateur
    await prisma.subscription.updateMany({
      where: { 
        userId: userId,
        status: 'suspended'
      },
      data: { status: 'active' }
    });
    
    return NextResponse.json({ 
      success: true, 
      message: 'Utilisateur réactivé avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la réactivation:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
