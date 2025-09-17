
import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, company, subject, message, userType } = body;

    // Validation des champs requis
    if (!name || !email || !subject || !message || !userType) {
      return NextResponse.json(
        { error: "Tous les champs obligatoires doivent être remplis" },
        { status: 400 }
      );
    }

    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Format d'email invalide" },
        { status: 400 }
      );
    }

    // Enregistrement en base de données
    const contact = await prisma.contact.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        company: company?.trim() || null,
        subject: subject.trim(),
        message: message.trim(),
        userType: userType.trim(),
        status: "NEW",
        createdAt: new Date(),
      },
    });

    return NextResponse.json(
      { 
        message: "Message envoyé avec succès",
        id: contact.id 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Erreur lors de l'enregistrement du contact:", error);
    
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { message: "Endpoint de contact actif" },
    { status: 200 }
  );
}
