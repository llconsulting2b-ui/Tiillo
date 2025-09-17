
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Récupérer les assets média d'un établissement
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const tags = searchParams.get('tags')?.split(',') || [];
    const quality = searchParams.get('quality');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    // Construction de la clause where
    let whereClause: any = { recruiterId };

    if (category) whereClause.category = category;
    if (type) whereClause.type = type;
    if (tags.length > 0) {
      whereClause.tags = {
        hasEvery: tags
      };
    }
    if (quality) {
      const qualityThreshold = parseInt(quality);
      whereClause.qualityScore = {
        gte: qualityThreshold
      };
    }

    // Récupération des assets avec pagination
    const [assets, total] = await Promise.all([
      prisma.mediaAsset.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          fileName: true,
          originalName: true,
          url: true,
          mimeType: true,
          fileSize: true,
          type: true,
          category: true,
          tags: true,
          title: true,
          altText: true,
          description: true,
          qualityScore: true,
          isValidated: true,
          validatedAt: true,
          subjectRef: true,
          usageCount: true,
          lastUsedAt: true,
          createdAt: true,
          updatedAt: true
        }
      }),
      prisma.mediaAsset.count({ where: whereClause })
    ]);

    return NextResponse.json({
      success: true,
      assets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Erreur récupération assets:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Créer un nouvel asset média
export async function POST(request: NextRequest) {
  try {
    const {
      recruiterId,
      fileName,
      originalName,
      url,
      cloudPath,
      mimeType,
      fileSize,
      type,
      category,
      tags = [],
      title,
      altText,
      description,
      subjectRef
    } = await request.json();

    // Validation des champs obligatoires
    if (!recruiterId || !fileName || !url || !cloudPath || !mimeType || !type || !category) {
      return NextResponse.json(
        { success: false, error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    // Calcul automatique du score de qualité
    const qualityScore = calculateQualityScore({
      fileName,
      fileSize,
      type,
      hasAltText: !!altText,
      hasDescription: !!description,
      tagsCount: tags.length
    });

    // Création de l'asset
    const mediaAsset = await prisma.mediaAsset.create({
      data: {
        recruiterId,
        fileName,
        originalName: originalName || fileName,
        url,
        cloudPath,
        mimeType,
        fileSize,
        type,
        category,
        tags,
        title,
        altText,
        description,
        qualityScore,
        subjectRef,
        usageCount: 0
      }
    });

    // Log de l'action
    await prisma.actionLog.create({
      data: {
        userId: recruiterId,
        action: 'media_uploaded',
        entityType: 'media_asset',
        entityId: mediaAsset.id,
        description: `Upload ${type}: ${originalName || fileName}`,
        newData: {
          category,
          tags,
          qualityScore
        }
      }
    });

    return NextResponse.json({
      success: true,
      asset: mediaAsset
    });

  } catch (error) {
    console.error('Erreur création asset:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Fonction de calcul du score de qualité
function calculateQualityScore(params: {
  fileName: string;
  fileSize: number;
  type: string;
  hasAltText: boolean;
  hasDescription: boolean;
  tagsCount: number;
}): number {
  let score = 60; // Score de base

  // Bonus pour le type de fichier
  if (params.type === 'image') {
    // Vérification de la taille (images trop petites ou trop grandes)
    if (params.fileSize > 100000 && params.fileSize < 5000000) { // Entre 100KB et 5MB
      score += 10;
    }
  }

  // Bonus pour les métadonnées
  if (params.hasAltText) score += 10;
  if (params.hasDescription) score += 10;

  // Bonus pour les tags
  if (params.tagsCount > 0) score += 5;
  if (params.tagsCount >= 3) score += 5;

  // Malus pour nom de fichier générique
  if (params.fileName.match(/^(image|photo|img|document|file)\d*\.(jpg|png|pdf)$/i)) {
    score -= 10;
  }

  return Math.min(100, Math.max(0, score));
}
