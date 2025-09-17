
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
    const companyName = formData.get('companyName') as string;
    const companyType = formData.get('companyType') as string;
    const siret = formData.get('siret') as string;
    const website = formData.get('website') as string;
    const description = formData.get('description') as string;
    const address = formData.get('address') as string;
    const city = formData.get('city') as string;
    const postalCode = formData.get('postalCode') as string;
    const logo = formData.get('logo') as File | null;

    // Validation des données
    if (!firstName || !lastName || !email || !password || !companyName || !companyType) {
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

    // Traitement du logo (si fourni)
    let logoUrl: string | null = null;
    if (logo && logo.size > 0) {
      // TODO: Implémenter l'upload vers S3 ou service de stockage
      // Pour l'instant, on sauvegarde juste le nom du fichier
      logoUrl = `logo_${Date.now()}_${logo.name}`;
    }

    // Créer l'utilisateur et le profil recruteur en transaction
    const result = await prisma.$transaction(async (tx) => {
      // Créer l'utilisateur
      const user = await tx.user.create({
        data: {
          firstName,
          lastName,
          name: `${firstName} ${lastName}`,
          email,
          password: hashedPassword,
          role: 'recruiter'
        }
      });

      // Créer le profil recruteur
      const recruiterProfile = await tx.recruiterProfile.create({
        data: {
          userId: user.id,
          companyName,
          companyType,
          siret: siret || null,
          phone: phone || null,
          address: address || null,
          city: city || null,
          postalCode: postalCode || null,
          website: website || null,
          description: description || null,
          logo: logoUrl,
          isVerified: false // Sera vérifié par l'admin
        }
      });

      // Créer un abonnement gratuit par défaut
      await tx.subscription.create({
        data: {
          userId: user.id,
          type: 'free',
          userType: 'recruiter',
          price: 0,
          currency: 'EUR',
          interval: 'monthly',
          status: 'active',
          features: {
            maxJobOffers: 2,
            candidateViewing: 'limited',
            prioritySupport: false,
            advancedFiltering: false
          }
        }
      });

      return { user, recruiterProfile };
    });

    // TODO: Envoyer un email de bienvenue et notification à l'admin pour vérification

    return NextResponse.json({
      message: 'Inscription réussie. Votre établissement sera vérifié sous 24-48h.',
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        companyName: result.recruiterProfile.companyName
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Erreur lors de l\'inscription établissement:', error);
    return NextResponse.json(
      { message: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}
