
"use client";

import { motion } from "framer-motion";
import { Brain, FileText, MessageSquare, Zap, Shield, Clock } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Matching Intelligent",
    description: "Algorithme spécialisé HCR qui comprend les spécificités du secteur et match parfaitement candidats et recruteurs",
  },
  {
    icon: FileText,
    title: "CV Parsing Automatique",
    description: "Extraction et structuration automatique des données de CV pour une évaluation rapide et précise des profils",
  },
  {
    icon: MessageSquare,
    title: "Évaluations Croisées",
    description: "Système d'avis bidirectionnel avec obligation de réponse sous 48h pour maintenir la qualité des interactions",
  },
  {
    icon: Zap,
    title: "Réactivité Garantie",
    description: "Engagement de réponse sous 48h maximum pour maintenir une dynamique de recrutement efficace",
  },
  {
    icon: Shield,
    title: "Profils Vérifiés",
    description: "Validation des profils candidats et recruteurs pour garantir des échanges de qualité et sécurisés",
  },
  {
    icon: Clock,
    title: "Disponibilité Temps Réel",
    description: "Mise à jour instantanée des disponibilités pour un matching optimal entre offres et demandes",
  },
];

export default function FeaturesGrid() {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Une technologie pensée pour l'<span className="text-orange-600">HCR</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Fonctionnalités avancées spécialement conçues pour répondre aux défis uniques du recrutement en hôtellerie-restauration
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const IconComponent = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="bg-gray-50 rounded-xl p-6 hover:bg-white hover:shadow-lg transition-all duration-300 cursor-pointer group"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 text-orange-600 rounded-lg mb-4 group-hover:bg-orange-600 group-hover:text-white transition-all duration-300">
                  <IconComponent className="w-6 h-6" />
                </div>
                
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
