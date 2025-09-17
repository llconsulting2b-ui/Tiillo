
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const itemId = params.id;

    // En production, on mettrait à jour le statut de l'élément de modération
    // et on prendrait les actions appropriées (approuver un profil, une offre, etc.)
    
    // Enregistrer l'action admin
    await prisma.adminAction.create({
      data: {
        adminId: session.user.id!,
        action: 'moderation_approved',
        targetId: itemId,
        targetType: 'moderation_item',
        reason: 'Élément approuvé par modérateur'
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erreur lors de l\'approbation:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
