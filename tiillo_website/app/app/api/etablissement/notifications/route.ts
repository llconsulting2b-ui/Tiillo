
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET - Récupérer les notifications d'un utilisateur
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'ID utilisateur manquant' },
        { status: 400 }
      );
    }

    // Construction de la clause where
    let whereClause: any = { userId };
    
    if (unreadOnly) whereClause.isRead = false;
    if (category) whereClause.category = category;
    if (type) whereClause.type = type;

    // Récupération des notifications avec pagination
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: whereClause,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.notification.count({ where: whereClause }),
      prisma.notification.count({ 
        where: { userId, isRead: false } 
      })
    ]);

    return NextResponse.json({
      success: true,
      notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      unreadCount
    });

  } catch (error) {
    console.error('Erreur récupération notifications:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// POST - Créer une nouvelle notification
export async function POST(request: NextRequest) {
  try {
    const {
      userId,
      type,
      category,
      title,
      message,
      relatedEntity,
      actionUrl,
      priority = 'normal',
      channels = ['in_app']
    } = await request.json();

    if (!userId || !type || !category || !title || !message) {
      return NextResponse.json(
        { success: false, error: 'Champs obligatoires manquants' },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        category,
        title,
        message,
        relatedEntity,
        actionUrl,
        priority,
        channels,
        sentAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      notification
    });

  } catch (error) {
    console.error('Erreur création notification:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// PUT - Marquer une notification comme lue
export async function PUT(request: NextRequest) {
  try {
    const { notificationId, userId, markAllRead } = await request.json();

    if (markAllRead) {
      // Marquer toutes les notifications comme lues
      await prisma.notification.updateMany({
        where: { userId, isRead: false },
        data: { 
          isRead: true, 
          readAt: new Date() 
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Toutes les notifications ont été marquées comme lues'
      });
    }

    if (!notificationId) {
      return NextResponse.json(
        { success: false, error: 'ID notification manquant' },
        { status: 400 }
      );
    }

    // Marquer une notification spécifique comme lue
    const notification = await prisma.notification.update({
      where: { 
        id: notificationId,
        userId // Sécurité: s'assurer que l'utilisateur peut modifier cette notification
      },
      data: { 
        isRead: true, 
        readAt: new Date() 
      }
    });

    return NextResponse.json({
      success: true,
      notification
    });

  } catch (error) {
    console.error('Erreur mise à jour notification:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
