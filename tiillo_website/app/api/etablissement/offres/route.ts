

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json(
        { error: 'recruiterId is required' },
        { status: 400 }
      );
    }

    const jobOffers = await prisma.jobOffer.findMany({
      where: {
        recruiterId: recruiterId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ jobOffers });
  } catch (error) {
    console.error('Error fetching job offers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job offers' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      position,
      category,
      description,
      requirements,
      contractType,
      salary,
      location,
      startDate,
      endDate,
      workSchedule,
      dresscode,
      physicalRequirements,
      workEnvironmentDescription,
      accommodationDescription,
      languages,
      benefits,
      includesAccommodation,
      isUrgent,
      recruiterId,
    } = body;

    // Validation des champs requis
    if (!title || !position || !category || !description || !contractType || !location || !recruiterId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const jobOffer = await prisma.jobOffer.create({
      data: {
        title,
        position,
        category,
        description,
        requirements: requirements || '',
        contractType,
        salary: salary || '',
        location,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        workSchedule: workSchedule || '',
        dresscode: dresscode || '',
        physicalRequirements: physicalRequirements || '',
        workEnvironmentDescription: workEnvironmentDescription || '',
        accommodationDescription: accommodationDescription || '',
        languages: languages || [],
        benefits: benefits || [],
        includesAccommodation: includesAccommodation || false,
        isUrgent: isUrgent || false,
        recruiterId,
        moderationStatus: 'pending', // Par défaut en attente de modération
        positionPhotos: [],
        workToolsPhotos: [],
      },
    });

    return NextResponse.json({ 
      message: 'Job offer created successfully',
      jobOffer 
    });
  } catch (error) {
    console.error('Error creating job offer:', error);
    return NextResponse.json(
      { error: 'Failed to create job offer' },
      { status: 500 }
    );
  }
}

