
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';

const prisma = new PrismaClient();

// Lister toutes les positions
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const isActive = searchParams.get('isActive');
    
    const positions: Awaited<ReturnType<typeof prisma.position.findMany>> = await prisma.position.findMany({
      where: {
        ...(category && { category }),
        ...(isActive !== null && { isActive: isActive === 'true' })
      },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    });

    // Grouper par catégorie
    type PositionWithMetadata = typeof positions[number];
    const groupedPositions: Record<string, PositionWithMetadata[]> = {};
    for (const position of positions) {
      const cat = position.category || 'Autres';
      if (!groupedPositions[cat]) {
        groupedPositions[cat] = [];
      }
      groupedPositions[cat]!.push(position);
    }

    return NextResponse.json({
      success: true,
      positions: positions,
      grouped: groupedPositions,
      total: positions.length
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des positions:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Créer une nouvelle position
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { name, category, description, isActive = true } = body;

    if (!name || !category) {
      return NextResponse.json(
        { error: 'Le nom et la catégorie sont obligatoires' },
        { status: 400 }
      );
    }

    // Vérifier si la position existe déjà
    const existingPosition = await prisma.position.findUnique({
      where: { name }
    });

    if (existingPosition) {
      return NextResponse.json(
        { error: 'Une position avec ce nom existe déjà' },
        { status: 409 }
      );
    }

    const newPosition = await prisma.position.create({
      data: {
        name,
        category,
        description,
        isActive
      }
    });

    return NextResponse.json({
      success: true,
      position: newPosition,
      message: 'Position créée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la création de la position:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Mettre à jour une position
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const body = await request.json();
    const { id, name, category, description, isActive } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'ID de la position obligatoire' },
        { status: 400 }
      );
    }

    const updatedPosition = await prisma.position.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(category && { category }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive })
      }
    });

    return NextResponse.json({
      success: true,
      position: updatedPosition,
      message: 'Position mise à jour avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la position:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// Supprimer une position
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Accès non autorisé' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'ID de la position obligatoire' },
        { status: 400 }
      );
    }

    // Vérifier si la position est utilisée
    const usage = await Promise.all([
      prisma.jobOffer.count({ where: { positionId: id } }),
      prisma.jobKit.count({ where: { positionId: id } }),
      prisma.contract.count({ where: { positionId: id } }),
      prisma.candidateDesiredPosition.count({ where: { positionId: id } })
    ]);

    const totalUsage = usage.reduce((sum, count) => sum + count, 0);

    if (totalUsage > 0) {
      return NextResponse.json(
        { 
          error: 'Impossible de supprimer cette position car elle est utilisée',
          usage: {
            jobOffers: usage[0],
            jobKits: usage[1], 
            contracts: usage[2],
            candidatePreferences: usage[3]
          }
        },
        { status: 409 }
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
  } finally {
    await prisma.$disconnect();
  }
}
