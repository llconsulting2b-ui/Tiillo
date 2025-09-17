
import Navigation from "@/components/navigation";
import HeroSection from "@/components/hero-section";
import Footer from "@/components/footer";
import { Target, Clock, Users, BarChart3, Filter, Shield, Zap, Star, TrendingUp, CheckCircle } from "lucide-react";
import { SubscriptionButton } from "@/components/cta-buttons";
import CTAButtons from "@/components/cta-buttons";

const employerAdvantages = [
  {
    icon: Target,
    title: "Candidats Pré-qualifiés HCR",
    description: "Tous nos candidats ont une expérience dans l'hôtellerie-restauration. Fini le tri parmi des centaines de profils inadaptés. Notre algorithme ne vous propose que des candidats qualifiés pour votre secteur.",
    stats: "95% de candidats avec expérience HCR"
  },
  {
    icon: Clock,
    title: "Recrutement Accéléré",
    description: "Réduisez votre temps de recrutement de 65% en moyenne. Les candidats s'engagent à répondre sous 48h, vous permettant de combler vos postes urgents plus rapidement.",
    stats: "Délai moyen de recrutement : 12 jours"
  },
  {
    icon: Users,
    title: "Gestion Multi-établissements",
    description: "Interface adaptée aux chaînes et groupes hôteliers. Gérez vos recrutements pour tous vos établissements depuis un seul compte avec des droits différenciés par équipe.",
    stats: "Compatible avec 500+ établissements"
  },
  {
    icon: BarChart3,
    title: "Analytics de Recrutement",
    description: "Tableaux de bord détaillés : sources des candidats, taux de conversion, temps par étape, coût par recrutement. Optimisez votre processus avec des données concrètes.",
    stats: "15+ indicateurs de performance"
  }
];

const recruitmentProcess = [
  {
    step: 1,
    title: "Créez vos offres",
    description: "Publiez vos annonces avec notre formulaire optimisé HCR. Certifications requises, horaires, avantages sectoriels... tout est prévu.",
    icon: Target
  },
  {
    step: 2,
    title: "Recevez des candidats qualifiés",
    description: "Notre algorithme vous envoie uniquement des profils correspondant à vos critères. Chaque candidat a été pré-sélectionné selon votre demande.",
    icon: Filter
  },
  {
    step: 3,
    title: "Évaluez et sélectionnez",
    description: "Outils de tri avancés, notes collaboratives, historique des évaluations. Prenez des décisions éclairées rapidement.",
    icon: CheckCircle
  },
  {
    step: 4,
    title: "Planifiez et recrutez",
    description: "Calendrier intégré pour les entretiens, suivi des candidatures, notifications automatiques. Finalisez vos recrutements efficacement.",
    icon: TrendingUp
  }
];

const professionalPlans = [
  {
    name: "Starter",
    price: "49€",
    period: "/mois",
    description: "Pour les petits établissements",
    features: [
      "3 offres actives simultanées",
      "50 candidatures par mois",
      "Outils de base",
      "Support par email",
      "1 utilisateur inclus"
    ],
    cta: "Commencer l'essai gratuit",
    popular: false
  },
  {
    name: "Professional",
    price: "149€",
    period: "/mois",
    description: "Pour les établissements moyens",
    features: [
      "10 offres actives simultanées",
      "200 candidatures par mois",
      "Analytics avancés",
      "Sourcing actif de candidats",
      "Multi-utilisateurs (5 inclus)",
      "Support prioritaire",
      "Formation équipe incluse",
      "API d'intégration"
    ],
    cta: "Choisir Professional",
    popular: true
  },
  {
    name: "Enterprise",
    price: "Sur mesure",
    period: "",
    description: "Pour les chaînes et groupes",
    features: [
      "Offres illimitées",
      "Candidatures illimitées",
      "Dashboard multi-établissements",
      "Account manager dédié",
      "Utilisateurs illimités",
      "Intégrations sur mesure",
      "Formation avancée",
      "Support téléphonique 24/7"
    ],
    cta: "Nous contacter",
    popular: false
  }
];

const toolsFeatures = [
  {
    icon: Filter,
    title: "Sourcing Actif",
    description: "Recherchez proactivement dans notre base de candidats avec des filtres spécialisés : type de cuisine, certifications, expérience, disponibilité géographique."
  },
  {
    icon: Shield,
    title: "Vérification des Profils",
    description: "Tous les candidats sont vérifiés : identité, références, certifications HCR. Recrutez en toute confiance avec des profils authentiques."
  },
  {
    icon: Zap,
    title: "Notifications Intelligentes",
    description: "Alertes personnalisées pour les nouveaux candidats correspondant à vos critères, les réponses urgentes, et les postes à pourvoir rapidement."
  },
  {
    icon: BarChart3,
    title: "Reporting Avancé",
    description: "Analysez vos performances de recrutement, identifiez les meilleures sources de candidats, et optimisez vos coûts d'acquisition."
  }
];

export default function EmployeursPage() {
  return (
    <main>
      <Navigation />
      
      <HeroSection
        title="Recrutez plus efficacement en HCR"
        subtitle="Solution professionnelle pour recruteurs"
        description="Candidats pré-qualifiés, processus accéléré, et outils spécialisés pour vos recrutements dans l'hôtellerie-restauration. Transformez votre façon de recruter."
        backgroundImage="https://assets.entrepreneur.com/content/3x2/2000/20160915213625-GettyImages-506827008.jpeg?format=pjeg&auto=webp&crop=16:9"
        primaryButton={{
          text: "Démarrer l'essai gratuit",
          href: "#"
        }}
      />

      {/* Employer Advantages */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Recrutez <span className="text-orange-600">différemment</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Une approche révolutionnaire du recrutement spécialement pensée pour les défis de l'hôtellerie-restauration
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {employerAdvantages.map((advantage, index) => {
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

      {/* Recruitment Process */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Processus de recrutement <span className="text-orange-600">optimisé</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              4 étapes simples pour recruter rapidement les meilleurs profils HCR
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {recruitmentProcess.map((step, index) => {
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

      {/* Tools & Features */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Outils <span className="text-orange-600">professionnels</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Suite complète d'outils pour optimiser votre recrutement et gérer vos équipes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {toolsFeatures.map((feature, index) => {
              const IconComponent = feature.icon;
              
              return (
                <div key={index} className="bg-gray-50 rounded-xl p-8 hover:bg-white hover:shadow-lg transition-all duration-300">
                  <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-6">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Professional Plans */}
      <section className="py-16 lg:py-24 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Plans <span className="text-orange-600">professionnels</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Formules adaptées à la taille de votre établissement et à vos besoins de recrutement
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {professionalPlans.map((plan, index) => (
              <div key={index} className={`relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 ${plan.popular ? 'ring-2 ring-orange-600 scale-105' : 'hover:scale-105'}`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-orange-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                      Le plus choisi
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
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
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

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-4">
              Essai gratuit de 14 jours • Sans engagement • Support inclus
            </p>
            <p className="text-sm text-gray-500">
              Plus de 500 établissements nous font confiance
            </p>
          </div>
        </div>
      </section>

      {/* Success Stories */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-12">
            Ils ont transformé leurs <span className="text-orange-600">recrutements</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-50 rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Nous avons réduit notre temps de recrutement de 70%. Les candidats sont qualifiés et motivés. L'équipe RH peut enfin se concentrer sur l'intégration plutôt que sur le tri des CV."
              </p>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Sophie M.</div>
                <div className="text-sm text-gray-600">DRH, Groupe hôtelier (12 établissements)</div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-xl p-6 shadow-lg">
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
              </div>
              <p className="text-gray-700 mb-4 italic">
                "Parfait pour nos recrutements saisonniers. Nous anticipons maintenant nos besoins et trouvons rapidement les profils pour nos stations de ski. ROI exceptionnel !"
              </p>
              <div className="text-left">
                <div className="font-semibold text-gray-900">Marc L.</div>
                <div className="text-sm text-gray-600">Directeur Général, Chaîne de restaurants (8 établissements)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 lg:py-24 gradient-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Prêt à révolutionner vos recrutements ?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Rejoignez les centaines d'établissements qui recrutent déjà plus efficacement avec Tiillo
          </p>
          <CTAButtons 
            variant="dual-cta"
            primaryText="Essai gratuit 14 jours"
            secondaryText="Demander une démo"
          />
        </div>
      </section>

      <Footer />
    </main>
  );
}
