
import { NextRequest, NextResponse } from 'next/server';
import { validateSiret, isHcrActivity } from '@/lib/sirene-api';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { siret } = await request.json();

    if (!siret) {
      return NextResponse.json(
        { message: 'SIRET requis' },
        { status: 400 }
      );
    }

    const validation = await validateSiret(siret);

    if (!validation.isValid) {
      return NextResponse.json({
        isValid: false,
        error: validation.error
      }, { status: 400 });
    }

    // Vérifier si c'est un secteur HCR
    const isHcr = validation.activityCode ? isHcrActivity(validation.activityCode) : false;
    
    if (!isHcr) {
      return NextResponse.json({
        isValid: false,
        error: 'Ce SIRET ne correspond pas à une activité HCR (Hôtellerie-Restauration)',
        details: {
          activityCode: validation.activityCode,
          activityLabel: validation.activityLabel
        }
      }, { status: 400 });
    }

    if (!validation.isActive) {
      return NextResponse.json({
        isValid: false,
        error: 'Cet établissement n\'est plus en activité'
      }, { status: 400 });
    }

    return NextResponse.json({
      isValid: true,
      data: {
        siret: validation.siret,
        siren: validation.siren,
        companyName: validation.companyName,
        address: validation.address,
        city: validation.city,
        postalCode: validation.postalCode,
        activityCode: validation.activityCode,
        activityLabel: validation.activityLabel,
        isHeadOffice: validation.isHeadOffice,
        employeeRange: validation.employeeRange,
        creationDate: validation.creationDate
      }
    });

  } catch (error) {
    console.error('Erreur lors de la validation SIRET:', error);
    return NextResponse.json(
      { message: 'Erreur lors de la validation SIRET' },
      { status: 500 }
    );
  }
}
