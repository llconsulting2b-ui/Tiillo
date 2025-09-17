
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Récupérer les contacts d'un utilisateur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');

    if (!userId || !userType) {
      return NextResponse.json({ 
        error: 'userId et userType requis' 
      }, { status: 400 });
    }

    // Récupérer les conversations simples
    const conversations = await prisma.conversation.findMany({
      where: userType === 'candidate' ? 
        { candidateId: userId } : 
        { recruiterId: userId },
      orderBy: { lastMessageAt: 'desc' },
      take: 20
    });

    return NextResponse.json({
      success: true,
      contacts: conversations,
      total: conversations.length
    });

  } catch (error) {
    console.error('Erreur récupération contacts:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des contacts' },
      { status: 500 }
    );
  }
}
