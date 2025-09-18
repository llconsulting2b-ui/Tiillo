import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { AVAILABLE_SUBSCRIPTION_PLANS } from '@/lib/profile-branding';

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;

    const subscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ['active', 'trialing'] },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      subscription,
      availablePlans: AVAILABLE_SUBSCRIPTION_PLANS,
    });
  } catch (error) {
    console.error('Erreur lors de la récupération de l\'abonnement:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la récupération de l\'abonnement' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = params.id;
    const body = await request.json();
    const planId = typeof body.planId === 'string' ? body.planId : null;

    if (!planId) {
      return NextResponse.json(
        { message: 'planId requis' },
        { status: 400 }
      );
    }

    const selectedPlan = AVAILABLE_SUBSCRIPTION_PLANS.find((plan) => plan.id === planId);

    if (!selectedPlan) {
      return NextResponse.json(
        { message: 'Offre demandée introuvable' },
        { status: 404 }
      );
    }

    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: { in: ['active', 'trialing'] },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (existingSubscription && existingSubscription.type !== selectedPlan.id) {
      await prisma.subscription.update({
        where: { id: existingSubscription.id },
        data: {
          status: 'archived',
          endDate: new Date(),
        },
      });
    }

    const subscription = existingSubscription && existingSubscription.type === selectedPlan.id
      ? await prisma.subscription.update({
          where: { id: existingSubscription.id },
          data: {
            price: selectedPlan.price,
            currency: selectedPlan.currency,
            interval: selectedPlan.interval,
            features: selectedPlan.features,
            status: 'active',
            endDate: null,
          },
        })
      : await prisma.subscription.create({
          data: {
            userId,
            type: selectedPlan.id,
            userType: 'recruiter',
            price: selectedPlan.price,
            currency: selectedPlan.currency,
            interval: selectedPlan.interval,
            status: 'active',
            startDate: new Date(),
            features: selectedPlan.features,
          },
        });

    return NextResponse.json({
      message: 'Abonnement mis à jour',
      subscription,
      availablePlans: AVAILABLE_SUBSCRIPTION_PLANS,
    });
  } catch (error) {
    console.error('Erreur lors du changement d\'abonnement:', error);
    return NextResponse.json(
      { message: 'Erreur lors du changement d\'offre' },
      { status: 500 }
    );
  }
}
