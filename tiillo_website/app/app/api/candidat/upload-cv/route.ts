

import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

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

    // Pour le moment, on simule l'upload et on stocke juste le nom du fichier
    // Dans un vrai projet, vous uploaderiez sur AWS S3 ou similar
    const fileName = `cv_${candidateId}_${Date.now()}_${file.name}`;

    // Mettre à jour le profil avec le chemin du CV
    await prisma.candidateProfile.update({
      where: { userId: candidateId },
      data: { cv: fileName }
    });

    return NextResponse.json({ 
      message: 'CV uploadé avec succès',
      fileName: fileName
    });
  } catch (error) {
    console.error('Erreur lors de l\'upload du CV:', error);
    return NextResponse.json(
      { message: 'Erreur lors de l\'upload du CV' },
      { status: 500 }
    );
  }
}

