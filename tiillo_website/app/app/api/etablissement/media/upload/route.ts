

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { isS3Configured, uploadBufferToS3, buildS3PublicUrl } from '@/lib/s3';
import { writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// Fonction pour générer un nom de fichier unique
function generateUniqueFileName(originalName: string): string {
  const timestamp = Date.now();
  const randomString = Math.random().toString(36).substring(2, 15);
  const extension = originalName.split('.').pop();
  const nameWithoutExtension = originalName.replace(/\.[^/.]+$/, "");
  const sanitizedName = nameWithoutExtension.replace(/[^a-zA-Z0-9]/g, '-');
  
  return `${sanitizedName}-${timestamp}-${randomString}.${extension}`;
}

// Fonction pour déterminer le type de fichier
function getFileType(mimeType: string): 'image' | 'video' | 'document' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  return 'document';
}

// Fonction pour calculer le score de qualité
function calculateQualityScore(params: {
  fileName: string;
  fileSize: number;
  type: string;
  originalName: string;
}): number {
  let score = 60; // Score de base

  // Bonus pour le type de fichier
  if (params.type === 'image') {
    // Vérification de la taille (images trop petites ou trop grandes)
    if (params.fileSize > 100000 && params.fileSize < 5000000) { // Entre 100KB et 5MB
      score += 15;
    } else if (params.fileSize < 50000) {
      score -= 10; // Pénalité pour images trop petites
    }
  }

  // Malus pour nom de fichier générique
  if (params.fileName.match(/^(image|photo|img|document|file|capture|screenshot)\d*\.(jpg|png|pdf|jpeg)$/i)) {
    score -= 15;
  }

  // Bonus pour nom de fichier descriptif
  if (params.originalName.length > 10 && !params.originalName.match(/^(IMG_|DSC_|Photo|image)/i)) {
    score += 10;
  }

  return Math.min(100, Math.max(0, score));
}

// POST - Upload d'un fichier
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const category = formData.get('category') as string || 'other';
    const type = formData.get('type') as string;
    const recruiterId = formData.get('recruiterId') as string;
    const subjectRefStr = formData.get('subjectRef') as string;
    
    // Récupérer l'ID du recruteur depuis la session ou le body
    let actualRecruiterId = recruiterId;
    if (!actualRecruiterId) {
      // On devrait normalement récupérer depuis la session authentifiée
      // Pour le moment, on va essayer de l'extraire de l'URL ou du body
      const url = new URL(request.url);
      actualRecruiterId = url.searchParams.get('recruiterId') || '';
    }

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'Aucun fichier fourni' },
        { status: 400 }
      );
    }

    if (!actualRecruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    // Vérifier la taille du fichier (10MB max)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: 'Fichier trop volumineux (max 10MB)' },
        { status: 400 }
      );
    }

    // Vérifier le type de fichier
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/webp', 'image/gif',
      'video/mp4', 'video/webm', 'video/quicktime',
      'application/pdf', 'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: 'Type de fichier non supporté' },
        { status: 400 }
      );
    }

    // Générer un nom de fichier unique
    const uniqueFileName = generateUniqueFileName(file.name);
    const fileType = type || getFileType(file.type);

    const storageKey = `${actualRecruiterId}/${category}/${Date.now()}-${uniqueFileName}`;

    // Convertir le fichier en Buffer pour le stockage
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let publicUrl: string;

    if (isS3Configured) {
      await uploadBufferToS3(storageKey, buffer, file.type);
      publicUrl = buildS3PublicUrl(storageKey);
    } else {
      // Fallback local : écrire dans .next/cache/uploads pour l'environnement dev
      const uploadsDir = join(process.cwd(), '.next', 'cache', 'uploads');
      const localPath = join(uploadsDir, storageKey);
      await mkdir(dirname(localPath), { recursive: true });
      await writeFile(localPath, buffer);
      publicUrl = `/api/files/${storageKey}`;
    }

    // Calculer le score de qualité
    const qualityScore = calculateQualityScore({
      fileName: uniqueFileName,
      fileSize: file.size,
      type: fileType,
      originalName: file.name
    });

    // Parsing du subjectRef si fourni
    let subjectRef = null;
    if (subjectRefStr) {
      try {
        subjectRef = JSON.parse(subjectRefStr);
      } catch (e) {
        console.warn('Erreur parsing subjectRef:', e);
      }
    }

    // Créer l'enregistrement dans la base de données
    const mediaAsset = await prisma.mediaAsset.create({
      data: {
        recruiterId: actualRecruiterId,
        fileName: uniqueFileName,
        originalName: file.name,
        url: publicUrl,
        cloudPath: storageKey,
        mimeType: file.type,
        fileSize: file.size,
        type: fileType,
        category,
        tags: [],
        qualityScore,
        subjectRef,
        usageCount: 0,
        isValidated: false // Les médias doivent être validés manuellement
      }
    });

    // Log de l'action
    try {
      await prisma.actionLog.create({
        data: {
          userId: actualRecruiterId,
          action: 'media_uploaded',
          entityType: 'media_asset',
          entityId: mediaAsset.id,
          description: `Upload ${fileType}: ${file.name}`,
          newData: {
            category,
            qualityScore,
            fileSize: file.size,
            type: fileType
          }
        }
      });
    } catch (logError) {
      console.log('Erreur log (non bloquant):', logError);
    }

    return NextResponse.json({
      success: true,
      asset: mediaAsset,
      message: 'Fichier uploadé avec succès'
    });

  } catch (error) {
    console.error('Erreur upload fichier:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// OPTIONS - Pour supporter les requêtes CORS si nécessaire
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
