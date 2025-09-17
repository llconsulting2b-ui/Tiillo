
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email et mot de passe requis' },
        { status: 400 }
      );
    }

    // Trouver l'utilisateur avec son profil candidat
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        candidateProfile: true
      }
    });

    if (!user || user.role !== 'user') {
      return NextResponse.json(
        { message: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    // Vérifier le mot de passe
    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { message: 'Email ou mot de passe incorrect' },
        { status: 401 }
      );
    }

    // Si pas de profil candidat, rediriger vers l'onboarding
    if (!user.candidateProfile) {
      return NextResponse.json(
        { 
          message: 'Profil candidat manquant',
          redirectTo: '/candidat/inscription'
        },
        { status: 302 }
      );
    }

    return NextResponse.json({
      message: 'Connexion réussie',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        candidateProfile: {
          id: user.candidateProfile.id,
          isVerified: user.candidateProfile.isVerified,
          isActive: user.candidateProfile.isActive
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la connexion candidat:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
