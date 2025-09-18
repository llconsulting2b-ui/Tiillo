
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Récupérer les messages d'une conversation
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id: conversationId } = params;
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const markReadBy = searchParams.get('markReadBy');

    // Vérifier que la conversation existe
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation non trouvée' }, { status: 404 });
    }

    if (markReadBy && (markReadBy === conversation.candidateId || markReadBy === conversation.recruiterId)) {
      await prisma.message.updateMany({
        where: {
          conversationId,
          senderId: {
            not: markReadBy,
          },
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });
    }

    // Récupérer les messages
    const messages = await prisma.message.findMany({
      where: {
        conversationId
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: limit,
      skip: (page - 1) * limit
    });

    return NextResponse.json({
      success: true,
      messages,
      total: messages.length,
      conversationId
    });

  } catch (error) {
    console.error('Erreur récupération messages:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des messages' },
      { status: 500 }
    );
  }
}

// POST - Envoyer un message dans une conversation
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id: conversationId } = params;
    const { senderId, content } = await request.json();

    if (!senderId || !content) {
      return NextResponse.json({ error: 'senderId et content requis' }, { status: 400 });
    }

    // Vérifier que la conversation existe et que l'utilisateur en fait partie
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId }
    });

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation non trouvée' }, { status: 404 });
    }

    if (conversation.candidateId !== senderId && conversation.recruiterId !== senderId) {
      return NextResponse.json({ error: 'Non autorisé à envoyer dans cette conversation' }, { status: 403 });
    }

    // Créer le message
    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
        createdAt: new Date(),
        isRead: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true
          }
        }
      }
    });

    // Mettre à jour la conversation
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        updatedAt: message.createdAt,
        lastMessageAt: message.createdAt,
      }
    });

    return NextResponse.json({
      success: true,
      message,
      conversationId
    });

  } catch (error) {
    console.error('Erreur envoi message:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'envoi du message' },
      { status: 500 }
    );
  }
}
