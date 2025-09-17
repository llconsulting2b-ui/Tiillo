
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    // Extraction des données du formulaire
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const phone = formData.get('phone') as string;
    const dateOfBirth = formData.get('dateOfBirth') as string;
    const gender = formData.get('gender') as string;
    const address = formData.get('address') as string;
    const city = formData.get('city') as string;
    const postalCode = formData.get('postalCode') as string;
    const availability = formData.get('availability') as string;
    const workType = JSON.parse(formData.get('workType') as string || '[]');
    const experience = formData.get('experience') as string;
    const desiredPositions = JSON.parse(formData.get('desiredPositions') as string || '[]');
    const skills = JSON.parse(formData.get('skills') as string || '[]');
    const languages = JSON.parse(formData.get('languages') as string || '{}');
    const desiredSalary = formData.get('desiredSalary') as string;
    const cv = formData.get('cv') as File | null;

    // Validation des données
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { message: 'Tous les champs obligatoires doivent être remplis' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'Un compte avec cet email existe déjà' },
        { status: 400 }
      );
    }

    // Hacher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12);

    // Traitement du CV (si fourni)
    let cvUrl: string | null = null;
    if (cv && cv.size > 0) {
      // TODO: Implémenter l'upload vers S3 ou service de stockage
      // Pour l'instant, on sauvegarde juste le nom du fichier
      cvUrl = `cv_${Date.now()}_${cv.name}`;
    }

    // Créer l'utilisateur et le profil candidat en transaction
    const result = await prisma.$transaction(async (tx) => {
      // Créer l'utilisateur
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          name: `${firstName} ${lastName}`,
          email,
          password: hashedPassword,
          role: 'user'
        }
      });

      // Créer le profil candidat
      const candidateProfile = await tx.candidateProfile.create({
        data: {
          userId: user.id,
          phone: phone || null,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          gender: gender || null,
          address: address || null,
          city: city || null,
          postalCode: postalCode || null,
          availability,
          workType,
          experience,
          desiredPositions,
          skills,
          languages: languages,
          desiredSalary: desiredSalary ? parseFloat(desiredSalary.replace(/[^\d.]/g, '')) : null,
          cv: cvUrl,
          isActive: true,
          isVerified: false
        }
      });

      // Créer un abonnement gratuit par défaut
      await tx.subscription.create({
        data: {
          userId: user.id,
          type: 'free',
          userType: 'candidate',
          price: 0,
          currency: 'EUR',
          interval: 'monthly',
          status: 'active',
          features: {
            maxApplications: 5,
            profileVisibility: 'basic',
            matchingNotifications: true
          }
        }
      });

      return { user, candidateProfile };
    });

    // TODO: Envoyer un email de bienvenue/confirmation

    return NextResponse.json({
      message: 'Inscription réussie',
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors de l\'inscription candidat:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
