

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { isS3Configured, uploadBufferToS3, buildS3PublicUrl } from '@/lib/s3';
import { writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('cv') as File;
    const candidateId = formData.get('candidateId') as string;

    if (!file || !candidateId) {
      return NextResponse.json(
        { message: 'Fichier CV et ID candidat requis' },
        { status: 400 }
      );
    }

    // Vérifier le type de fichier
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { message: 'Type de fichier non supporté. Utilisez PDF, DOC ou DOCX.' },
        { status: 400 }
      );
    }

    // Vérifier la taille (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { message: 'Fichier trop volumineux. Maximum 5MB.' },
        { status: 400 }
      );
    }

    const fileName = `cv_${candidateId}_${Date.now()}_${file.name}`;
    const key = `candidates/${candidateId}/cv/${fileName}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    let publicUrl: string;
    if (isS3Configured) {
      await uploadBufferToS3(key, buffer, file.type);
      publicUrl = buildS3PublicUrl(key);
    } else {
      const uploadsDir = join(process.cwd(), '.next', 'cache', 'uploads');
      const localPath = join(uploadsDir, key);
      await mkdir(dirname(localPath), { recursive: true });
      await writeFile(localPath, buffer);
      publicUrl = `/api/files/${key}`;
    }

    // Mettre à jour le profil avec le chemin du CV
    await prisma.candidateProfile.update({
      where: { userId: candidateId },
      data: { cv: publicUrl }
    });

    return NextResponse.json({ 
      message: 'CV uploadé avec succès',
      fileName: publicUrl
    });
  } catch (error) {
    console.error('Erreur lors de l\'upload du CV:', error);
    return NextResponse.json(
      { message: 'Erreur lors de l\'upload du CV' },
      { status: 500 }
    );
  }
}
