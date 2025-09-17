

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Star, 
  MapPin, 
  Users,
  Shield,
  ChevronLeft,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

interface TopMatch {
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
  offers: any[];
  totalOffers: number;
  highestScore: number;
  mostRecentDate: string;
  hasUrgentOffer: boolean;
}

interface TopMatchesFeedProps {
  matches: TopMatch[];
  onMatchClick?: (match: TopMatch) => void;
}

export default function TopMatchesFeed({ matches, onMatchClick }: TopMatchesFeedProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Prendre les 8 meilleurs matches
  const topMatches = matches.slice(0, 8);
  
  const scrollLeft = () => {
    setCurrentIndex(Math.max(0, currentIndex - 1));
  };
  
  const scrollRight = () => {
    setCurrentIndex(Math.min(topMatches.length - 4, currentIndex + 1));
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-100';
    if (score >= 60) return 'text-orange-600 bg-orange-100';
    return 'text-blue-600 bg-blue-100';
  };

  const getScoreText = (score: number) => {
    if (score >= 80) return 'Excellent match';
    if (score >= 60) return 'Bon match';
    return 'Match potentiel';
  };

  if (topMatches.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-orange-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            Vos meilleurs matches
          </h3>
          <Badge className="bg-orange-100 text-orange-800 text-xs">
            {topMatches.length} établissement{topMatches.length > 1 ? 's' : ''}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={scrollLeft}
            disabled={currentIndex === 0}
            className={`p-1 rounded-full transition-colors ${
              currentIndex === 0 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={scrollRight}
            disabled={currentIndex >= topMatches.length - 4}
            className={`p-1 rounded-full transition-colors ${
              currentIndex >= topMatches.length - 4
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:text-orange-600 hover:bg-orange-50'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Fil horizontal scrollable */}
      <div className="relative overflow-hidden">
        <div 
          className="flex transition-transform duration-300 ease-in-out gap-4"
          style={{ 
            transform: `translateX(-${currentIndex * (100 / 4)}%)`,
            width: `${(topMatches.length / 4) * 100}%`
          }}
        >
          {topMatches.map((match, index) => {
            const mainImage = match.establishment.establishmentPhotos[0] || 
              'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop';
            
            return (
              <div
                key={`${match.establishment.companyName}_${index}`}
                className="flex-shrink-0"
                style={{ width: `${100 / topMatches.length * 4}%` }}
              >
                <Card 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 border-2 border-transparent hover:border-orange-200"
                  onClick={() => onMatchClick?.(match)}
                >
                  <CardContent className="p-0">
                    {/* Image avec overlay de score */}
                    <div className="relative h-32 rounded-t-lg overflow-hidden">
                      <Image
                        src={mainImage}
                        alt={match.establishment.companyName}
                        fill
                        className="object-cover"
                      />
                      
                      {/* Score overlay */}
                      <div className="absolute top-2 right-2">
                        <Badge className={`${getScoreColor(match.highestScore)} text-xs font-bold`}>
                          {match.highestScore}% match
                        </Badge>
                      </div>
                      
                      {/* Badge urgent si applicable */}
                      {match.hasUrgentOffer && (
                        <div className="absolute top-2 left-2">
                          <Badge className="bg-red-100 text-red-800 text-xs animate-pulse">
                            URGENT
                          </Badge>
                        </div>
                      )}
                      
                      {/* Avatar de l'établissement */}
                      <div className="absolute -bottom-6 left-3">
                        <div className="relative w-12 h-12 rounded-full bg-white p-1 shadow-lg">
                          <Image
                            src={mainImage}
                            alt={match.establishment.companyName}
                            fill
                            className="object-cover rounded-full"
                          />
                          {match.establishment.isVerified && (
                            <div className="absolute -bottom-1 -right-1 bg-blue-500 rounded-full p-1">
                              <Shield className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Contenu */}
                    <div className="p-3 pt-8">
                      <h4 className="font-semibold text-gray-900 text-sm truncate mb-1">
                        {match.establishment.companyName}
                      </h4>
                      
                      <p className="text-xs text-gray-500 mb-2 capitalize">
                        {match.establishment.companyType}
                      </p>
                      
                      {/* Informations clés */}
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center space-x-1 text-xs text-gray-600">
                          <MapPin className="w-3 h-3" />
                          <span className="truncate">{match.establishment.city}</span>
                        </div>
                        
                        {match.establishment.rating && (
                          <div className="flex items-center space-x-1 text-xs text-gray-600">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span>{match.establishment.rating.toFixed(1)}</span>
                            <span>({match.establishment.totalReviews})</span>
                          </div>
                        )}
                        
                        {match.establishment.teamSize && (
                          <div className="flex items-center space-x-1 text-xs text-gray-600">
                            <Users className="w-3 h-3" />
                            <span>{match.establishment.teamSize} pers.</span>
                          </div>
                        )}
                      </div>

                      {/* Nombre d'offres */}
                      <div className="bg-gray-50 rounded-lg p-2 text-center">
                        <p className="text-sm font-medium text-gray-900">
                          {match.totalOffers} offre{match.totalOffers > 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-gray-600">
                          {getScoreText(match.highestScore)}
                        </p>
                      </div>

                      {/* Avantages principaux (icônes) */}
                      <div className="flex justify-center space-x-2 mt-2">
                        {match.establishment.hasAccommodation && (
                          <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                            <span className="text-xs">🏠</span>
                          </div>
                        )}
                        {match.establishment.hasTransport && (
                          <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-xs">🚗</span>
                          </div>
                        )}
                        {match.establishment.hasMeals && (
                          <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center">
                            <span className="text-xs">🍽️</span>
                          </div>
                        )}
                        {match.establishment.hasTraining && (
                          <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center">
                            <span className="text-xs">📚</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </div>

      {/* Indicateurs de progression */}
      {topMatches.length > 4 && (
        <div className="flex justify-center space-x-1 mt-4">
          {Array.from({ length: Math.ceil(topMatches.length / 4) }, (_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-2 h-2 rounded-full transition-colors ${
                Math.floor(currentIndex / 4) === i 
                  ? 'bg-orange-600' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
