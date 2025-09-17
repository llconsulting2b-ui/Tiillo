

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

    // Désactiver le profil de l'utilisateur selon son type
    if (user.candidateProfile) {
      await prisma.candidateProfile.update({
        where: { userId: userId },
        data: { isActive: false }
      });
    }

    if (user.recruiterProfile) {
      // Pour les recruteurs, on marque les offres comme inactives
      // (Le profil recruteur n'a pas de champ isActive)
      await prisma.jobOffer.updateMany({
        where: { recruiterId: userId },
        data: { isActive: false }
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
      message: 'Utilisateur mis en sommeil avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la mise en sommeil:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
