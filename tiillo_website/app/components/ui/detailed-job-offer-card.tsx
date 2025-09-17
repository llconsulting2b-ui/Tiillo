
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MapPin, 
  Calendar, 
  Star, 
  Building, 
  Users, 
  Home, 
  Car, 
  Utensils, 
  Shirt, 
  GraduationCap,
  Camera,
  Clock,
  Euro,
  FileText,
  Eye,
  Heart
} from 'lucide-react';

interface DetailedJobOfferProps {
  offer: {
    id: string;
    title: string;
    position: string;
    description: string;
    requirements?: string;
    contractType: string;
    salary?: string;
    location: string;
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
  onApply?: (offerId: string) => void;
}

export default function DetailedJobOfferCard({ offer, onApply }: DetailedJobOfferProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const ServiceIcon = ({ service }: { service: string }) => {
    switch (service) {
      case 'transport': return <Car className="w-4 h-4" />;
      case 'meals': return <Utensils className="w-4 h-4" />;
      case 'uniform': return <Shirt className="w-4 h-4" />;
      case 'training': return <GraduationCap className="w-4 h-4" />;
      case 'accommodation': return <Home className="w-4 h-4" />;
      default: return null;
    }
  };

  const getServices = () => {
    const services = [];
    if (offer.establishment.hasTransport) services.push({ key: 'transport', label: 'Transport' });
    if (offer.establishment.hasMeals) services.push({ key: 'meals', label: 'Repas' });
    if (offer.establishment.hasUniform) services.push({ key: 'uniform', label: 'Uniforme' });
    if (offer.establishment.hasTraining) services.push({ key: 'training', label: 'Formation' });
    if (offer.establishment.hasAccommodation) services.push({ key: 'accommodation', label: 'Hébergement' });
    return services;
  };

  return (
    <>
      {/* Carte principale */}
      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="font-semibold text-lg">{offer.title}</h3>
                {offer.isUrgent && (
                  <Badge variant="destructive">Urgent</Badge>
                )}
                {offer.establishment.isVerified && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    ✓ Vérifié
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-2 mb-3">
                <Avatar className="w-8 h-8">
                  <AvatarFallback>
                    {offer.establishment.companyName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">{offer.establishment.companyName}</p>
                  <p className="text-sm text-gray-600">{offer.establishment.companyType}</p>
                </div>
              </div>
            </div>

            {offer.establishment.rating && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-sm font-medium">{offer.establishment.rating.toFixed(1)}</span>
                <span className="text-sm text-gray-500">({offer.establishment.totalReviews})</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm text-gray-600 mb-4">
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              {offer.location}
            </div>
            <div className="flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              {offer.contractType}
            </div>
            {offer.salary && (
              <div className="flex items-center">
                <Euro className="w-4 h-4 mr-2" />
                {offer.salary}
              </div>
            )}
            {offer.workSchedule && (
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                {offer.workSchedule}
              </div>
            )}
          </div>

          {/* Services proposés */}
          <div className="mb-4">
            <h4 className="font-medium text-sm text-gray-700 mb-2">Services inclus :</h4>
            <div className="flex flex-wrap gap-2">
              {getServices().map(service => (
                <Badge key={service.key} variant="outline" className="gap-1">
                  <ServiceIcon service={service.key} />
                  {service.label}
                </Badge>
              ))}
            </div>
          </div>

          {/* Photos */}
          {(offer.positionPhotos.length > 0 || offer.establishment.establishmentPhotos.length > 0) && (
            <div className="mb-4">
              <div className="flex gap-2 overflow-x-auto">
                {offer.establishment.establishmentPhotos.slice(0, 3).map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Établissement ${index + 1}`}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                  />
                ))}
                {offer.positionPhotos.slice(0, 2).map((photo, index) => (
                  <img
                    key={`position-${index}`}
                    src={photo}
                    alt={`Poste ${index + 1}`}
                    className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                  />
                ))}
                {(offer.positionPhotos.length + offer.establishment.establishmentPhotos.length) > 5 && (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-xs text-gray-500">
                      +{(offer.positionPhotos.length + offer.establishment.establishmentPhotos.length) - 5}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1">
                  <Eye className="w-4 h-4 mr-2" />
                  Voir détails
                </Button>
              </DialogTrigger>
            </Dialog>
            
            <Button 
              onClick={() => onApply?.(offer.id)}
              className="flex-1"
            >
              Postuler
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modale détaillée */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              {offer.title}
              {offer.isUrgent && <Badge variant="destructive">Urgent</Badge>}
            </DialogTitle>
            <DialogDescription>
              {offer.establishment.companyName} • {offer.location}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="offer" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="offer">L'offre</TabsTrigger>
              <TabsTrigger value="establishment">L'établissement</TabsTrigger>
              <TabsTrigger value="accommodation">Hébergement</TabsTrigger>
              <TabsTrigger value="environment">Environnement</TabsTrigger>
            </TabsList>

            {/* Onglet Offre */}
            <TabsContent value="offer" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Description du poste</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p>{offer.description}</p>
                  
                  {offer.requirements && (
                    <div>
                      <h4 className="font-medium mb-2">Prérequis :</h4>
                      <p className="text-sm text-gray-700">{offer.requirements}</p>
                    </div>
                  )}

                  {offer.workEnvironmentDescription && (
                    <div>
                      <h4 className="font-medium mb-2">Environnement de travail :</h4>
                      <p className="text-sm text-gray-700">{offer.workEnvironmentDescription}</p>
                    </div>
                  )}

                  {offer.physicalRequirements && (
                    <div>
                      <h4 className="font-medium mb-2">Exigences physiques :</h4>
                      <p className="text-sm text-gray-700">{offer.physicalRequirements}</p>
                    </div>
                  )}

                  {offer.dresscode && (
                    <div>
                      <h4 className="font-medium mb-2">Tenue de travail :</h4>
                      <p className="text-sm text-gray-700">{offer.dresscode}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Photos du poste */}
              {(offer.positionPhotos.length > 0 || offer.workToolsPhotos.length > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="w-5 h-5" />
                      Photos du poste
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {offer.positionPhotos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`Poste ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                      {offer.workToolsPhotos.map((photo, index) => (
                        <img
                          key={`tools-${index}`}
                          src={photo}
                          alt={`Outils ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Avantages du poste */}
              {offer.benefits.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Avantages de ce poste</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {offer.benefits.map((benefit, index) => (
                        <Badge key={index} variant="secondary">
                          {benefit}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Onglet Établissement */}
            <TabsContent value="establishment" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5" />
                    À propos de {offer.establishment.companyName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {offer.establishment.description && (
                    <p>{offer.establishment.description}</p>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Type :</span> {offer.establishment.companyType}
                    </div>
                    <div>
                      <span className="font-medium">Ville :</span> {offer.establishment.city}
                    </div>
                    {offer.establishment.teamSize && (
                      <div>
                        <span className="font-medium">Taille équipe :</span> {offer.establishment.teamSize} personnes
                      </div>
                    )}
                    {offer.establishment.rating && (
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Note :</span>
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span>{offer.establishment.rating.toFixed(1)}/5</span>
                        <span className="text-gray-500">({offer.establishment.totalReviews} avis)</span>
                      </div>
                    )}
                  </div>

                  {offer.establishment.workEnvironment && (
                    <div>
                      <h4 className="font-medium mb-2">Environnement de travail :</h4>
                      <p className="text-sm text-gray-700">{offer.establishment.workEnvironment}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Photos de l'établissement */}
              {offer.establishment.establishmentPhotos.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Photos de l'établissement</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {offer.establishment.establishmentPhotos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`Établissement ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Services et avantages */}
              <Card>
                <CardHeader>
                  <CardTitle>Services et avantages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium">Services inclus :</h4>
                      {getServices().map(service => (
                        <div key={service.key} className="flex items-center gap-2 text-sm">
                          <ServiceIcon service={service.key} />
                          {service.label}
                        </div>
                      ))}
                    </div>
                    
                    {offer.establishment.benefits.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Avantages :</h4>
                        <div className="flex flex-wrap gap-1">
                          {offer.establishment.benefits.map((benefit, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {benefit}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Hébergement */}
            <TabsContent value="accommodation" className="space-y-6">
              {offer.establishment.hasAccommodation ? (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Home className="w-5 h-5" />
                        Hébergement proposé
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {offer.includesAccommodation && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm text-green-800 font-medium">
                            ✓ Hébergement inclus avec ce poste
                          </p>
                          {offer.accommodationDescription && (
                            <p className="text-sm text-green-700 mt-1">{offer.accommodationDescription}</p>
                          )}
                        </div>
                      )}

                      {offer.establishment.accommodationDetails && (
                        <div>
                          <h4 className="font-medium mb-2">Description du logement :</h4>
                          <p className="text-sm text-gray-700 mb-4">{offer.establishment.accommodationDetails}</p>
                        </div>
                      )}

                      {offer.establishment.accommodationPhotos.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2">Photos du logement :</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {offer.establishment.accommodationPhotos.map((photo, index) => (
                              <img
                                key={index}
                                src={photo}
                                alt={`Logement ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg"
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card>
                  <CardContent className="text-center py-8">
                    <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="font-medium text-gray-900 mb-2">Pas d'hébergement proposé</h3>
                    <p className="text-gray-600">Cet établissement ne propose pas d'hébergement pour ses employés.</p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Onglet Environnement */}
            <TabsContent value="environment" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    Ville et environs
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {offer.establishment.cityInfo && (
                    <div>
                      <h4 className="font-medium mb-2">À propos de {offer.establishment.city} :</h4>
                      <p className="text-sm text-gray-700">{offer.establishment.cityInfo}</p>
                    </div>
                  )}

                  {offer.establishment.nearbyAttractions.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Attractions et loisirs :</h4>
                      <div className="flex flex-wrap gap-2">
                        {offer.establishment.nearbyAttractions.map((attraction, index) => (
                          <Badge key={index} variant="outline">
                            {attraction}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {offer.establishment.publicTransport && (
                    <div>
                      <h4 className="font-medium mb-2">Transports en commun :</h4>
                      <p className="text-sm text-gray-700">{offer.establishment.publicTransport}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex gap-3 pt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsDetailOpen(false)}
              className="flex-1"
            >
              Fermer
            </Button>
            <Button 
              onClick={() => {
                onApply?.(offer.id);
                setIsDetailOpen(false);
              }}
              className="flex-1"
            >
              Postuler à cette offre
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
