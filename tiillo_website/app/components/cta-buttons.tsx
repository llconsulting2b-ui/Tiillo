
"use client";

import { Button } from "@/components/ui/button";
import { Apple, Play } from "lucide-react";
import { toast } from "sonner";

interface CTAButtonsProps {
  variant?: "app-stores" | "single-cta" | "dual-cta";
  primaryText?: string;
  secondaryText?: string;
  className?: string;
}

export default function CTAButtons({ 
  variant = "app-stores", 
  primaryText = "Télécharger l'app",
  secondaryText = "Demander une démo",
  className = ""
}: CTAButtonsProps) {
  const handleAppStoreClick = () => {
    toast.info("Application disponible sur l'App Store iOS ! Recherchez 'Tiillo MarketJob'");
  };

  const handleGooglePlayClick = () => {
    toast.info("Version Android en cours de développement. Disponible bientôt !");
  };

  const handlePrimaryAction = () => {
    toast.success("Redirection vers l'App Store...", {
      description: "Téléchargement de Tiillo MarketJob en cours"
    });
  };

  const handleSecondaryAction = () => {
    toast.info("Contactez-nous pour une démonstration personnalisée", {
      description: "Notre équipe vous répondra sous 24h"
    });
  };

  const handleSubscriptionAction = (planType: string) => {
    toast.success(`Plan ${planType} sélectionné !`, {
      description: "Redirection vers la création de compte..."
    });
  };

  if (variant === "app-stores") {
    return (
      <div className={`flex flex-col sm:flex-row gap-4 justify-center items-center ${className}`}>
        <Button 
          className="bg-black text-white hover:bg-gray-800 px-8 py-3 text-lg shadow-lg"
          onClick={handleAppStoreClick}
        >
          <Apple className="w-5 h-5 mr-2" />
          App Store
        </Button>
        <Button 
          className="bg-gray-800 text-white hover:bg-gray-700 px-8 py-3 text-lg shadow-lg"
          onClick={handleGooglePlayClick}
        >
          <Play className="w-5 h-5 mr-2" />
          Google Play
        </Button>
      </div>
    );
  }

  if (variant === "dual-cta") {
    return (
      <div className={`flex flex-col sm:flex-row gap-4 justify-center ${className}`}>
        <Button 
          className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-4 rounded-lg font-semibold shadow-lg transition-all duration-300 text-lg"
          onClick={handlePrimaryAction}
        >
          {primaryText}
        </Button>
        <Button 
          className="bg-black text-white hover:bg-gray-800 px-8 py-4 rounded-lg font-semibold shadow-lg transition-all duration-300 text-lg"
          onClick={handleSecondaryAction}
        >
          {secondaryText}
        </Button>
      </div>
    );
  }

  return (
    <Button 
      className={`gradient-orange text-white hover:opacity-90 px-8 py-3 text-lg shadow-lg ${className}`}
      onClick={handlePrimaryAction}
    >
      {primaryText}
    </Button>
  );
}

// Composant spécialisé pour les boutons d'abonnement
export function SubscriptionButton({ 
  planName, 
  className = "",
  children 
}: { 
  planName: string; 
  className?: string;
  children: React.ReactNode;
}) {
  const handleClick = () => {
    toast.success(`Plan ${planName} sélectionné !`, {
      description: "Redirection vers la création de compte..."
    });
  };

  return (
    <Button 
      className={className}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
}

// Composant pour les boutons App Store simples  
export function AppStoreButtons({ className = "" }: { className?: string }) {
  const handleiOSDownload = () => {
    toast.success("Redirection vers l'App Store iOS", {
      description: "Application Tiillo MarketJob disponible"
    });
  };

  const handleAndroidInfo = () => {
    toast.info("Version Android en développement", {
      description: "Disponible bientôt sur Google Play Store"
    });
  };

  return (
    <div className={`flex flex-col sm:flex-row gap-4 justify-center ${className}`}>
      <button 
        className="bg-white text-orange-600 hover:bg-gray-100 px-8 py-3 rounded-lg font-semibold shadow-lg transition-all duration-300"
        onClick={handleiOSDownload}
      >
        Télécharger sur iOS
      </button>
      <button 
        className="bg-black text-white hover:bg-gray-800 px-8 py-3 rounded-lg font-semibold shadow-lg transition-all duration-300"
        onClick={handleAndroidInfo}
      >
        Bientôt sur Android
      </button>
    </div>
  );
}
