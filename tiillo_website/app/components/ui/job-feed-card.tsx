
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
  ChevronUp
} from 'lucide-react';
import { toast } from 'sonner';

interface JobFeedCardProps {
  offer: {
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
  };
  onApply: (jobId: string) => void;
  onLike?: (jobId: string) => void;
  onShare?: (jobId: string) => void;
  isLiked?: boolean;
}

export default function JobFeedCard({ 
  offer, 
  onApply, 
  onLike, 
  onShare, 
  isLiked = false 
}: JobFeedCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Toutes les photos disponibles (établissement + poste + outils + logement)
  const allPhotos = [
    ...offer.establishment.establishmentPhotos,
    ...offer.positionPhotos,
    ...offer.workToolsPhotos,
    ...(offer.includesAccommodation ? offer.establishment.accommodationPhotos : [])
  ];

  const handleApply = () => {
    onApply(offer.id);
    toast.success('Candidature envoyée !');
  };

  const handleLike = () => {
    onLike?.(offer.id);
  };

  const handleShare = () => {
    onShare?.(offer.id);
    navigator.clipboard.writeText(`${window.location.origin}/offres/${offer.id}`);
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
              src={offer.establishment.establishmentPhotos[0]} 
              alt={offer.establishment.companyName}
            />
            <AvatarFallback className="bg-orange-100 text-orange-600">
              {offer.establishment.companyName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-lg">{offer.establishment.companyName}</h3>
              {offer.establishment.isVerified && (
                <Badge className="bg-blue-100 text-blue-800 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  Vérifié
                </Badge>
              )}
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {offer.establishment.city}
              </span>
              
              {offer.establishment.rating && (
                <span className="flex items-center">
                  <Star className="w-4 h-4 mr-1 text-yellow-500 fill-current" />
                  {offer.establishment.rating.toFixed(1)} ({offer.establishment.totalReviews})
                </span>
              )}
              
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                {timeAgo(offer.createdAt)}
              </span>
            </div>
          </div>
        </div>

        {offer.isUrgent && (
          <Badge className="bg-red-100 text-red-800 animate-pulse">
            URGENT
          </Badge>
        )}
      </div>

      {/* Titre du poste */}
      <div className="px-4 pb-3">
        <h2 className="text-xl font-bold text-gray-900 mb-1">{offer.title}</h2>
        <p className="text-gray-600">{offer.position} • {offer.contractType}</p>
      </div>

      {/* Image principale */}
      <div className="relative h-80 bg-gray-200">
        <Image
          src={mainImage}
          alt={`${offer.establishment.companyName} - ${offer.title}`}
          fill
          className="object-cover"
          onError={() => {
            // Fallback si l'image ne charge pas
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
            {formatSalary(offer.salary)}
          </span>
          
          <span className="flex items-center">
            <MapPin className="w-4 h-4 mr-1 text-blue-600" />
            {offer.location}
          </span>
          
          {offer.establishment.teamSize && (
            <span className="flex items-center">
              <Users className="w-4 h-4 mr-1 text-purple-600" />
              {offer.establishment.teamSize} personnes
            </span>
          )}
          
          {offer.startDate && (
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1 text-orange-600" />
              Dès le {new Date(offer.startDate).toLocaleDateString('fr-FR')}
            </span>
          )}
        </div>

        {/* Avantages principaux */}
        <div className="flex flex-wrap gap-2 mb-4">
          {offer.includesAccommodation && (
            <Badge variant="outline" className="text-blue-600 border-blue-600">
              <Home className="w-3 h-3 mr-1" />
              Logé
            </Badge>
          )}
          
          {offer.establishment.hasTransport && (
            <Badge variant="outline" className="text-green-600 border-green-600">
              <Car className="w-3 h-3 mr-1" />
              Transport
            </Badge>
          )}
          
          {offer.establishment.hasMeals && (
            <Badge variant="outline" className="text-purple-600 border-purple-600">
              <Utensils className="w-3 h-3 mr-1" />
              Repas
            </Badge>
          )}
          
          {offer.establishment.hasTraining && (
            <Badge variant="outline" className="text-indigo-600 border-indigo-600">
              <BookOpen className="w-3 h-3 mr-1" />
              Formation
            </Badge>
          )}
        </div>

        {/* Description */}
        <div className="mb-4">
          <p className="text-gray-700 line-clamp-3">
            {offer.description}
          </p>
          
          {offer.description.length > 150 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium mt-1 flex items-center"
            >
              {isExpanded ? 'Voir moins' : 'Voir plus'}
              {isExpanded ? 
                <ChevronUp className="w-4 h-4 ml-1" /> : 
                <ChevronDown className="w-4 h-4 ml-1" />
              }
            </button>
          )}
        </div>

        {/* Détails étendus */}
        {isExpanded && (
          <div className="border-t pt-4 mb-4 space-y-3">
            {offer.requirements && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Exigences :</h4>
                <p className="text-gray-700 text-sm">{offer.requirements}</p>
              </div>
            )}
            
            {offer.workSchedule && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Horaires :</h4>
                <p className="text-gray-700 text-sm">{offer.workSchedule}</p>
              </div>
            )}
            
            {offer.benefits.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Avantages :</h4>
                <div className="flex flex-wrap gap-1">
                  {offer.benefits.map((benefit, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {benefit}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {offer.languages.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Langues requises :</h4>
                <div className="flex flex-wrap gap-1">
                  {offer.languages.map((language, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {language}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              className={`flex items-center space-x-1 text-sm transition-colors ${
                isLiked 
                  ? 'text-red-600 hover:text-red-700' 
                  : 'text-gray-600 hover:text-red-600'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span>{isLiked ? 'Aimé' : 'J\'aime'}</span>
            </button>
            
            <button
              onClick={() => {/* Ouvrir modal commentaires */}}
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Poser une question</span>
            </button>
            
            <button
              onClick={handleShare}
              className="flex items-center space-x-1 text-sm text-gray-600 hover:text-green-600 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span>Partager</span>
            </button>
          </div>
          
          <Button 
            onClick={handleApply}
            className="bg-orange-600 hover:bg-orange-700 text-white px-6"
          >
            <Briefcase className="w-4 h-4 mr-2" />
            Postuler
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
