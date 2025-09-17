
export interface EvaluationCriteria {
  // Critères pour évaluer un candidat
  technicalSkills: number;      // 1-5: Compétences techniques
  punctuality: number;          // 1-5: Ponctualité et assiduité  
  teamwork: number;            // 1-5: Intégration dans l'équipe
  customerService: number;      // 1-5: Service client (si applicable)
  adaptability: number;         // 1-5: Capacité d'adaptation
  reliability: number;          // 1-5: Fiabilité générale
}

export interface EstablishmentEvaluationCriteria {
  // Critères pour évaluer un établissement
  workEnvironment: number;      // 1-5: Qualité de l'environnement de travail
  management: number;           // 1-5: Qualité du management
  conditionsRespected: number;  // 1-5: Respect des conditions annoncées
  equipment: number;            // 1-5: Qualité des équipements et outils
  atmosphere: number;           // 1-5: Ambiance de travail
  growthOpportunity: number;    // 1-5: Opportunités d'évolution
}

export interface EvaluationData {
  contractId: string;
  evaluatorId: string;
  evaluatedId: string;
  type: 'candidate' | 'establishment';
  
  // Notes détaillées
  criteria: EvaluationCriteria | EstablishmentEvaluationCriteria;
  
  // Note globale calculée
  overallRating: number;
  
  // Commentaire obligatoire
  comment: string;
  
  // Recommandation
  wouldRecommend: boolean;
  
  // Points forts (optionnel)
  strengths?: string[];
  
  // Points d'amélioration (optionnel)
  improvements?: string[];
  
  // Visibilité
  isPublic: boolean;
  
  // Timestamps
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EvaluationReminder {
  contractId: string;
  candidateId: string;
  recruiterId: string;
  contractEndDate: Date;
  remindersSent: number;
  lastReminderDate?: Date;
  candidateEvaluated: boolean;
  recruiterEvaluated: boolean;
  isBlocked: boolean;
}

/**
 * Calcule la note globale à partir des critères
 */
export function calculateOverallRating(criteria: EvaluationCriteria | EstablishmentEvaluationCriteria): number {
  const values = Object.values(criteria);
  const sum = values.reduce((acc, val) => acc + val, 0);
  return Math.round((sum / values.length) * 10) / 10; // Arrondi à 1 décimale
}

/**
 * Valide qu'une évaluation est complète
 */
export function validateEvaluation(evaluation: Partial<EvaluationData>): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Vérifications obligatoires
  if (!evaluation.contractId) errors.push('ID du contrat requis');
  if (!evaluation.evaluatorId) errors.push('ID de l\'évaluateur requis');
  if (!evaluation.evaluatedId) errors.push('ID de l\'évalué requis');
  if (!evaluation.type) errors.push('Type d\'évaluation requis');
  if (!evaluation.comment || evaluation.comment.trim().length < 10) {
    errors.push('Commentaire obligatoire (minimum 10 caractères)');
  }
  if (evaluation.wouldRecommend === undefined) errors.push('Recommandation obligatoire');

  // Validation des critères
  if (!evaluation.criteria) {
    errors.push('Critères d\'évaluation requis');
  } else {
    const criteria = evaluation.criteria;
    const values = Object.values(criteria);
    
    // Vérifier que toutes les notes sont entre 1 et 5
    for (const value of values) {
      if (typeof value !== 'number' || value < 1 || value > 5) {
        errors.push('Toutes les notes doivent être entre 1 et 5');
        break;
      }
    }

    // Vérifier le nombre de critères selon le type
    if (evaluation.type === 'candidate' && values.length !== 6) {
      errors.push('6 critères requis pour l\'évaluation candidat');
    } else if (evaluation.type === 'establishment' && values.length !== 6) {
      errors.push('6 critères requis pour l\'évaluation établissement');
    }
  }

  return { isValid: errors.length === 0, errors };
}

/**
 * Génère un rapport d'évaluation
 */
export function generateEvaluationReport(evaluation: EvaluationData): string {
  const type = evaluation.type === 'candidate' ? 'candidat' : 'établissement';
  const rating = evaluation.overallRating;
  
  let report = `Évaluation ${type} - Note globale: ${rating}/5\n\n`;
  
  if (evaluation.type === 'candidate') {
    const criteria = evaluation.criteria as EvaluationCriteria;
    report += `Compétences techniques: ${criteria.technicalSkills}/5\n`;
    report += `Ponctualité: ${criteria.punctuality}/5\n`;
    report += `Travail en équipe: ${criteria.teamwork}/5\n`;
    report += `Service client: ${criteria.customerService}/5\n`;
    report += `Adaptabilité: ${criteria.adaptability}/5\n`;
    report += `Fiabilité: ${criteria.reliability}/5\n\n`;
  } else {
    const criteria = evaluation.criteria as EstablishmentEvaluationCriteria;
    report += `Environnement de travail: ${criteria.workEnvironment}/5\n`;
    report += `Management: ${criteria.management}/5\n`;
    report += `Respect des conditions: ${criteria.conditionsRespected}/5\n`;
    report += `Équipements: ${criteria.equipment}/5\n`;
    report += `Ambiance: ${criteria.atmosphere}/5\n`;
    report += `Opportunités d'évolution: ${criteria.growthOpportunity}/5\n\n`;
  }
  
  report += `Recommande: ${evaluation.wouldRecommend ? 'Oui' : 'Non'}\n\n`;
  report += `Commentaire: ${evaluation.comment}\n\n`;
  
  if (evaluation.strengths && evaluation.strengths.length > 0) {
    report += `Points forts:\n${evaluation.strengths.map(s => `- ${s}`).join('\n')}\n\n`;
  }
  
  if (evaluation.improvements && evaluation.improvements.length > 0) {
    report += `Points d'amélioration:\n${evaluation.improvements.map(i => `- ${i}`).join('\n')}\n`;
  }
  
  return report;
}

/**
 * Détermine si un compte doit être bloqué pour évaluations manquantes
 */
export function shouldBlockAccount(
  contractEndDate: Date,
  candidateEvaluated: boolean,
  recruiterEvaluated: boolean,
  remindersSent: number
): boolean {
  const now = new Date();
  const daysSinceEnd = Math.floor((now.getTime() - contractEndDate.getTime()) / (1000 * 60 * 60 * 24));
  
  // Blocage après 7 jours si pas d'évaluation ET au moins 2 rappels envoyés
  return daysSinceEnd >= 7 && (!candidateEvaluated || !recruiterEvaluated) && remindersSent >= 2;
}

/**
 * Génère le contenu d'un email de rappel d'évaluation
 */
export function generateEvaluationReminderEmail(
  recipientType: 'candidate' | 'recruiter',
  recipientName: string,
  contractTitle: string,
  otherPartyName: string,
  daysLeft: number
): { subject: string; content: string } {
  const subject = `⏰ Rappel d'évaluation - ${contractTitle}`;
  
  const urgencyText = daysLeft <= 0 
    ? "⚠️ URGENT - Votre compte sera bloqué si vous n'évaluez pas sous 48h"
    : `Vous avez encore ${daysLeft} jour${daysLeft > 1 ? 's' : ''} pour évaluer`;

  const content = `
Bonjour ${recipientName},

${urgencyText}

Votre mission "${contractTitle}" avec ${otherPartyName} est terminée.

Pour maintenir la qualité de notre plateforme et aider les autres utilisateurs, nous avons besoin de votre évaluation.

${recipientType === 'candidate' ? 
  '🏢 Évaluez l\'établissement sur :' : 
  '👤 Évaluez le candidat sur :'}

${recipientType === 'candidate' ? `
• Environnement de travail
• Qualité du management  
• Respect des conditions annoncées
• Équipements et outils
• Ambiance de travail
• Opportunités d'évolution
` : `
• Compétences techniques
• Ponctualité et assiduité
• Travail en équipe
• Service client
• Adaptabilité
• Fiabilité générale
`}

⭐ L'évaluation est obligatoire et doit inclure un commentaire détaillé.

[ÉVALUER MAINTENANT]

❗ Important : Votre compte sera automatiquement bloqué si vous n'évaluez pas dans les 7 jours suivant la fin du contrat.

Merci de votre participation !

L'équipe Tiillo
`;

  return { subject, content };
}

/**
 * Calcule les statistiques d'évaluation pour un profil
 */
export interface EvaluationStats {
  averageRating: number;
  totalEvaluations: number;
  recommendationRate: number; // Pourcentage de recommandations
  criteriaAverages: { [key: string]: number };
  recentTrend: 'up' | 'down' | 'stable';
}

export function calculateEvaluationStats(evaluations: EvaluationData[]): EvaluationStats {
  if (evaluations.length === 0) {
    return {
      averageRating: 0,
      totalEvaluations: 0,
      recommendationRate: 0,
      criteriaAverages: {},
      recentTrend: 'stable'
    };
  }

  // Note moyenne
  const averageRating = evaluations.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / evaluations.length;
  
  // Taux de recommandation
  const recommendations = evaluations.filter(evaluation => evaluation.wouldRecommend).length;
  const recommendationRate = (recommendations / evaluations.length) * 100;
  
  // Moyennes par critère
  const criteriaAverages: { [key: string]: number } = {};
  const firstEval = evaluations[0];
  
  if (firstEval.criteria) {
    const criteriaKeys = Object.keys(firstEval.criteria);
    
    for (const key of criteriaKeys) {
      const values = evaluations
        .map(evaluation => (evaluation.criteria as any)[key])
        .filter(val => typeof val === 'number');
      
      if (values.length > 0) {
        criteriaAverages[key] = values.reduce((sum, val) => sum + val, 0) / values.length;
      }
    }
  }
  
  // Tendance récente (compare les 30% les plus récentes avec les 30% les plus anciennes)
  let recentTrend: 'up' | 'down' | 'stable' = 'stable';
  
  if (evaluations.length >= 6) {
    const sortedByDate = [...evaluations].sort((a, b) => 
      new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
    );
    
    const oldCount = Math.floor(evaluations.length * 0.3);
    const recentCount = Math.floor(evaluations.length * 0.3);
    
    const oldEvals = sortedByDate.slice(0, oldCount);
    const recentEvals = sortedByDate.slice(-recentCount);
    
    const oldAverage = oldEvals.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / oldEvals.length;
    const recentAverage = recentEvals.reduce((sum, evaluation) => sum + evaluation.overallRating, 0) / recentEvals.length;
    
    const difference = recentAverage - oldAverage;
    
    if (difference > 0.3) recentTrend = 'up';
    else if (difference < -0.3) recentTrend = 'down';
  }
  
  return {
    averageRating: Math.round(averageRating * 10) / 10,
    totalEvaluations: evaluations.length,
    recommendationRate: Math.round(recommendationRate),
    criteriaAverages,
    recentTrend
  };
}
