
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET - Récupérer les conversations d'un utilisateur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const candidateId = searchParams.get('candidateId');
    const recruiterId = searchParams.get('recruiterId');
    const include = searchParams.get('include')?.split(',') || [];

    if (!candidateId && !recruiterId) {
      return NextResponse.json({ error: 'candidateId ou recruiterId requis' }, { status: 400 });
    }

    // Construire les conditions de recherche
    const whereConditions: any = {};
    if (candidateId) {
      whereConditions.candidateId = candidateId;
    }
    if (recruiterId) {
      whereConditions.recruiterId = recruiterId;
    }

    // Construire l'objet include
    const includeObj: any = {};
    if (include.includes('candidate')) {
      includeObj.candidate = {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          name: true,
          candidateProfile: {
            select: {
              phone: true,
              city: true,
              rating: true
            }
          }
        }
      };
    }
    if (include.includes('recruiter')) {
      includeObj.recruiter = {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          name: true,
          recruiterProfile: {
            select: {
              companyName: true,
              companyType: true,
              rating: true
            }
          }
        }
      };
    }
    if (include.includes('messages')) {
      includeObj.messages = {
        orderBy: {
          sentAt: 'desc'
        },
        take: 1, // Dernier message seulement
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
      };
    }

    const conversations = await prisma.conversation.findMany({
      where: whereConditions,
      include: includeObj,
      orderBy: {
        updatedAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      conversations,
      total: conversations.length
    });

  } catch (error) {
    console.error('Erreur récupération conversations:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la récupération des conversations' },
      { status: 500 }
    );
  }
}

// POST - Créer une nouvelle conversation
export async function POST(request: NextRequest) {
  try {
    const { candidateId, recruiterId, subject, initialMessage } = await request.json();

    if (!candidateId || !recruiterId) {
      return NextResponse.json({ error: 'candidateId et recruiterId requis' }, { status: 400 });
    }

    // Vérifier si une conversation existe déjà
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        candidateId,
        recruiterId
      }
    });

    if (existingConversation) {
      return NextResponse.json({
        success: true,
        conversation: existingConversation,
        message: 'Conversation existante'
      });
    }

    // Créer la nouvelle conversation
    const conversation = await prisma.conversation.create({
      data: {
        candidateId,
        recruiterId,
        subject: subject || 'Nouvelle conversation',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      include: {
        candidate: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true
          }
        },
        recruiter: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            name: true,
            recruiterProfile: {
              select: {
                companyName: true
              }
            }
          }
        }
      }
    });

    // Ajouter le message initial si fourni
    if (initialMessage) {
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: candidateId,
          content: initialMessage,
          createdAt: new Date()
        }
      });
    }

    return NextResponse.json({
      success: true,
      conversation,
      message: 'Conversation créée avec succès'
    });

  } catch (error) {
    console.error('Erreur création conversation:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de la création de la conversation' },
      { status: 500 }
    );
  }
}
