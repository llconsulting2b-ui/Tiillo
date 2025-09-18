export const PROFILE_DRAFT_STATUSES = ['published', 'draft', 'submitted', 'rejected'] as const;
export type ProfileDraftState = (typeof PROFILE_DRAFT_STATUSES)[number];

export const DRAFT_STATUS_LABELS: Record<ProfileDraftState, string> = {
  published: 'Publié',
  draft: 'Brouillon',
  submitted: 'En attente de validation',
  rejected: 'Rejeté',
};

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  currency: string;
  interval: string;
  features: string[];
}

export const AVAILABLE_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'essential',
    name: 'Essential',
    price: 79,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Publication de 5 offres',
      'Accès messagerie candidats',
      'Statistiques essentielles',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 149,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Offres illimitées',
      'Matching avancé IA',
      'Support prioritaire',
      'Tableau de bord complet',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 249,
    currency: 'EUR',
    interval: 'month',
    features: [
      'Compte multi-établissements',
      'API & intégrations',
      'Accompagnement onboarding',
      'Rapports personnalisés',
    ],
  },
];

