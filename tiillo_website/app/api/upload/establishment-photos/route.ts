
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    const type = formData.get('type') as string;

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'Aucun fichier fourni' },
        { status: 400 }
      );
    }

    const uploadPromises = files.map(async (file) => {
      // Simuler un upload (dans un vrai projet, vous uploaderiez vers AWS S3, Cloudinary, etc.)
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      // Générer un nom de fichier unique
      const fileName = `${type}-${Date.now()}-${Math.random().toString(36).substring(7)}.${file.name.split('.').pop()}`;
      
      // Dans un vrai projet, vous stockeriez dans le cloud
      // Ici on simule juste une URL
      return `/uploads/establishments/${fileName}`;
    });

    const urls = await Promise.all(uploadPromises);

    return NextResponse.json({ 
      message: 'Photos uploadées avec succès',
      urls 
    });

  } catch (error) {
    console.error('Erreur lors de l\'upload des photos:', error);
    return NextResponse.json(
      { error: 'Erreur lors de l\'upload des photos' },
      { status: 500 }
    );
  }
}
