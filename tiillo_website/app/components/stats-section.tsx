
"use client";

import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useEffect, useState } from "react";
import { TrendingUp, Users, Clock, Target } from "lucide-react";
import dynamic from 'next/dynamic';

const stats = [
  {
    icon: TrendingUp,
    value: 265,
    suffix: "%",
    label: "Taux de turnover moyen",
    description: "dans la restauration",
  },
  {
    icon: Users,
    value: 198600,
    suffix: "+",
    label: "Emplois saisonniers",
    description: "chaque été en HCR",
  },
  {
    icon: Clock,
    value: 47,
    suffix: " jours",
    label: "Temps de recrutement",
    description: "médian en France",
  },
  {
    icon: Target,
    value: 61,
    suffix: "%",
    label: "Recrutements difficiles",
    description: "chez les cuisiniers",
  },
];

function CountUpNumber({ 
  target, 
  isVisible 
}: { 
  target: number; 
  isVisible: boolean; 
}) {
  const [current, setCurrent] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !isVisible) return;
    
    setCurrent(0);
    const increment = target / 100;
    const timer = setInterval(() => {
      setCurrent(prev => {
        const next = prev + increment;
        if (next >= target) {
          clearInterval(timer);
          return target;
        }
        return next;
      });
    }, 20);

    return () => clearInterval(timer);
  }, [target, isVisible, mounted]);

  if (!mounted) {
    return <span>{target.toLocaleString()}</span>;
  }

  return (
    <span>
      {Math.floor(current).toLocaleString()}
    </span>
  );
}

export default function StatsSection() {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  return (
    <section className="py-16 lg:py-24 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Le défi du recrutement en <span className="text-orange-600">HCR</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Un secteur unique avec des enjeux spécifiques que les plateformes généralistes ne comprennent pas
          </p>
        </motion.div>

        <div ref={ref} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 text-center"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 bg-orange-100 text-orange-600 rounded-lg mb-4">
                  <IconComponent className="w-6 h-6" />
                </div>
                
                <div className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
                  <CountUpNumber target={stat.value} isVisible={inView} />
                  <span className="text-orange-600">{stat.suffix}</span>
                </div>
                
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {stat.label}
                </h3>
                
                <p className="text-gray-600 text-sm">
                  {stat.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <p className="text-gray-600 text-lg italic">
            "Il faut une solution spécialisée pour comprendre ces enjeux uniques"
          </p>
        </motion.div>
      </div>
    </section>
  );
}
