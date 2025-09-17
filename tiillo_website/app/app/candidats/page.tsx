
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import { Search, Target, Clock, Star, TrendingUp, Users, Shield, Smartphone } from "lucide-react";
import { SubscriptionButton } from "@/components/cta-buttons";
import CTAButtons from "@/components/cta-buttons";

const candidateAdvantages = [
  {
    icon: Search,
    title: "Offres Ciblées HCR",
    description: "Fini les recherches dans des milliers d'annonces généralistes. Tiillo ne propose que des offres d'emploi dans l'hôtellerie-restauration, parfaitement adaptées à vos compétences et aspirations sectorielles.",
    stats: "Plus de 5 000 offres spécialisées disponibles"
  },
  {
    icon: Target,
    title: "Matching Intelligent",
    description: "Notre algorithme comprend votre profil HCR : type de cuisine maîtrisée, expérience en service, certifications (HACCP, permis débit), préférences d'horaires et disponibilité saisonnière.",
    stats: "87% de taux de matching réussi"
  },
  {
    icon: Clock,
    title: "Processus Accéléré",
    description: "Plus d'attente sans réponse ! Tous les recruteurs s'engagent à répondre sous 48h maximum. Vous savez rapidement si votre candidature intéresse ou si vous devez poursuivre ailleurs.",
    stats: "Réponse moyenne en 24h"
  },
  {
    icon: Star,
    title: "Système d'Évaluations",
    description: "Notez vos expériences avec les recruteurs et consultez les avis d'autres candidats. Identifiez les employeurs qui respectent leurs engagements et offrent de bonnes conditions de travail.",
    stats: "Base de données de 15 000+ avis"
  }
];

const processSteps = [
  {
    step: 1,
    title: "Créez votre profil",
    description: "Renseignez votre expérience HCR, vos certifications, vos préférences d'horaires et de localisation. Notre parsing automatique structure vos informations.",
    icon: Users
  },
  {
    step: 2,
    title: "Recevez des matchs",
    description: "L'algorithme vous propose des offres correspondant à votre profil. Vous pouvez aussi rechercher activement parmi les annonces disponibles.",
    icon: Target
  },
  {
    step: 3,
    title: "Candidatez facilement",
    description: "Un clic pour postuler ! Votre profil structuré est automatiquement envoyé. Plus besoin de refaire votre CV pour chaque candidature.",
    icon: Smartphone
  },
  {
    step: 4,
    title: "Suivez vos candidatures",
    description: "Tableau de bord en temps réel de vos candidatures. Réponse garantie sous 48h. Planification d'entretiens directement dans l'app.",
    icon: TrendingUp
  }
];

const subscriptionPlans = [
  {
    name: "Gratuit",
    price: "0€",
    period: "/mois",
    description: "Pour découvrir la plateforme",
    features: [
      "3 candidatures par mois",
      "Accès aux offres publiques",
      "Profil candidat de base",
      "Notifications standards",
      "Support par email"
    ],
    cta: "Commencer gratuitement",
    popular: false
  },
  {
    name: "Premium",
    price: "9,90€",
    period: "/mois",
    description: "Pour une recherche active",
    features: [
      "Candidatures illimitées",
      "Accès aux offres premium",
      "Profil candidat optimisé",
      "Priorité dans les matchs",
      "Notifications push prioritaires",
      "Support prioritaire",
      "Statistiques détaillées",
      "Visibilité étendue"
    ],
    cta: "Passer à Premium",
    popular: true
  },
  {
    name: "Saisonnier",
    price: "19,90€",
    period: "/3 mois",
    description: "Parfait pour les saisons",
    features: [
      "Toutes les fonctionnalités Premium",
      "Ciblage saisonnier avancé",
      "Alerte postes saisonniers",
      "Planificateur de saisons",
      "Réseau de contacts étendu"
    ],
    cta: "Idéal pour l'été",
    popular: false
  }
];

export default function CandidatsPage() {
  return (
    <main>
      <Navigation />
      
      <HeroSection
        title="Trouvez votre prochain emploi en HCR"
        subtitle="Spécialement conçu pour les candidats"
        description="Matching intelligent, réactivité garantie, et offres 100% spécialisées dans l'hôtellerie-restauration. Votre carrière mérite mieux qu'une recherche généraliste."
        backgroundImage="https://assets.bonappetit.com/photos/5ecd55358fe6eb7ced2ca312/16:9/w_2560%2Cc_limit/Atlanta-Covid-Reopening-Rays-on-the-River-Dining.jpg"
        primaryButton={{
          text: "Créer mon profil",
          href: "#"
        }}
      />

      {/* Advantages Section */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Pourquoi choisir <span className="text-orange-600">Tiillo</span> ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une expérience de recherche d'emploi repensée pour les professionnels de l'hôtellerie-restauration
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {candidateAdvantages.map((advantage, index) => {
              const IconComponent = advantage.icon;
              
              return (
                <div key={index} className="flex gap-6">
                  <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center flex-shrink-0">
                    <IconComponent className="w-8 h-8" />
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      {advantage.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed mb-4">
                      {advantage.description}
                    </p>
                    <div className="text-sm font-semibold text-orange-600">
                      {advantage.stats}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Comment ça <span className="text-orange-600">fonctionne</span> ?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Un processus simplifié en 4 étapes pour trouver rapidement l'emploi qui vous correspond
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {processSteps.map((step, index) => {
              const IconComponent = step.icon;
              
              return (
                <div key={index} className="text-center">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-10 h-10" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-orange-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </div>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Subscription Plans */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Choisissez votre <span className="text-orange-600">formule</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Plans flexibles adaptés à votre rythme de recherche d'emploi
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {subscriptionPlans.map((plan, index) => (
              <div key={index} className={`relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 ${plan.popular ? 'ring-2 ring-orange-600 scale-105' : 'hover:scale-105'}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-orange-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Le plus populaire
                    </div>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600">{plan.period}</span>
                  </div>
                  <p className="text-gray-600">{plan.description}</p>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <Shield className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <SubscriptionButton 
                  planName={plan.name}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-300 ${plan.popular ? 'gradient-orange text-white hover:opacity-90' : 'bg-gray-100 text-gray-900 hover:bg-gray-200'}`}
                >
                  {plan.cta}
                </SubscriptionButton>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial Section */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-12">
            Ils ont trouvé leur <span className="text-orange-600">emploi</span> avec Tiillo
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Enfin une app qui comprend notre métier ! En 2 semaines, j'ai trouvé un poste de chef de partie dans un restaurant gastronomique. Les recruteurs sont réactifs et sérieux."
              </p>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Marie L.</div>
                <div className="text-sm text-gray-600">Chef de Partie, Lyon</div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Parfait pour les saisonniers ! J'ai pu planifier toute ma saison d'hiver en montagne grâce aux alertes géolocalisées. Plus de galère pour trouver du travail."
              </p>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Thomas R.</div>
                <div className="text-sm text-gray-600">Serveur, Alpes</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 lg:py-24 gradient-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Votre prochain emploi vous attend
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Rejoignez les milliers de candidats HCR qui ont déjà trouvé leur bonheur sur Tiillo
          </p>
          <CTAButtons 
            variant="single-cta" 
            primaryText="Créer mon profil gratuitement"
            className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold shadow-lg transition-all duration-300 text-lg"
          />
        </div>
      </section>

      <Footer />
    </main>
  );
}
