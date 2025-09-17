
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import { Brain, FileText, MessageSquare, Zap, Shield, Clock, Target, Users, CreditCard, Star } from "lucide-react";
import CTAButtons from "@/components/cta-buttons";

const mainFeatures = [
  {
    icon: Brain,
    title: "Matching Intelligent Spécialisé HCR",
    description: "Notre algorithme propriétaire comprend les spécificités du secteur : horaires décalés, saisonnalité, polyvalence requise. Il analyse les compétences techniques (cuisinier, serveur, réceptionniste) et les préférences (type d'établissement, zone géographique, disponibilité).",
    highlights: ["Analyse sectorielle avancée", "Prise en compte de la saisonnalité", "Matching géographique intelligent"]
  },
  {
    icon: FileText,
    title: "CV Parsing et Structuration Automatique",
    description: "Extraction automatique des données de CV avec reconnaissance des certifications HCR (HACCP, permis débit de boissons), expériences sectorielles et compétences spécifiques. Structuration intelligente pour une évaluation rapide des profils.",
    highlights: ["Reconnaissance certifications HCR", "Analyse expérience sectorielle", "Extraction compétences techniques"]
  },
  {
    icon: MessageSquare,
    title: "Évaluations Croisées Obligatoires",
    description: "Système d'avis bidirectionnel unique : candidats et recruteurs se notent mutuellement après chaque interaction. Obligation de réponse sous 48h pour maintenir la qualité de la plateforme et créer un écosystème de confiance.",
    highlights: ["Avis bidirectionnels", "Délai de réponse garanti", "Écosystème de confiance"]
  },
  {
    icon: Zap,
    title: "Réactivité 48h Garantie",
    description: "Engagement fort : toute interaction (candidature, proposition d'emploi, message) doit recevoir une réponse sous 48h maximum. Cette règle s'applique à tous les utilisateurs pour maintenir une dynamique de recrutement efficace.",
    highlights: ["Engagement de réactivité", "Dynamique maintenue", "Respect mutuel garanti"]
  },
  {
    icon: Shield,
    title: "Vérification et Sécurité des Profils",
    description: "Validation des profils candidats (vérification d'identité, références) et des recruteurs (entreprise existante, SIRET valide). Contrôles automatiques et manuels pour garantir la qualité des échanges.",
    highlights: ["Vérification d'identité", "Validation entreprises", "Contrôle qualité continu"]
  },
  {
    icon: Clock,
    title: "Disponibilité et Planning Temps Réel",
    description: "Mise à jour instantanée des disponibilités candidats et des postes ouverts. Calendrier intégré pour gérer les entretiens et les prises de poste. Synchronisation avec les plannings d'équipe existants.",
    highlights: ["Disponibilités temps réel", "Calendrier intégré", "Synchronisation plannings"]
  }
];

const subscriptionFeatures = [
  {
    icon: Target,
    title: "Abonnements Différenciés",
    description: "Version gratuite avec limitations (3 candidatures/mois) et versions premium pour accès illimité, outils avancés et priorité dans les matchs.",
    plans: [
      { name: "Candidat Gratuit", features: ["3 candidatures/mois", "Profil de base", "Notifications standards"] },
      { name: "Candidat Premium", features: ["Candidatures illimitées", "Profil premium", "Priorité dans les matchs", "Support prioritaire"] },
      { name: "Recruteur Pro", features: ["Offres illimitées", "Analytics avancés", "Sourcing actif", "Outils de tri avancés"] }
    ]
  },
  {
    icon: Users,
    title: "Outils Collaboratifs",
    description: "Espaces de travail partagés pour les équipes RH, historique des candidatures, notes partagées et processus de validation multi-niveaux pour les grands établissements."
  },
  {
    icon: Star,
    title: "Système de Réputation",
    description: "Score de réputation évolutif basé sur les évaluations, la réactivité, et la qualité des interactions. Badges de reconnaissance pour les meilleurs profils candidats et recruteurs."
  }
];

export default function FonctionnalitesPage() {
  return (
    <main>
      <Navigation />
      
      <HeroSection
        title="Fonctionnalités Avancées"
        subtitle="Technologie Spécialisée HCR"
        description="Découvrez comment Tiillo révolutionne le recrutement dans l'hôtellerie-restauration avec des outils pensés spécifiquement pour votre secteur."
        backgroundImage="https://static.seekingalpha.com/cdn/s3/uploads/getty_images/1405734677/image_1405734677.jpg?io=getty-c-crop-16-9"
        primaryButton={{
          text: "Télécharger l'application",
          href: "#"
        }}
      />

      {/* Main Features */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Fonctionnalités <span className="text-orange-600">Principales</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une suite complète d'outils conçus pour répondre aux défis spécifiques du recrutement en hôtellerie-restauration
            </p>
          </div>

          <div className="space-y-16">
            {mainFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              const isEven = index % 2 === 0;
              
              return (
                <div key={index} className={`flex flex-col ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-12`}>
                  <div className="flex-1">
                    <div className="flex items-center mb-6">
                      <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mr-4">
                        <IconComponent className="w-6 h-6" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">
                        {feature.title}
                      </h3>
                    </div>
                    
                    <p className="text-gray-600 text-lg leading-relaxed mb-6">
                      {feature.description}
                    </p>
                    
                    {feature.highlights && (
                      <ul className="space-y-2">
                        {feature.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-center text-gray-700">
                            <div className="w-2 h-2 bg-orange-600 rounded-full mr-3" />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className={`bg-gray-50 rounded-2xl p-8 ${isEven ? '' : 'lg:ml-8'}`}>
                      <div className="text-center">
                        <IconComponent className="w-24 h-24 text-orange-600 mx-auto mb-4" />
                        <div className="text-sm text-gray-600">
                          Fonctionnalité #{index + 1}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subscription Features */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Système d'<span className="text-orange-600">Abonnements</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Formules adaptées à tous les profils, du candidat individuel aux grandes chaînes hôtelières
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {subscriptionFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              
              return (
                <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </div>

                  {feature.plans && (
                    <div className="space-y-4">
                      {feature.plans.map((plan, planIdx) => (
                        <div key={planIdx} className="border border-gray-200 rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">{plan.name}</h4>
                          <ul className="space-y-1">
                            {plan.features.map((planFeature, featureIdx) => (
                              <li key={featureIdx} className="text-sm text-gray-600 flex items-center">
                                <div className="w-1.5 h-1.5 bg-orange-600 rounded-full mr-2" />
                                {planFeature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 gradient-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Prêt à découvrir ces fonctionnalités ?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Téléchargez Tiillo et expérimentez la différence d'une solution spécialisée HCR
          </p>
          <CTAButtons 
            variant="single-cta"
            primaryText="Télécharger maintenant"
            className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold shadow-lg transition-all duration-300 text-lg"
          />
        </div>
      </section>

      <Footer />
    </main>
  );
}
