
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const positions = await prisma.position.findMany({
      orderBy: { category: 'asc' }
    });

    // Grouper les positions par catégorie
    const grouped = positions.reduce((acc, position) => {
      const category = position.category || 'Autres';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(position);
      return acc;
    }, {} as Record<string, any[]>);

    return NextResponse.json({ 
      success: true, 
      positions,
      grouped 
    });
  } catch (error) {
    console.error('Erreur lors de la récupération des positions:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, category, description, isActive } = await req.json();

    if (!name || !category) {
      return NextResponse.json(
        { error: 'Le nom et la catégorie sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier si la position existe déjà
    const existingPosition = await prisma.position.findFirst({
      where: { name }
    });

    if (existingPosition) {
      return NextResponse.json(
        { error: 'Cette position existe déjà' },
        { status: 400 }
      );
    }

    const position = await prisma.position.create({
      data: {
        name,
        category,
        description: description || null,
        isActive: isActive !== undefined ? isActive : true
      }
    });

    return NextResponse.json({ 
      success: true, 
      position,
      message: 'Position créée avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la création de la position:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const { id, name, category, description, isActive } = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: 'ID de position requis' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (category !== undefined) updateData.category = category;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    const position = await prisma.position.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({ 
      success: true, 
      position,
      message: 'Position mise à jour avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de la position:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de position requis' },
        { status: 400 }
      );
    }

    // Vérifier si la position est utilisée dans des offres d'emploi
    const jobOffersCount = await prisma.jobOffer.count({
      where: { positionId: id }
    });

    if (jobOffersCount > 0) {
      return NextResponse.json(
        { error: `Impossible de supprimer cette position car elle est utilisée dans ${jobOffersCount} offre(s) d'emploi` },
        { status: 400 }
      );
    }

    await prisma.position.delete({
      where: { id }
    });

    return NextResponse.json({ 
      success: true,
      message: 'Position supprimée avec succès' 
    });
  } catch (error) {
    console.error('Erreur lors de la suppression de la position:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
