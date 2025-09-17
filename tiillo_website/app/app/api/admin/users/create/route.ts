

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

export const dynamic = "force-dynamic";

const prisma = new PrismaClient();

// Fonction pour générer un mot de passe temporaire
function generateTempPassword(length = 12) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const {
      email,
      firstName,
      lastName,
      role,
      // Candidat specific
      phone,
      city,
      desiredPositions,
      // Recruteur specific
      companyName,
      companyType,
      siret
    } = data;

    // Validation des données
    if (!email || !firstName || !lastName || !role) {
      return NextResponse.json(
        { error: 'Email, prénom, nom et rôle sont requis' },
        { status: 400 }
      );
    }

    if (role === 'recruiter' && !companyName) {
      return NextResponse.json(
        { error: 'Le nom de l\'établissement est requis pour un recruteur' },
        { status: 400 }
      );
    }

    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Un utilisateur avec cet email existe déjà' },
        { status: 409 }
      );
    }

    // Générer un mot de passe temporaire
    const tempPassword = generateTempPassword();
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        firstName,
        lastName,
        password: hashedPassword,
        role,
        emailVerified: new Date(), // Considéré comme vérifié puisque créé par admin
      }
    });

    // Créer le profil spécifique selon le rôle
    if (role === 'user') {
      await prisma.candidateProfile.create({
        data: {
          userId: user.id,
          phone: phone || null,
          city: city || null,
          isVerified: true, // Vérifié par défaut car créé par admin
          isActive: true,
          rating: 0,
          totalReviews: 0
        }
      });

      // Ajouter les positions désirées si fournies
      if (desiredPositions && desiredPositions.length > 0) {
        // Récupérer les IDs des positions depuis la base
        const positions = await prisma.position.findMany({
          where: {
            name: { in: desiredPositions }
          }
        });

        if (positions.length > 0) {
          // D'abord récupérer le candidateProfile
          const candidateProfile = await prisma.candidateProfile.findUnique({
            where: { userId: user.id }
          });
          
          if (candidateProfile) {
            await prisma.candidateDesiredPosition.createMany({
              data: positions.map(position => ({
                candidateProfileId: candidateProfile.id,
                positionId: position.id
              }))
            });
          }
        }
      }
    } else if (role === 'recruiter') {
      await prisma.recruiterProfile.create({
        data: {
          userId: user.id,
          companyName,
          companyType: companyType || 'restaurant',
          siret: siret || null,
          city: city || null,
          isVerified: true, // Vérifié par défaut car créé par admin
          rating: 0,
          totalReviews: 0
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Utilisateur créé avec succès',
      tempPassword: tempPassword,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création de l\'utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
