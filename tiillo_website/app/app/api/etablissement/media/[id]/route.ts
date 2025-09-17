

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// GET - Récupérer un asset média spécifique
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const assetId = params.id;

    const asset = await prisma.mediaAsset.findUnique({
      where: { id: assetId }
    });

    if (!asset) {
      return NextResponse.json(
        { success: false, error: 'Asset non trouvé' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      asset
    });

  } catch (error) {
    console.error('Erreur récupération asset:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Modifier un asset média
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const assetId = params.id;
    const data = await request.json();

    const {
      title,
      altText,
      description,
      category,
      tags
    } = data;

    // Vérifier que l'asset existe
    const existingAsset = await prisma.mediaAsset.findUnique({
      where: { id: assetId }
    });

    if (!existingAsset) {
      return NextResponse.json(
        { success: false, error: 'Asset non trouvé' },
        { status: 404 }
      );
    }

    // Recalculer le score de qualité avec les nouvelles informations
    let newQualityScore = existingAsset.qualityScore;
    
    // Bonus pour métadonnées ajoutées
    if (altText && !existingAsset.altText) newQualityScore += 10;
    if (description && !existingAsset.description) newQualityScore += 10;
    if (tags && tags.length > 0) {
      newQualityScore += Math.min(10, tags.length * 2);
    }
    if (title && title !== existingAsset.fileName) newQualityScore += 5;

    newQualityScore = Math.min(100, newQualityScore);

    const updatedAsset = await prisma.mediaAsset.update({
      where: { id: assetId },
      data: {
        title: title !== undefined ? title : existingAsset.title,
        altText: altText !== undefined ? altText : existingAsset.altText,
        description: description !== undefined ? description : existingAsset.description,
        category: category || existingAsset.category,
        tags: tags !== undefined ? tags : existingAsset.tags,
        qualityScore: newQualityScore,
        updatedAt: new Date()
      }
    });

    // Log de l'action
    try {
      await prisma.actionLog.create({
        data: {
          userId: existingAsset.recruiterId,
          action: 'media_updated',
          entityType: 'media_asset',
          entityId: assetId,
          description: `Média modifié: ${existingAsset.fileName}`,
          newData: {
            title,
            altText,
            description,
            category,
            tags,
            qualityScore: newQualityScore
          }
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    return NextResponse.json({
      success: true,
      asset: updatedAsset,
      message: 'Asset modifié avec succès'
    });

  } catch (error) {
    console.error('Erreur modification asset:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE - Supprimer un asset média
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const assetId = params.id;

    // Vérifier que l'asset existe
    const existingAsset = await prisma.mediaAsset.findUnique({
      where: { id: assetId }
    });

    if (!existingAsset) {
      return NextResponse.json(
        { success: false, error: 'Asset non trouvé' },
        { status: 404 }
      );
    }

    // Log avant suppression
    try {
      await prisma.actionLog.create({
        data: {
          userId: existingAsset.recruiterId,
          action: 'media_deleted',
          entityType: 'media_asset',
          entityId: assetId,
          description: `Média supprimé: ${existingAsset.fileName}`,
          previousData: {
            fileName: existingAsset.fileName,
            category: existingAsset.category,
            type: existingAsset.type,
            usageCount: existingAsset.usageCount
          }
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    // TODO: Supprimer le fichier du stockage cloud
    // await deleteFromCloudStorage(existingAsset.cloudPath);

    // Supprimer l'asset de la base de données
    await prisma.mediaAsset.delete({
      where: { id: assetId }
    });

    return NextResponse.json({
      success: true,
      message: 'Asset supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur suppression asset:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
