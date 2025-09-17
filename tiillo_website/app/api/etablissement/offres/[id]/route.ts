

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const jobOffer = await prisma.jobOffer.findUnique({
      where: {
        id: params.id,
      },
      include: {
        recruiter: {
          include: {
            recruiterProfile: true,
          },
        },
      },
    });

    if (!jobOffer) {
      return NextResponse.json(
        { error: 'Job offer not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ jobOffer });
  } catch (error) {
    console.error('Error fetching job offer:', error);
    return NextResponse.json(
      { error: 'Failed to fetch job offer' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    
    const jobOffer = await prisma.jobOffer.update({
      where: {
        id: params.id,
      },
      data: body,
    });

    return NextResponse.json({ 
      message: 'Job offer updated successfully',
      jobOffer 
    });
  } catch (error) {
    console.error('Error updating job offer:', error);
    return NextResponse.json(
      { error: 'Failed to update job offer' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.jobOffer.delete({
      where: {
        id: params.id,
      },
    });

    return NextResponse.json({ 
      message: 'Job offer deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting job offer:', error);
    return NextResponse.json(
      { error: 'Failed to delete job offer' },
      { status: 500 }
    );
  }
}

