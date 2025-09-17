
import { CandidateProfile, JobOffer } from '@prisma/client';

export interface MatchingCriteria {
  skills: string[];
  experience: string;
  languages?: { [key: string]: string };
  availability: string;
  workType: string[];
  desiredPositions: string[];
  desiredSalary?: number;
  location: {
    city: string;
    postalCode?: string;
  };
}

export interface JobOfferCriteria {
  position: string;
  category: string;
  requirements?: string;
  contractType: string;
  salary?: string;
  location: string;
  languages?: string[];
  physicalRequirements?: string;
}

export interface MatchingResult {
  score: number; // 0-100
  details: {
    skillsMatch: number;
    experienceMatch: number;
    languagesMatch: number;
    locationMatch: number;
    availabilityMatch: number;
    salaryMatch: number;
    contractTypeMatch: number;
    overallCompatibility: string;
  };
  recommendations: string[];
  strengths: string[];
  weaknesses: string[];
}

/**
 * Calcule le score de matching entre un candidat et une offre d'emploi
 */
export function calculateMatchingScore(
  candidate: MatchingCriteria,
  jobOffer: JobOfferCriteria
): MatchingResult {
  let totalScore = 0;
  const weights = {
    skills: 25,           // 25% - Le plus important
    experience: 20,       // 20%
    languages: 15,        // 15%
    location: 15,         // 15%
    availability: 10,     // 10%
    salary: 10,          // 10%
    contractType: 5       // 5%
  };

  const details = {
    skillsMatch: 0,
    experienceMatch: 0,
    languagesMatch: 0,
    locationMatch: 0,
    availabilityMatch: 0,
    salaryMatch: 0,
    contractTypeMatch: 0,
    overallCompatibility: ''
  };

  const recommendations: string[] = [];
  const strengths: string[] = [];
  const weaknesses: string[] = [];

  // 1. COMPÉTENCES (25 points max)
  const skillsScore = calculateSkillsMatch(candidate.skills, jobOffer.requirements, jobOffer.position);
  details.skillsMatch = skillsScore;
  totalScore += skillsScore * (weights.skills / 100);

  if (skillsScore >= 80) {
    strengths.push('Excellente correspondance des compétences');
  } else if (skillsScore >= 60) {
    strengths.push('Bonnes compétences correspondantes');
  } else if (skillsScore < 40) {
    weaknesses.push('Compétences insuffisantes pour ce poste');
    recommendations.push('Développer les compétences spécifiques au poste');
  }

  // 2. EXPÉRIENCE (20 points max)
  const experienceScore = calculateExperienceMatch(candidate.experience, jobOffer.requirements);
  details.experienceMatch = experienceScore;
  totalScore += experienceScore * (weights.experience / 100);

  if (experienceScore >= 80) {
    strengths.push('Niveau d\'expérience parfaitement adapté');
  } else if (experienceScore < 50) {
    if (candidate.experience === 'debutant') {
      recommendations.push('Postuler à des postes junior ou avec formation');
    } else {
      recommendations.push('Mettre en avant votre expérience dans votre CV');
    }
  }

  // 3. LANGUES (15 points max)
  const languagesScore = calculateLanguagesMatch(candidate.languages, jobOffer.languages);
  details.languagesMatch = languagesScore;
  totalScore += languagesScore * (weights.languages / 100);

  if (languagesScore >= 90) {
    strengths.push('Maîtrise parfaite des langues requises');
  } else if (languagesScore < 60 && jobOffer.languages && jobOffer.languages.length > 0) {
    weaknesses.push('Langues insuffisantes pour ce poste');
    recommendations.push(`Améliorer votre niveau en ${jobOffer.languages.join(', ')}`);
  }

  // 4. LOCALISATION (15 points max)
  const locationScore = calculateLocationMatch(candidate.location, jobOffer.location);
  details.locationMatch = locationScore;
  totalScore += locationScore * (weights.location / 100);

  if (locationScore >= 90) {
    strengths.push('Localisation idéale');
  } else if (locationScore < 50) {
    weaknesses.push('Distance importante du lieu de travail');
    recommendations.push('Vérifier les transports en commun ou envisager un déménagement');
  }

  // 5. DISPONIBILITÉ (10 points max)
  const availabilityScore = calculateAvailabilityMatch(candidate.availability, jobOffer.contractType);
  details.availabilityMatch = availabilityScore;
  totalScore += availabilityScore * (weights.availability / 100);

  // 6. SALAIRE (10 points max)
  const salaryScore = calculateSalaryMatch(candidate.desiredSalary, jobOffer.salary);
  details.salaryMatch = salaryScore;
  totalScore += salaryScore * (weights.salary / 100);

  if (salaryScore < 50) {
    recommendations.push('Négocier le salaire ou revoir vos attentes');
  }

  // 7. TYPE DE CONTRAT (5 points max)
  const contractTypeScore = calculateContractTypeMatch(candidate.workType, jobOffer.contractType);
  details.contractTypeMatch = contractTypeScore;
  totalScore += contractTypeScore * (weights.contractType / 100);

  // Déterminer la compatibilité globale
  if (totalScore >= 85) {
    details.overallCompatibility = 'Excellent match';
    strengths.push('Profil parfaitement adapté au poste');
  } else if (totalScore >= 70) {
    details.overallCompatibility = 'Très bon match';
    strengths.push('Profil très compatible avec le poste');
  } else if (totalScore >= 55) {
    details.overallCompatibility = 'Bon match';
  } else if (totalScore >= 40) {
    details.overallCompatibility = 'Match moyen';
    recommendations.push('Améliorer votre profil pour augmenter vos chances');
  } else {
    details.overallCompatibility = 'Match faible';
    recommendations.push('Ce poste ne correspond pas à votre profil actuel');
  }

  return {
    score: Math.round(totalScore),
    details,
    recommendations,
    strengths,
    weaknesses
  };
}

/**
 * Calcule la correspondance des compétences
 */
function calculateSkillsMatch(candidateSkills: string[], jobRequirements?: string, position?: string): number {
  if (!candidateSkills || candidateSkills.length === 0) return 0;

  // Compétences techniques par poste HCR
  const positionSkills: { [key: string]: string[] } = {
    'chef': ['cuisine', 'management', 'créativité', 'organisation', 'hygiène'],
    'sous-chef': ['cuisine', 'encadrement', 'organisation', 'polyvalence'],
    'cuisinier': ['cuisine', 'rapidité', 'hygiène', 'travail équipe'],
    'commis': ['bases cuisine', 'motivation', 'apprentissage', 'hygiène'],
    'serveur': ['service', 'relationnel', 'rapidité', 'présentation'],
    'barman': ['bar', 'cocktails', 'relationnel', 'créativité'],
    'réceptionniste': ['accueil', 'langues', 'informatique', 'relationnel'],
    'femme de chambre': ['ménage', 'discrétion', 'efficacité', 'présentation'],
    'plongeur': ['nettoyage', 'rapidité', 'résistance physique']
  };

  const requiredSkills = position ? positionSkills[position.toLowerCase()] || [] : [];
  
  // Analyser les exigences du poste
  if (jobRequirements) {
    const requirementsText = jobRequirements.toLowerCase();
    Object.values(positionSkills).flat().forEach(skill => {
      if (requirementsText.includes(skill)) {
        requiredSkills.push(skill);
      }
    });
  }

  if (requiredSkills.length === 0) return 75; // Score neutre si pas d'exigences spécifiques

  // Calculer la correspondance
  const candidateSkillsLower = candidateSkills.map(s => s.toLowerCase());
  const matchingSkills = requiredSkills.filter(skill => 
    candidateSkillsLower.some(cs => cs.includes(skill) || skill.includes(cs))
  );

  const matchPercentage = (matchingSkills.length / requiredSkills.length) * 100;
  
  // Bonus pour compétences supplémentaires
  const extraSkills = candidateSkillsLower.length - matchingSkills.length;
  const bonus = Math.min(extraSkills * 2, 10);

  return Math.min(matchPercentage + bonus, 100);
}

/**
 * Calcule la correspondance d'expérience
 */
function calculateExperienceMatch(candidateExp: string, jobRequirements?: string): number {
  const expLevels: { [key: string]: number } = {
    'debutant': 1,
    '1-3 ans': 2,
    '3-5 ans': 3,
    '5+ ans': 4
  };

  const candidateLevel = expLevels[candidateExp] || 1;
  
  // Analyser les exigences
  let requiredLevel = 1;
  if (jobRequirements) {
    const req = jobRequirements.toLowerCase();
    if (req.includes('expérience requise') || req.includes('5 ans') || req.includes('senior')) {
      requiredLevel = 4;
    } else if (req.includes('3 ans') || req.includes('confirmé')) {
      requiredLevel = 3;
    } else if (req.includes('1 an') || req.includes('débutant accepté')) {
      requiredLevel = 1;
    } else {
      requiredLevel = 2;
    }
  }

  // Calcul du score
  if (candidateLevel >= requiredLevel) {
    return 100; // Parfait match
  } else if (candidateLevel === requiredLevel - 1) {
    return 75; // Proche mais légèrement insuffisant
  } else {
    return Math.max(50 - (requiredLevel - candidateLevel) * 15, 10);
  }
}

/**
 * Calcule la correspondance des langues
 */
function calculateLanguagesMatch(candidateLanguages?: { [key: string]: string }, requiredLanguages?: string[]): number {
  if (!requiredLanguages || requiredLanguages.length === 0) return 85; // Pas d'exigence = neutre
  if (!candidateLanguages) return 20; // Candidat sans langues

  const levelScores: { [key: string]: number } = {
    'débutant': 25,
    'intermédiaire': 60,
    'avancé': 85,
    'courant': 95,
    'natif': 100
  };

  let totalScore = 0;
  let languageCount = 0;

  for (const requiredLang of requiredLanguages) {
    languageCount++;
    const candidateLevel = candidateLanguages[requiredLang.toLowerCase()];
    
    if (candidateLevel) {
      totalScore += levelScores[candidateLevel] || 50;
    } else {
      totalScore += 0; // Langue manquante
    }
  }

  return languageCount > 0 ? totalScore / languageCount : 0;
}

/**
 * Calcule la correspondance géographique
 */
function calculateLocationMatch(candidateLocation: { city: string, postalCode?: string }, jobLocation: string): number {
  const candidateCity = candidateLocation.city.toLowerCase();
  const jobCity = jobLocation.toLowerCase();

  // Même ville = match parfait
  if (candidateCity === jobCity) return 100;

  // Même département (codes postaux)
  if (candidateLocation.postalCode && jobLocation) {
    const candidateDept = candidateLocation.postalCode.substring(0, 2);
    // Extraire le code postal de la localisation du job (approximation)
    const deptMatch = jobLocation.match(/\b(\d{2})\d{3}\b/);
    if (deptMatch && deptMatch[1] === candidateDept) {
      return 75;
    }
  }

  // Villes similaires ou région proche (logique simplifiée)
  const distance = calculateCityDistance(candidateCity, jobCity);
  if (distance < 20) return 80;
  if (distance < 50) return 60;
  if (distance < 100) return 40;
  
  return 20; // Très éloigné
}

/**
 * Calcule une distance approximative entre villes (simplifiée)
 */
function calculateCityDistance(city1: string, city2: string): number {
  // Logique simplifiée - dans un vrai système, utiliser une API de géolocalisation
  const majorCities: { [key: string]: { [key: string]: number } } = {
    'paris': { 'lyon': 460, 'marseille': 660, 'nice': 930, 'toulouse': 680 },
    'lyon': { 'paris': 460, 'marseille': 280, 'nice': 470, 'grenoble': 100 },
    'marseille': { 'paris': 660, 'lyon': 280, 'nice': 160, 'toulouse': 360 }
  };

  return majorCities[city1]?.[city2] || majorCities[city2]?.[city1] || 200; // Distance par défaut
}

/**
 * Calcule la correspondance de disponibilité
 */
function calculateAvailabilityMatch(candidateAvailability: string, jobContractType: string): number {
  const availabilityScores: { [key: string]: { [key: string]: number } } = {
    'immédiat': { 'cdi': 100, 'cdd': 100, 'seasonal': 100, 'stage': 100 },
    'sous 1 mois': { 'cdi': 90, 'cdd': 85, 'seasonal': 95, 'stage': 90 },
    'sous 3 mois': { 'cdi': 70, 'cdd': 60, 'seasonal': 80, 'stage': 50 },
    'selon offre': { 'cdi': 75, 'cdd': 75, 'seasonal': 75, 'stage': 75 }
  };

  return availabilityScores[candidateAvailability]?.[jobContractType] || 50;
}

/**
 * Calcule la correspondance salariale
 */
function calculateSalaryMatch(desiredSalary?: number, jobSalary?: string): number {
  if (!desiredSalary || !jobSalary) return 70; // Neutre si pas d'information

  // Extraire le salaire de la chaîne (logique simplifiée)
  const salaryMatch = jobSalary.match(/(\d+)/);
  if (!salaryMatch) return 70;

  const jobSalaryNum = parseInt(salaryMatch[1]);
  
  // Calculer l'écart
  const ratio = jobSalaryNum / desiredSalary;
  
  if (ratio >= 1.1) return 100; // Salaire supérieur aux attentes
  if (ratio >= 0.9) return 90;  // Dans la fourchette
  if (ratio >= 0.8) return 70;  // Légèrement en dessous
  if (ratio >= 0.7) return 50;  // Nettement en dessous
  
  return 30; // Très insuffisant
}

/**
 * Calcule la correspondance du type de contrat
 */
function calculateContractTypeMatch(candidateWorkTypes: string[], jobContractType: string): number {
  if (!candidateWorkTypes || candidateWorkTypes.length === 0) return 70;
  
  // Normalisation des types de contrat
  const contractMapping: { [key: string]: string[] } = {
    'cdi': ['permanent', 'cdi'],
    'cdd': ['temporary', 'cdd', 'temporaire'],
    'seasonal': ['seasonal', 'saisonnier', 'saison'],
    'stage': ['stage', 'internship']
  };

  for (const candidateType of candidateWorkTypes) {
    const candidateTypeLower = candidateType.toLowerCase();
    const jobTypeLower = jobContractType.toLowerCase();
    
    // Correspondance directe
    if (candidateTypeLower === jobTypeLower) return 100;
    
    // Correspondance par mapping
    for (const [key, values] of Object.entries(contractMapping)) {
      if (values.includes(candidateTypeLower) && values.includes(jobTypeLower)) {
        return 100;
      }
    }
  }

  return 40; // Pas de correspondance
}

/**
 * Obtenir des recommandations personnalisées pour améliorer le matching
 */
export function getPersonalizedRecommendations(matchingResult: MatchingResult): string[] {
  const recommendations: string[] = [...matchingResult.recommendations];

  // Recommandations basées sur les scores les plus faibles
  const { details } = matchingResult;
  const scores = [
    { name: 'compétences', score: details.skillsMatch },
    { name: 'expérience', score: details.experienceMatch },
    { name: 'langues', score: details.languagesMatch },
    { name: 'localisation', score: details.locationMatch }
  ];

  // Identifier les 2 points les plus faibles
  const weakestPoints = scores.sort((a, b) => a.score - b.score).slice(0, 2);

  weakestPoints.forEach(point => {
    if (point.score < 60) {
      switch (point.name) {
        case 'compétences':
          recommendations.push('Suivre des formations pour développer vos compétences techniques');
          break;
        case 'expérience':
          recommendations.push('Chercher des stages ou missions courtes pour gagner en expérience');
          break;
        case 'langues':
          recommendations.push('Améliorer votre niveau en langues étrangères');
          break;
        case 'localisation':
          recommendations.push('Élargir votre zone de recherche ou considérer la mobilité');
          break;
      }
    }
  });

  return [...new Set(recommendations)]; // Supprimer les doublons
}
