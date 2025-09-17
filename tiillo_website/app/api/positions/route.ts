
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// API publique pour récupérer les positions actives (pour les formulaires)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    
    const positions = await prisma.position.findMany({
      where: {
        isActive: true,
        ...(category && { category })
      },
      select: {
        id: true,
        name: true,
        category: true,
        description: true
      },
      orderBy: [
        { category: 'asc' },
        { name: 'asc' }
      ]
    });

    // Grouper par catégorie pour les selects
    const groupedPositions = positions.reduce((acc, position) => {
      const cat = position.category || 'Autres';
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(position);
      return acc;
    }, {} as Record<string, typeof positions>);

    // Catégories disponibles
    const categories = [...new Set(positions.map(p => p.category).filter(Boolean))].sort();

    return NextResponse.json({
      success: true,
      positions: positions,
      grouped: groupedPositions,
      categories: categories,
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
