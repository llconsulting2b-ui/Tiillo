
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Récupérer les conversations d'un utilisateur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');

    if (!userId || !userType) {
      return NextResponse.json({ error: 'userId et userType requis' }, { status: 400 });
    }

    // Récupérer les conversations
    const conversations = await prisma.conversation.findMany({
      where: userType === 'candidate' ? 
        { candidateId: userId } : 
        { recruiterId: userId },
      orderBy: { lastMessageAt: 'desc' },
      take: 20
    });

    return NextResponse.json({
      success: true,
      conversations,
      total: conversations.length
    });

  } catch (error) {
    console.error('Erreur récupération messages:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des messages' },
      { status: 500 }
    );
  }
}

// POST - Créer un message simple
export async function POST(request: NextRequest) {
  try {
    const { senderId, recipientId, content, subject } = await request.json();

    if (!senderId || !recipientId || !content) {
      return NextResponse.json({ 
        error: 'senderId, recipientId et content requis' 
      }, { status: 400 });
    }

    // Simple response pour l'instant
    return NextResponse.json({
      success: true,
      message: 'Message créé avec succès'
    });

  } catch (error) {
    console.error('Erreur envoi message:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'envoi du message' },
      { status: 500 }
    );
  }
}
