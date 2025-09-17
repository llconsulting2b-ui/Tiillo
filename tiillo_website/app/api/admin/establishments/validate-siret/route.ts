
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { establishmentId, isValid, reason } = await request.json();

    if (!establishmentId || typeof isValid !== 'boolean') {
      return NextResponse.json({
        success: false,
        error: 'Paramètres requis manquants'
      }, { status: 400 });
    }

    // Vérifier que l'utilisateur existe et a un profil recruiter
    const user = await prisma.user.findUnique({
      where: { id: establishmentId },
      include: { recruiterProfile: true }
    });

    if (!user || !user.recruiterProfile) {
      return NextResponse.json({
        success: false,
        error: 'Établissement non trouvé'
      }, { status: 404 });
    }

    // Mettre à jour le statut de validation SIRET
    await prisma.recruiterProfile.update({
      where: { userId: establishmentId },
      data: {
        siretValidated: isValid,
        ...(isValid && { isVerified: true }) // Si SIRET validé, marquer comme vérifié
      }
    });

    // Créer une notification pour l'établissement
    const notificationMessage = isValid 
      ? 'Félicitations ! Votre SIRET a été validé. Vous pouvez maintenant publier des offres d\'emploi.'
      : `Votre SIRET n'a pas pu être validé. Raison : ${reason || 'Informations incorrectes'}. Veuillez corriger vos informations.`;

    await prisma.notification.create({
      data: {
        userId: establishmentId,
        type: isValid ? 'siret_validated' : 'siret_rejected',
        category: 'account',
        title: isValid ? 'SIRET validé' : 'SIRET rejeté',
        message: notificationMessage,
        priority: isValid ? 'normal' : 'high',
        relatedEntity: {
          type: 'siret_validation',
          siret: user.recruiterProfile.siret,
          reason: reason || null
        }
      }
    });

    // Log de l'action admin (optionnel)
    await prisma.adminAction.create({
      data: {
        adminId: 'system', // À remplacer par l'ID de l'admin connecté
        action: isValid ? 'SIRET_VALIDATED' : 'SIRET_REJECTED',
        targetId: establishmentId,
        targetType: 'ESTABLISHMENT',
        reason: reason || null
      }
    });

    return NextResponse.json({
      success: true,
      message: isValid ? 'SIRET validé avec succès' : 'SIRET rejeté'
    });

  } catch (error) {
    console.error('Erreur lors de la validation SIRET:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur lors de la validation SIRET'
    }, { status: 500 });
  }
}
