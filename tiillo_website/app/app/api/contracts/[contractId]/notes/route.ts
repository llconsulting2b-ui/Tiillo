
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Ajouter une note à un contrat
export async function POST(
  request: NextRequest,
  { params }: { params: { contractId: string } }
) {
  try {
    const { contractId } = params;
    const body = await request.json();
    const { authorId, note, isPrivate = false } = body;

    // Vérifier que le contrat existe
    const contract = await prisma.contract.findUnique({
      where: { id: contractId }
    });

    if (!contract) {
      return NextResponse.json(
        { message: 'Contrat non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que l'auteur est impliqué dans le contrat
    if (contract.candidateId !== authorId && contract.recruiterId !== authorId) {
      return NextResponse.json(
        { message: 'Accès non autorisé' },
        { status: 403 }
      );
    }

    const contractNote = await prisma.contractNote.create({
      data: {
        contractId,
        authorId,
        note,
        isPrivate
      },
      include: {
        author: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    return NextResponse.json({
      message: 'Note ajoutée avec succès',
      note: contractNote
    });

  } catch (error) {
    console.error('Erreur lors de l\'ajout de la note:', error);
    return NextResponse.json(
      { message: 'Erreur lors de l\'ajout de la note' },
      { status: 500 }
    );
  }
}
