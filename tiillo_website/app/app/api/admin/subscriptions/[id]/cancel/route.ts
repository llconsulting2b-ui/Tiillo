
import { NextResponse } from 'next/server';

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    // Simulation d'une annulation d'abonnement
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return NextResponse.json({ success: true, message: 'Abonnement annulé avec succès' });
  } catch (error) {
    console.error('Erreur lors de l\'annulation:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
