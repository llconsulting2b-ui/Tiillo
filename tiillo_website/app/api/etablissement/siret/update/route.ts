
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { userId, siret } = await request.json();

    if (!userId || !siret) {
      return NextResponse.json({
        success: false,
        error: 'Paramètres requis manquants'
      }, { status: 400 });
    }

    // Validation du SIRET
    if (!/^\d{14}$/.test(siret)) {
      return NextResponse.json({
        success: false,
        error: 'Le SIRET doit contenir exactement 14 chiffres'
      }, { status: 400 });
    }

    // Vérifier que l'utilisateur existe et a un profil recruiter
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { recruiterProfile: true }
    });

    if (!user || !user.recruiterProfile) {
      return NextResponse.json({
        success: false,
        error: 'Profil utilisateur non trouvé'
      }, { status: 404 });
    }

    // Mettre à jour le SIRET et remettre le statut de validation à false
    await prisma.recruiterProfile.update({
      where: { userId: userId },
      data: {
        siret: siret,
        siretValidated: false // Remettre en attente de validation
      }
    });

    // Marquer les notifications de rejet SIRET comme lues
    await prisma.notification.updateMany({
      where: {
        userId: userId,
        type: 'siret_rejected',
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });

    // Créer une notification pour informer de la soumission
    await prisma.notification.create({
      data: {
        userId: userId,
        type: 'siret_submitted',
        category: 'account',
        title: 'SIRET soumis pour validation',
        message: 'Votre SIRET a été soumis pour validation. Vous recevrez une confirmation sous 24h.',
        priority: 'normal',
        relatedEntity: {
          type: 'siret_submission',
          siret: siret
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: 'SIRET mis à jour et soumis pour validation'
    });

  } catch (error) {
    console.error('Erreur mise à jour SIRET:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la mise à jour du SIRET'
    }, { status: 500 });
  }
}
