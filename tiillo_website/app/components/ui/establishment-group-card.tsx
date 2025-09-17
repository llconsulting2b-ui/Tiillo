

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  MapPin, 
  Star, 
  Clock, 
  Euro,
  Users,
  Heart,
  Share2,
  MessageCircle,
  Calendar,
  Briefcase,
  Home,
  Car,
  Utensils,
  Shield,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Building,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';

interface EstablishmentOffer {
  id: string;
  title: string;
  position: string;
  location: string;
  contractType: string;
  salary?: string;
  description: string;
  requirements?: string;
  startDate?: string;
  isUrgent: boolean;
  createdAt: string;
  positionPhotos: string[];
  workToolsPhotos: string[];
  workEnvironmentDescription?: string;
  benefits: string[];
  workSchedule?: string;
  dresscode?: string;
  physicalRequirements?: string;
  languages: string[];
  includesAccommodation: boolean;
  accommodationDescription?: string;
  matchScore: number;
  establishment: {
    companyName: string;
    companyType: string;
    city: string;
    description?: string;
    rating?: number;
    totalReviews?: number;
    isVerified?: boolean;
    establishmentPhotos: string[];
    hasAccommodation: boolean;
    accommodationDetails?: string;
    accommodationPhotos: string[];
    hasTransport: boolean;
    hasMeals: boolean;
    hasUniform: boolean;
    hasTraining: boolean;
    benefits: string[];
    workEnvironment?: string;
    teamSize?: number;
    cityInfo?: string;
    nearbyAttractions: string[];
    publicTransport?: string;
  };
}

interface EstablishmentGroupCardProps {
  establishmentGroup: {
    establishment: {
      companyName: string;
      companyType: string;
      city: string;
      description?: string;
      rating?: number;
      totalReviews?: number;
      isVerified?: boolean;
      establishmentPhotos: string[];
      hasAccommodation: boolean;
      accommodationDetails?: string;
      accommodationPhotos: string[];
      hasTransport: boolean;
      hasMeals: boolean;
      hasUniform: boolean;
      hasTraining: boolean;
      benefits: string[];
      workEnvironment?: string;
      teamSize?: number;
      cityInfo?: string;
      nearbyAttractions: string[];
      publicTransport?: string;
    };
    offers: EstablishmentOffer[];
    totalOffers: number;
    highestScore: number;
    mostRecentDate: string;
    hasUrgentOffer: boolean;
  };
  onApply: (jobId: string) => void;
  onLike?: (jobId: string) => void;
  onShare?: (jobId: string) => void;
  likedJobs?: Set<string>;
}

export default function EstablishmentGroupCard({ 
  establishmentGroup, 
  onApply, 
  onLike, 
  onShare, 
  likedJobs = new Set()
}: EstablishmentGroupCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<EstablishmentOffer | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // L'offre principale (la mieux classée)
  const mainOffer = establishmentGroup.offers[0];
  
  // Les autres offres
  const otherOffers = establishmentGroup.offers.slice(1);

  // Toutes les photos disponibles pour l'établissement principal
  const allPhotos = [
    ...establishmentGroup.establishment.establishmentPhotos,
    ...mainOffer.positionPhotos,
    ...mainOffer.workToolsPhotos,
    ...(establishmentGroup.establishment.hasAccommodation ? establishmentGroup.establishment.accommodationPhotos : [])
  ];

  const handleApply = (jobId: string) => {
    onApply(jobId);
    toast.success('Candidature envoyée !');
  };

  const handleLike = (jobId: string) => {
    onLike?.(jobId);
  };

  const handleShare = (jobId: string) => {
    onShare?.(jobId);
    navigator.clipboard.writeText(`${window.location.origin}/offres/${jobId}`);
    toast.success('Lien copié dans le presse-papiers !');
  };

  const formatSalary = (salary: string | undefined) => {
    if (!salary) return 'À négocier';
    return salary.includes('€') ? salary : `${salary}€`;
  };

  const timeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'À l\'instant';
    if (diffInHours < 24) return `Il y a ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Il y a ${diffInDays}j`;
    return past.toLocaleDateString('fr-FR');
  };

  const getRandomDefaultImage = () => {
    const defaultImages = [
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&h=600&fit=crop', // Restaurant
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&h=600&fit=crop', // Hotel
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop', // Restaurant interior
      'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop', // Hotel lobby
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop'  // Restaurant service
    ];
    return defaultImages[Math.floor(Math.random() * defaultImages.length)];
  };

  const mainImage = allPhotos.length > 0 ? allPhotos[currentImageIndex] : getRandomDefaultImage();

  return (
    <Card className="w-full max-w-2xl mx-auto mb-6 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300">
      {/* Header - Informations établissement */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Avatar className="w-12 h-12">
            <AvatarImage 
              src={establishmentGroup.establishment.establishmentPhotos[0]} 
              alt={establishmentGroup.establishment.companyName}
            />
            <AvatarFallback className="bg-orange-100 text-orange-600">
              {establishmentGroup.establishment.companyName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-lg">{establishmentGroup.establishment.companyName}</h3>
              {establishmentGroup.establishment.isVerified && (
                <Badge className="bg-blue-100 text-blue-800 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  Vérifié
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {establishmentGroup.establishment.city}
              </span>
              
              {establishmentGroup.establishment.rating && (
                <span className="flex items-center">
                  <Star className="w-4 h-4 mr-1 text-yellow-500 fill-current" />
                  {establishmentGroup.establishment.rating.toFixed(1)} ({establishmentGroup.establishment.totalReviews})
                </span>
              )}
              
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {timeAgo(establishmentGroup.mostRecentDate)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {establishmentGroup.hasUrgentOffer && (
            <Badge className="bg-red-100 text-red-800 animate-pulse">
              URGENT
            </Badge>
          )}
          
          <Badge className="bg-blue-100 text-blue-800">
            <Building className="w-3 h-3 mr-1" />
            {establishmentGroup.totalOffers} offre{establishmentGroup.totalOffers > 1 ? 's' : ''}
          </Badge>
        </div>
      </div>

      {/* Titre du poste principal + récapitulatif */}
      <div className="px-4 pb-3">
        <h2 className="text-xl font-bold text-gray-900 mb-1">{mainOffer.title}</h2>
        <p className="text-gray-600 mb-2">{mainOffer.position} • {mainOffer.contractType}</p>
        
        {establishmentGroup.totalOffers > 1 && (
          <div className="text-sm text-gray-600">
            <span className="font-medium">Autres postes disponibles :</span>
            <span className="ml-2">
              {otherOffers.map((offer, index) => (
                <span key={offer.id}>
                  {offer.position}
                  {index < otherOffers.length - 1 ? ', ' : ''}
                </span>
              ))}
            </span>
          </div>
        )}
      </div>

      {/* Image principale */}
      <div className="relative h-80 bg-gray-200">
        <Image
          src={mainImage}
          alt={`${establishmentGroup.establishment.companyName} - ${mainOffer.title}`}
          fill
          className="object-cover"
          onError={() => {
            setCurrentImageIndex((currentImageIndex + 1) % Math.max(allPhotos.length, 1));
          }}
        />
        
        {/* Indicateur de photos multiples */}
        {allPhotos.length > 1 && (
          <div className="absolute top-4 right-4 bg-black/70 text-white px-2 py-1 rounded-full text-xs">
            {currentImageIndex + 1}/{allPhotos.length}
          </div>
        )}
        
        {/* Navigation des photos */}
        {allPhotos.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImageIndex((currentImageIndex - 1 + allPhotos.length) % allPhotos.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              ←
            </button>
            <button
              onClick={() => setCurrentImageIndex((currentImageIndex + 1) % allPhotos.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              →
            </button>
          </>
        )}
      </div>

      {/* Informations principales */}
      <CardContent className="p-4">
        {/* Infos clés */}
        <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
          <span className="flex items-center font-medium">
            <Euro className="w-4 h-4 mr-1 text-green-600" />
            {formatSalary(mainOffer.salary)}
          </span>
          
          <span className="flex items-center">
            <MapPin className="w-4 h-4 mr-1 text-blue-600" />
            {mainOffer.location}
          </span>
          
          {establishmentGroup.establishment.teamSize && (
            <span className="flex items-center">
              <Users className="w-4 h-4 mr-1 text-purple-600" />
              {establishmentGroup.establishment.teamSize} personnes
            </span>
          )}
          
          {mainOffer.startDate && (
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-orange-600" />
              Dès le {new Date(mainOffer.startDate).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>

        {/* Avantages principaux */}
        <div className="flex flex-wrap gap-2 mb-4">
          {establishmentGroup.establishment.hasAccommodation && (
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <Home className="w-3 h-3 mr-1" />
              Logé
            </Badge>
          )}
          
          {establishmentGroup.establishment.hasTransport && (
            <Badge variant="outline" className="text-green-600 border-green-600">
              <Car className="w-3 h-3 mr-1" />
              Transport
            </Badge>
          )}
          
          {establishmentGroup.establishment.hasMeals && (
            <Badge variant="outline" className="text-purple-600 border-purple-600">
              <Utensils className="w-3 h-3 mr-1" />
              Repas
            </Badge>
          )}
          
          {establishmentGroup.establishment.hasTraining && (
            <Badge variant="outline" className="text-indigo-600 border-indigo-600">
              <BookOpen className="w-3 h-3 mr-1" />
              Formation
            </Badge>
          )}
        </div>

        {/* Description de l'offre principale */}
        <div className="mb-4">
          <p className="text-gray-700 line-clamp-3">
            {mainOffer.description}
          </p>
          
          {(mainOffer.description.length > 150 || establishmentGroup.totalOffers > 1) && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-1 flex items-center"
            >
              {isExpanded ? 'Voir moins' : `Voir ${establishmentGroup.totalOffers > 1 ? 'toutes les offres' : 'plus'}`}
              {isExpanded ? 
                <ChevronUp className="w-4 h-4 ml-1" /> : 
                <ChevronDown className="w-4 h-4 ml-1" />
              }
            </button>
          )}
        </div>

        {/* Détails étendus */}
        {isExpanded && (
          <div className="border-t pt-4 mb-4 space-y-4">
            {/* Description de l'établissement */}
            {establishmentGroup.establishment.description && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">À propos de l'établissement :</h4>
                <p className="text-gray-700 text-sm">{establishmentGroup.establishment.description}</p>
              </div>
            )}

            {/* Toutes les offres disponibles */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                {establishmentGroup.totalOffers === 1 ? 'Détails de l\'offre' : `Toutes les offres (${establishmentGroup.totalOffers})`}
              </h4>
              
              <div className="space-y-4">
                {establishmentGroup.offers.map((offer, index) => (
                  <div key={offer.id} className={`border rounded-lg p-4 ${index === 0 ? 'border-blue-200 bg-blue-50' : 'border-gray-200'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h5 className="font-semibold text-gray-900">{offer.title}</h5>
                        <p className="text-sm text-gray-600">{offer.position} • {offer.contractType}</p>
                        {offer.salary && (
                          <p className="text-sm text-green-600 font-medium">{formatSalary(offer.salary)}</p>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {offer.isUrgent && (
                          <Badge className="bg-red-100 text-red-800 text-xs">URGENT</Badge>
                        )}
                        {index === 0 && (
                          <Badge className="bg-blue-100 text-blue-800 text-xs">Principal</Badge>
                        )}
                      </div>
                    </div>
                    
                    {offer.requirements && (
                      <p className="text-sm text-gray-700 mb-3">{offer.requirements}</p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4">
                        <button
                          onClick={() => handleLike(offer.id)}
                          className={`flex items-center space-x-1 text-sm transition-colors ${
                            likedJobs.has(offer.id)
                              ? 'text-red-600 hover:text-red-700' 
                              : 'text-gray-600 hover:text-red-600'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${likedJobs.has(offer.id) ? 'fill-current' : ''}`} />
                        </button>
                        
                        <button
                          onClick={() => handleShare(offer.id)}
                          className="text-gray-600 hover:text-green-600 transition-colors"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <Button 
                        onClick={() => handleApply(offer.id)}
                        size="sm"
                        className="bg-orange-600 hover:bg-orange-700 text-white"
                      >
                        <Briefcase className="w-4 h-4 mr-1" />
                        Postuler
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Actions principales */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => handleLike(mainOffer.id)}
              className={`flex items-center space-x-1 text-sm transition-colors ${
                likedJobs.has(mainOffer.id)
                  ? 'text-red-600 hover:text-red-700' 
                  : 'text-gray-600 hover:text-red-600'
              }`}
            >
              <Heart className={`w-5 h-5 ${likedJobs.has(mainOffer.id) ? 'fill-current' : ''}`} />
              <span>{likedJobs.has(mainOffer.id) ? 'Aimé' : 'J\'aime'}</span>
            </button>
            
            <button
              onClick={() => {/* Ouvrir modal commentaires */}}
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Questions</span>
            </button>
            
            <button
              onClick={() => handleShare(mainOffer.id)}
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-green-600 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span>Partager</span>
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            {establishmentGroup.totalOffers > 1 && (
              <Button 
                variant="outline"
                onClick={() => setIsExpanded(true)}
                className="text-blue-600 border-blue-600 hover:bg-blue-50"
              >
                <Plus className="w-4 h-4 mr-1" />
                Voir les {establishmentGroup.totalOffers - 1} autres
              </Button>
            )}
            
            <Button 
              onClick={() => handleApply(mainOffer.id)}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6"
            >
              <Briefcase className="w-4 h-4 mr-2" />
              Postuler
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
