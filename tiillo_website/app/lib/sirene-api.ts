
// Service pour valider les SIRET via l'API Sirene (INSEE)
export interface SireneEstablishment {
  siret: string;
  siren: string;
  nic: string;
  statutDiffusionEtablissement: string;
  dateCreationEtablissement: string;
  trancheEffectifsEtablissement?: string;
  anneeEffectifsEtablissement?: string;
  activitePrincipaleRegistreMetiersEtablissement?: string;
  dateDernierTraitementEtablissement?: string;
  etablissementSiege: boolean;
  nombrePeriodesEtablissement: number;
  complementAdresseEtablissement?: string;
  numeroVoieEtablissement?: string;
  indiceRepetitionEtablissement?: string;
  typeVoieEtablissement?: string;
  libelleVoieEtablissement?: string;
  codePostalEtablissement?: string;
  libelleCommuneEtablissement?: string;
  libelleCommuneEtrangerEtablissement?: string;
  distributionSpecialeEtablissement?: string;
  codeCommuneEtablissement?: string;
  codeCedexEtablissement?: string;
  libelleCedexEtablissement?: string;
  codePaysEtrangerEtablissement?: string;
  libellePaysEtrangerEtablissement?: string;
  complementAdresse2Etablissement?: string;
  numeroVoie2Etablissement?: string;
  indiceRepetition2Etablissement?: string;
  typeVoie2Etablissement?: string;
  libelleVoie2Etablissement?: string;
  codePostal2Etablissement?: string;
  libelleCommune2Etablissement?: string;
  libelleCommuneEtranger2Etablissement?: string;
  distributionSpeciale2Etablissement?: string;
  codeCommune2Etablissement?: string;
  codeCedex2Etablissement?: string;
  libelleCedex2Etablissement?: string;
  codePaysEtranger2Etablissement?: string;
  libellePaysEtranger2Etablissement?: string;
  dateDebut: string;
  etatAdministratifEtablissement: string;
  enseigne1Etablissement?: string;
  enseigne2Etablissement?: string;
  enseigne3Etablissement?: string;
  denominationUsuelleEtablissement?: string;
  activitePrincipaleEtablissement: string;
  nomenclatureActivitePrincipaleEtablissement: string;
  caractereEmployeurEtablissement: string;
  unitePurgee: string;
}

export interface SireneUnit {
  siren: string;
  statutDiffusionUniteLegale: string;
  unitePurgeeUniteLegale: string;
  dateCreationUniteLegale: string;
  sigleUniteLegale?: string;
  sexeUniteLegale?: string;
  prenom1UniteLegale?: string;
  prenom2UniteLegale?: string;
  prenom3UniteLegale?: string;
  prenom4UniteLegale?: string;
  prenomUsuelUniteLegale?: string;
  pseudonymeUniteLegale?: string;
  identifiantAssociationUniteLegale?: string;
  trancheEffectifsUniteLegale?: string;
  anneeEffectifsUniteLegale?: string;
  dateDernierTraitementUniteLegale?: string;
  nombrePeriodesUniteLegale: number;
  categorieEntreprise: string;
  anneeCategorieEntreprise: string;
  dateDebut: string;
  etatAdministratifUniteLegale: string;
  nomUniteLegale?: string;
  denominationUniteLegale?: string;
  denominationUsuelle1UniteLegale?: string;
  denominationUsuelle2UniteLegale?: string;
  denominationUsuelle3UniteLegale?: string;
  categorieJuridiqueUniteLegale: string;
  activitePrincipaleUniteLegale: string;
  nomenclatureActivitePrincipaleUniteLegale: string;
  nicSiegeUniteLegale: string;
  economieSocialeSolidaireUniteLegale?: string;
  societeEtrangereUniteLegale?: string;
  activitePrincipaleRegistreMetiersUniteLegale?: string;
  caractereEmployeurUniteLegale: string;
}

export interface SireneResponse {
  header: {
    statut: number;
    message: string;
    total: number;
    debut: number;
    nombre: number;
  };
  etablissements?: SireneEstablishment[];
  unitesLegales?: SireneUnit[];
}

export interface ValidatedSiret {
  isValid: boolean;
  siret: string;
  siren?: string;
  companyName?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  activityCode?: string;
  activityLabel?: string;
  isActive?: boolean;
  isHeadOffice?: boolean;
  employeeRange?: string;
  creationDate?: string;
  error?: string;
}

/**
 * Valide un SIRET via l'API Sirene
 */
export async function validateSiret(siret: string): Promise<ValidatedSiret> {
  try {
    // Nettoyer le SIRET (enlever espaces, etc.)
    const cleanSiret = siret.replace(/\s/g, '');
    
    // Vérifier le format (14 chiffres)
    if (!/^\d{14}$/.test(cleanSiret)) {
      return {
        isValid: false,
        siret: cleanSiret,
        error: 'Le SIRET doit contenir exactement 14 chiffres'
      };
    }

    // Appel à l'API Sirene
    const response = await fetch(
      `https://api.insee.fr/entreprises/sirene/V3/siret/${cleanSiret}`,
      {
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${process.env.INSEE_API_TOKEN}` // Optionnel pour l'API publique
        }
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return {
          isValid: false,
          siret: cleanSiret,
          error: 'SIRET non trouvé dans la base Sirene'
        };
      }
      
      throw new Error(`Erreur API Sirene: ${response.status}`);
    }

    const data: SireneResponse = await response.json();
    
    if (!data.etablissements || data.etablissements.length === 0) {
      return {
        isValid: false,
        siret: cleanSiret,
        error: 'Aucun établissement trouvé'
      };
    }

    const establishment = data.etablissements[0];
    
    // Vérifier si l'établissement est actif
    const isActive = establishment.etatAdministratifEtablissement === 'A';
    
    // Construire l'adresse
    let address = '';
    if (establishment.numeroVoieEtablissement) {
      address += establishment.numeroVoieEtablissement + ' ';
    }
    if (establishment.typeVoieEtablissement) {
      address += establishment.typeVoieEtablissement + ' ';
    }
    if (establishment.libelleVoieEtablissement) {
      address += establishment.libelleVoieEtablissement;
    }

    // Récupérer le nom de l'entreprise via l'unité légale
    let companyName = establishment.denominationUsuelleEtablissement;
    
    if (!companyName && establishment.siren) {
      try {
        const unitResponse = await fetch(
          `https://api.insee.fr/entreprises/sirene/V3/siren/${establishment.siren}`,
          {
            headers: {
              'Accept': 'application/json',
              'Authorization': `Bearer ${process.env.INSEE_API_TOKEN}` // Optionnel
            }
          }
        );
        
        if (unitResponse.ok) {
          const unitData: SireneResponse = await unitResponse.json();
          if (unitData.unitesLegales && unitData.unitesLegales.length > 0) {
            const unit = unitData.unitesLegales[0];
            companyName = unit.denominationUniteLegale || 
                         unit.denominationUsuelle1UniteLegale ||
                         `${unit.prenom1UniteLegale || ''} ${unit.nomUniteLegale || ''}`.trim();
          }
        }
      } catch (error) {
        console.warn('Erreur lors de la récupération du nom de l\'entreprise:', error);
      }
    }

    // Mapping des codes d'activité HCR
    const hcrActivityCodes = {
      '5610A': 'Restauration traditionnelle',
      '5610B': 'Cafétérias et autres libres-services',
      '5610C': 'Restauration de type rapide',
      '5621Z': 'Services des traiteurs',
      '5629A': 'Restauration collective sous contrat',
      '5629B': 'Autres services de restauration n.c.a.',
      '5630Z': 'Débits de boissons',
      '5510Z': 'Hôtels et hébergement similaire',
      '5520Z': 'Hébergement touristique et autre hébergement de courte durée',
      '5530Z': 'Terrains de camping et parcs pour caravanes ou véhicules de loisirs'
    };

    const activityLabel = hcrActivityCodes[establishment.activitePrincipaleEtablissement as keyof typeof hcrActivityCodes] ||
                         'Activité non reconnue dans l\'HCR';

    // Mapping des tranches d'effectifs
    const employeeRanges: { [key: string]: string } = {
      'NN': 'Non renseigné',
      '00': 'Pas de salarié',
      '01': '1 ou 2 salariés',
      '02': '3 à 5 salariés',
      '03': '6 à 9 salariés',
      '11': '10 à 19 salariés',
      '12': '20 à 49 salariés',
      '21': '50 à 99 salariés',
      '22': '100 à 199 salariés',
      '31': '200 à 249 salariés',
      '32': '250 à 499 salariés',
      '41': '500 à 999 salariés',
      '42': '1 000 à 1 999 salariés',
      '51': '2 000 à 4 999 salariés',
      '52': '5 000 à 9 999 salariés',
      '53': '10 000 salariés et plus'
    };

    return {
      isValid: true,
      siret: cleanSiret,
      siren: establishment.siren,
      companyName: companyName || 'Nom non disponible',
      address: address.trim(),
      city: establishment.libelleCommuneEtablissement,
      postalCode: establishment.codePostalEtablissement,
      activityCode: establishment.activitePrincipaleEtablissement,
      activityLabel,
      isActive,
      isHeadOffice: establishment.etablissementSiege,
      employeeRange: establishment.trancheEffectifsEtablissement ? 
                    employeeRanges[establishment.trancheEffectifsEtablissement] : 
                    'Non renseigné',
      creationDate: establishment.dateCreationEtablissement
    };

  } catch (error) {
    console.error('Erreur lors de la validation SIRET:', error);
    return {
      isValid: false,
      siret: siret,
      error: 'Erreur lors de la validation du SIRET'
    };
  }
}

/**
 * Vérifie si un code d'activité correspond au secteur HCR
 */
export function isHcrActivity(activityCode: string): boolean {
  const hcrCodes = [
    '5610A', '5610B', '5610C', // Restauration
    '5621Z', '5629A', '5629B', // Services traiteur et restauration collective
    '5630Z', // Débits de boissons
    '5510Z', '5520Z', '5530Z'  // Hébergement
  ];
  
  return hcrCodes.includes(activityCode);
}
