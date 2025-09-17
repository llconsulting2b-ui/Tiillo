
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Interface pour la réponse de l'API Sirene
interface SireneResponse {
  header: {
    statut: number;
    message: string;
  };
  etablissements?: Array<{
    siret: string;
    nic: string;
    siretSiege: boolean;
    uniteLegale: {
      denominationUniteLegale?: string;
      prenom1UniteLegale?: string;
      nomUniteLegale?: string;
      categorieJuridiqueUniteLegale: string;
      etatAdministratifUniteLegale: string;
    };
    adresseEtablissement: {
      numeroVoieEtablissement?: string;
      typeVoieEtablissement?: string;
      libelleVoieEtablissement?: string;
      codePostalEtablissement: string;
      libelleCommuneEtablissement: string;
    };
    periodesEtablissement: Array<{
      dateFin?: string;
      etatAdministratifEtablissement: string;
      dateDebut: string;
    }>;
  }>;
}

export async function POST(request: NextRequest) {
  try {
    const { siret, recruiterId } = await request.json();

    // Validation du format SIRET
    if (!siret || typeof siret !== 'string' || siret.length !== 14 || !/^\d{14}$/.test(siret)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Format SIRET invalide. Le SIRET doit contenir exactement 14 chiffres.' 
        },
        { status: 400 }
      );
    }

    // Vérification que l'utilisateur existe et est un recruteur
    const user = await prisma.user.findUnique({
      where: { id: recruiterId },
      include: { recruiterProfile: true }
    });

    if (!user || user.role !== 'recruiter') {
      return NextResponse.json(
        { success: false, error: 'Utilisateur non autorisé' },
        { status: 403 }
      );
    }

    // Appel à l'API Sirene
    const sireneUrl = `https://api.insee.fr/entreprises/sirene/V3/siret/${siret}`;
    
    let verificationResult: {
      status: string;
      officialName: string | null;
      legalForm: string | null;
      address: string | null;
      isActive: boolean;
    };
    let sireneResponse: SireneResponse | null = null;

    try {
      const response = await fetch(sireneUrl, {
        headers: {
          'Accept': 'application/json',
          // Note: En production, il faudra un token d'authentification
          // 'Authorization': 'Bearer ' + process.env.INSEE_API_TOKEN
        }
      });

      if (response.ok) {
        sireneResponse = await response.json() as SireneResponse;
        
        if (sireneResponse.etablissements && sireneResponse.etablissements.length > 0) {
          const etablissement = sireneResponse.etablissements[0];
          const uniteLegale = etablissement.uniteLegale;
          const adresse = etablissement.adresseEtablissement;
          const periodeCourante = etablissement.periodesEtablissement[0];

          // Déterminer le statut
          let status = 'valid';
          if (uniteLegale.etatAdministratifUniteLegale === 'C' || 
              periodeCourante.etatAdministratifEtablissement === 'F') {
            status = 'inactive';
          }

          // Construire le nom officiel
          let officialName = uniteLegale.denominationUniteLegale || '';
          if (!officialName && uniteLegale.prenom1UniteLegale && uniteLegale.nomUniteLegale) {
            officialName = `${uniteLegale.prenom1UniteLegale} ${uniteLegale.nomUniteLegale}`;
          }

          // Construire l'adresse
          const addressParts = [
            etablissement.adresseEtablissement.numeroVoieEtablissement,
            etablissement.adresseEtablissement.typeVoieEtablissement,
            etablissement.adresseEtablissement.libelleVoieEtablissement,
            etablissement.adresseEtablissement.codePostalEtablissement,
            etablissement.adresseEtablissement.libelleCommuneEtablissement
          ].filter(Boolean);

          verificationResult = {
            status,
            officialName,
            legalForm: uniteLegale.categorieJuridiqueUniteLegale,
            address: addressParts.join(' '),
            isActive: status === 'valid'
          };
        } else {
          verificationResult = {
            status: 'not_found',
            officialName: null,
            legalForm: null,
            address: null,
            isActive: false
          };
        }
      } else if (response.status === 404) {
        verificationResult = {
          status: 'not_found',
          officialName: null,
          legalForm: null,
          address: null,
          isActive: false
        };
      } else {
        throw new Error(`Erreur API Sirene: ${response.status}`);
      }
    } catch (apiError) {
      console.error('Erreur lors de l\'appel API Sirene:', apiError);
      verificationResult = {
        status: 'invalid',
        officialName: null,
        legalForm: null,
        address: null,
        isActive: false
      };
    }

    // Enregistrer le résultat de la vérification
    const verificationRecord = await prisma.verificationRecord.create({
      data: {
        recruiterId,
        siret,
        status: verificationResult.status,
        source: 'sirene',
        payloadSnapshot: sireneResponse as any,
        officialName: verificationResult.officialName,
        legalForm: verificationResult.legalForm,
        address: verificationResult.address,
        isActive: verificationResult.isActive,
        verifiedAt: new Date(),
        lastCheckedAt: new Date()
      }
    });

    // Mettre à jour le profil du recruteur
    await prisma.recruiterProfile.update({
      where: { userId: recruiterId },
      data: {
        siret,
        siretValidated: verificationResult.status === 'valid',
        siretData: verificationResult
      }
    });

    // Log de l'action
    await prisma.actionLog.create({
      data: {
        userId: recruiterId,
        action: 'siret_verified',
        entityType: 'recruiter_profile',
        entityId: recruiterId,
        description: `Vérification SIRET ${siret} - Statut: ${verificationResult.status}`,
        newData: verificationResult
      }
    });

    // Créer une notification selon le résultat
    const getNotificationData = (): {
      type: string;
      category: string;
      title: string;
      message: string;
    } => {
      switch (verificationResult.status) {
        case 'valid':
          return {
            type: 'success',
            category: 'siret',
            title: 'SIRET vérifié avec succès',
            message: `Votre SIRET ${siret} a été vérifié et validé. Vous pouvez maintenant publier des offres d'emploi.`
          };
        case 'not_found':
          return {
            type: 'error',
            category: 'siret',
            title: 'SIRET non trouvé',
            message: `Le SIRET ${siret} n'a pas été trouvé dans la base Sirene. Vérifiez le numéro saisi.`
          };
        case 'inactive':
          return {
            type: 'warning',
            category: 'siret',
            title: 'SIRET inactif',
            message: `Le SIRET ${siret} correspond à un établissement fermé ou radié. Vous ne pourrez pas publier d'offres.`
          };
        default:
          return {
            type: 'error',
            category: 'siret',
            title: 'Erreur de vérification',
            message: `Une erreur s'est produite lors de la vérification du SIRET ${siret}. Réessayez plus tard.`
          };
      }
    };

    const notificationData = getNotificationData();
    await prisma.notification.create({
      data: {
        userId: recruiterId,
        ...notificationData,
        relatedEntity: { type: 'siret', id: siret },
        priority: verificationResult.status === 'valid' ? 'normal' : 'high'
      }
    });

    // Réponse avec les détails
    return NextResponse.json({
      success: true,
      verification: {
        id: verificationRecord.id,
        siret,
        status: verificationResult.status,
        officialName: verificationResult.officialName,
        legalForm: verificationResult.legalForm,
        address: verificationResult.address,
        isActive: verificationResult.isActive,
        verifiedAt: verificationRecord.verifiedAt,
        canPublishOffers: verificationResult.status === 'valid'
      },
      message: getStatusMessage(verificationResult.status)
    });

  } catch (error) {
    console.error('Erreur lors de la vérification SIRET:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

function getStatusMessage(status: string): string {
  switch (status) {
    case 'valid':
      return 'SIRET vérifié et valide. Vous pouvez publier des offres d\'emploi.';
    case 'not_found':
      return 'SIRET non trouvé dans la base Sirene. Vérifiez le numéro.';
    case 'inactive':
      return 'SIRET correspond à un établissement fermé ou radié.';
    case 'invalid':
      return 'Erreur lors de la vérification. Réessayez plus tard.';
    default:
      return 'Statut de vérification inconnu.';
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const recruiterId = searchParams.get('recruiterId');

    if (!recruiterId) {
      return NextResponse.json(
        { success: false, error: 'ID recruteur manquant' },
        { status: 400 }
      );
    }

    // Récupérer la dernière vérification SIRET
    const latestVerification = await prisma.verificationRecord.findFirst({
      where: { recruiterId },
      orderBy: { verifiedAt: 'desc' }
    });

    if (!latestVerification) {
      return NextResponse.json({
        success: true,
        verification: null,
        message: 'Aucune vérification SIRET trouvée'
      });
    }

    return NextResponse.json({
      success: true,
      verification: {
        id: latestVerification.id,
        siret: latestVerification.siret,
        status: latestVerification.status,
        officialName: latestVerification.officialName,
        legalForm: latestVerification.legalForm,
        address: latestVerification.address,
        isActive: latestVerification.isActive,
        verifiedAt: latestVerification.verifiedAt,
        lastCheckedAt: latestVerification.lastCheckedAt,
        canPublishOffers: latestVerification.status === 'valid'
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la vérification SIRET:', error);
    return NextResponse.json(
      { success: false, error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
