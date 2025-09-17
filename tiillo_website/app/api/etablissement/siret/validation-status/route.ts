
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({
        success: false,
        error: 'userId requis'
      }, { status: 400 });
    }

    // Récupérer l'utilisateur et son profil recruiter
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        recruiterProfile: true,
        notifications: {
          where: {
            type: 'siret_rejected',
            isRead: false
          },
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });

    if (!user || !user.recruiterProfile) {
      return NextResponse.json({
        success: false,
        error: 'Profil utilisateur non trouvé'
      }, { status: 404 });
    }

    const profile = user.recruiterProfile;
    
    // Déterminer le statut de validation
    const status = {
      needsValidation: !profile.siret || profile.siret.length < 14,
      hasRejectedSiret: user.notifications.length > 0,
      rejectionReason: user.notifications[0]?.relatedEntity && typeof user.notifications[0].relatedEntity === 'object' && 'reason' in user.notifications[0].relatedEntity 
        ? (user.notifications[0].relatedEntity as any).reason 
        : null,
      currentSiret: profile.siret || ''
    };

    return NextResponse.json({
      success: true,
      status
    });

  } catch (error) {
    console.error('Erreur vérification statut validation SIRET:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la vérification du statut'
    }, { status: 500 });
  }
}
