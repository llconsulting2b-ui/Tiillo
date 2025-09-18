
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

const getUnreadCount = async (
  conversationId: string,
  perspectiveUserId: string
) => {
  return prisma.message.count({
    where: {
      conversationId,
      isRead: false,
      senderId: {
        not: perspectiveUserId,
      },
    },
  });
};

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
          createdAt: 'desc',
        },
        take: 1,
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              name: true,
            },
          },
        },
      };
    }
    if (include.includes('jobOffer')) {
      includeObj.jobOffer = {
        select: {
          id: true,
          title: true,
          position: true,
          location: true,
        },
      };
    }

    const conversations = await prisma.conversation.findMany({
      where: whereConditions,
      include: includeObj,
      orderBy: {
        lastMessageAt: 'desc',
      },
    });

    const viewerId = recruiterId || candidateId!;
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await getUnreadCount(conversation.id, viewerId);
        return {
          ...conversation,
          unreadCount,
        };
      })
    );

    return NextResponse.json({
      success: true,
      conversations: conversationsWithUnread,
      total: conversationsWithUnread.length,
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
    const {
      candidateId,
      recruiterId,
      jobOfferId = null,
      subject,
      initialMessage,
      senderId,
    } = await request.json();

    if (!candidateId || !recruiterId) {
      return NextResponse.json({ error: 'candidateId et recruiterId requis' }, { status: 400 });
    }

    // Vérifier si une conversation existe déjà
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        candidateId,
        recruiterId,
        jobOfferId,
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
        jobOfferId,
        subject: subject || 'Nouvelle conversation',
        createdAt: new Date(),
        updatedAt: new Date(),
        lastMessageAt: new Date(),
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
        },
        jobOffer: jobOfferId
          ? {
              select: {
                id: true,
                title: true,
                position: true,
                location: true,
              },
            }
          : undefined,
      }
    });

    // Ajouter le message initial si fourni
    if (initialMessage) {
      const message = await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: senderId || recruiterId,
          content: initialMessage,
          createdAt: new Date(),
          isRead: false,
        }
      });

      await prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          lastMessageAt: message.createdAt,
          updatedAt: message.createdAt,
        },
      });
    }

    return NextResponse.json({
      success: true,
      conversation: {
        ...conversation,
        unreadCount: 0,
      },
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
