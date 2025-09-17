
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { 
  Upload, 
  Home, 
  Car, 
  Utensils, 
  Shirt, 
  GraduationCap,
  MapPin,
  Users,
  Plus,
  X,
  Image as ImageIcon
} from 'lucide-react';

interface EstablishmentDetailedFormProps {
  userId: string;
  existingData?: any;
  onUpdate?: () => void;
}

export default function EstablishmentDetailedForm({ userId, existingData, onUpdate }: EstablishmentDetailedFormProps) {
  const [formData, setFormData] = useState({
    establishmentPhotos: existingData?.establishmentPhotos || [],
    hasAccommodation: existingData?.hasAccommodation || false,
    accommodationDetails: existingData?.accommodationDetails || '',
    accommodationPhotos: existingData?.accommodationPhotos || [],
    hasTransport: existingData?.hasTransport || false,
    hasMeals: existingData?.hasMeals || false,
    hasUniform: existingData?.hasUniform || false,
    hasTraining: existingData?.hasTraining || false,
    benefits: existingData?.benefits || [],
    workEnvironment: existingData?.workEnvironment || '',
    teamSize: existingData?.teamSize || '',
    cityInfo: existingData?.cityInfo || '',
    nearbyAttractions: existingData?.nearbyAttractions || [],
    publicTransport: existingData?.publicTransport || ''
  });

  const [newBenefit, setNewBenefit] = useState('');
  const [newAttraction, setNewAttraction] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddBenefit = () => {
    if (newBenefit.trim() && !formData.benefits.includes(newBenefit.trim())) {
      setFormData(prev => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()]
      }));
      setNewBenefit('');
    }
  };

  const handleRemoveBenefit = (benefit: string) => {
    setFormData(prev => ({
      ...prev,
      benefits: prev.benefits.filter((b: string) => b !== benefit)
    }));
  };

  const handleAddAttraction = () => {
    if (newAttraction.trim() && !formData.nearbyAttractions.includes(newAttraction.trim())) {
      setFormData(prev => ({
        ...prev,
        nearbyAttractions: [...prev.nearbyAttractions, newAttraction.trim()]
      }));
      setNewAttraction('');
    }
  };

  const handleRemoveAttraction = (attraction: string) => {
    setFormData(prev => ({
      ...prev,
      nearbyAttractions: prev.nearbyAttractions.filter((a: string) => a !== attraction)
    }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'establishment' | 'accommodation') => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const formDataUpload = new FormData();
    files.forEach((file) => {
      formDataUpload.append('files', file);
    });
    formDataUpload.append('type', type);

    try {
      const response = await fetch('/api/upload/establishment-photos', {
        method: 'POST',
        body: formDataUpload
      });

      if (response.ok) {
        const data = await response.json();
        setFormData(prev => ({
          ...prev,
          [type === 'establishment' ? 'establishmentPhotos' : 'accommodationPhotos']: [
            ...prev[type === 'establishment' ? 'establishmentPhotos' : 'accommodationPhotos'],
            ...data.urls
          ]
        }));
        toast.success('Photos uploadées avec succès !');
      } else {
        toast.error('Erreur lors de l\'upload des photos');
      }
    } catch (error) {
      toast.error('Erreur lors de l\'upload des photos');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Validation
    if (formData.hasAccommodation && formData.accommodationPhotos.length === 0) {
      toast.error('Des photos du logement sont obligatoires si vous proposez un hébergement');
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/etablissement/profil/update-detailed', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ...formData,
          teamSize: formData.teamSize ? parseInt(formData.teamSize) : null
        })
      });

      if (response.ok) {
        toast.success('Informations détaillées mises à jour avec succès !');
        onUpdate?.();
      } else {
        const error = await response.json();
        toast.error(error.error || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      toast.error('Erreur lors de la mise à jour des informations');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Photos de l'établissement */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            Photos de l'établissement
          </CardTitle>
          <CardDescription>
            Ajoutez des photos de votre établissement pour donner envie aux candidats
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="establishment-photos">Ajouter des photos</Label>
            <Input
              id="establishment-photos"
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => handlePhotoUpload(e, 'establishment')}
              className="mt-1"
            />
          </div>
          
          {formData.establishmentPhotos.length > 0 && (
            <div>
              <Label>Photos actuelles :</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                {formData.establishmentPhotos.map((photo: string, index: number) => (
                  <div key={index} className="relative">
                    <img
                      src={photo}
                      alt={`Établissement ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      className="absolute top-1 right-1 w-6 h-6 p-0"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        establishmentPhotos: prev.establishmentPhotos.filter((_: string, i: number) => i !== index)
                      }))}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Services proposés */}
      <Card>
        <CardHeader>
          <CardTitle>Services proposés</CardTitle>
          <CardDescription>
            Indiquez les services que vous proposez à vos employés
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasAccommodation"
                checked={formData.hasAccommodation}
                onChange={(e) => setFormData(prev => ({ ...prev, hasAccommodation: e.target.checked }))}
              />
              <Label htmlFor="hasAccommodation" className="flex items-center gap-2">
                <Home className="w-4 h-4" />
                Hébergement fourni
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasTransport"
                checked={formData.hasTransport}
                onChange={(e) => setFormData(prev => ({ ...prev, hasTransport: e.target.checked }))}
              />
              <Label htmlFor="hasTransport" className="flex items-center gap-2">
                <Car className="w-4 h-4" />
                Transport fourni
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasMeals"
                checked={formData.hasMeals}
                onChange={(e) => setFormData(prev => ({ ...prev, hasMeals: e.target.checked }))}
              />
              <Label htmlFor="hasMeals" className="flex items-center gap-2">
                <Utensils className="w-4 h-4" />
                Repas fournis
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasUniform"
                checked={formData.hasUniform}
                onChange={(e) => setFormData(prev => ({ ...prev, hasUniform: e.target.checked }))}
              />
              <Label htmlFor="hasUniform" className="flex items-center gap-2">
                <Shirt className="w-4 h-4" />
                Uniforme fourni
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="hasTraining"
                checked={formData.hasTraining}
                onChange={(e) => setFormData(prev => ({ ...prev, hasTraining: e.target.checked }))}
              />
              <Label htmlFor="hasTraining" className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4" />
                Formation proposée
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hébergement - Affiché seulement si coché */}
      {formData.hasAccommodation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5" />
              Détails de l'hébergement
            </CardTitle>
            <CardDescription>
              Décrivez le logement que vous proposez (PHOTOS OBLIGATOIRES)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="accommodationDetails">Description du logement</Label>
              <Textarea
                id="accommodationDetails"
                value={formData.accommodationDetails}
                onChange={(e) => setFormData(prev => ({ ...prev, accommodationDetails: e.target.value }))}
                placeholder="Décrivez le type de logement, les équipements, le nombre de places..."
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="accommodation-photos">Photos du logement *</Label>
              <Input
                id="accommodation-photos"
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => handlePhotoUpload(e, 'accommodation')}
                className="mt-1"
              />
            </div>

            {formData.accommodationPhotos.length > 0 && (
              <div>
                <Label>Photos du logement :</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                  {formData.accommodationPhotos.map((photo: string, index: number) => (
                    <div key={index} className="relative">
                      <img
                        src={photo}
                        alt={`Logement ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        className="absolute top-1 right-1 w-6 h-6 p-0"
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          accommodationPhotos: prev.accommodationPhotos.filter((_: string, i: number) => i !== index)
                        }))}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Avantages additionnels */}
      <Card>
        <CardHeader>
          <CardTitle>Avantages additionnels</CardTitle>
          <CardDescription>
            Listez les avantages que vous proposez (tickets restaurant, mutuelle, etc.)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Ex: Tickets restaurant, Mutuelle, 13ème mois..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddBenefit())}
            />
            <Button type="button" onClick={handleAddBenefit}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {formData.benefits.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {formData.benefits.map((benefit: string, index: number) => (
                <Badge key={index} variant="secondary" className="gap-1">
                  {benefit}
                  <X 
                    className="w-3 h-3 cursor-pointer" 
                    onClick={() => handleRemoveBenefit(benefit)}
                  />
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Informations sur l'équipe et l'environnement */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Équipe et environnement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="teamSize">Taille de l'équipe</Label>
            <Input
              id="teamSize"
              type="number"
              value={formData.teamSize}
              onChange={(e) => setFormData(prev => ({ ...prev, teamSize: e.target.value }))}
              placeholder="Nombre de personnes dans l'équipe"
            />
          </div>

          <div>
            <Label htmlFor="workEnvironment">Description de l'environnement de travail</Label>
            <Textarea
              id="workEnvironment"
              value={formData.workEnvironment}
              onChange={(e) => setFormData(prev => ({ ...prev, workEnvironment: e.target.value }))}
              placeholder="Ambiance, style de management, valeurs de l'établissement..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Informations ville et loisirs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Ville et environs
          </CardTitle>
          <CardDescription>
            Informations sur la ville et les loisirs à proximité
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="cityInfo">Informations sur la ville</Label>
            <Textarea
              id="cityInfo"
              value={formData.cityInfo}
              onChange={(e) => setFormData(prev => ({ ...prev, cityInfo: e.target.value }))}
              placeholder="Décrivez la ville, ses atouts, sa vie culturelle..."
              rows={3}
            />
          </div>

          <div>
            <Label>Attractions et loisirs à proximité</Label>
            <div className="flex gap-2 mt-1">
              <Input
                value={newAttraction}
                onChange={(e) => setNewAttraction(e.target.value)}
                placeholder="Ex: Plage, Parc national, Centre commercial..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddAttraction())}
              />
              <Button type="button" onClick={handleAddAttraction}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {formData.nearbyAttractions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.nearbyAttractions.map((attraction: string, index: number) => (
                  <Badge key={index} variant="outline" className="gap-1">
                    {attraction}
                    <X 
                      className="w-3 h-3 cursor-pointer" 
                      onClick={() => handleRemoveAttraction(attraction)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="publicTransport">Transports en commun</Label>
            <Textarea
              id="publicTransport"
              value={formData.publicTransport}
              onChange={(e) => setFormData(prev => ({ ...prev, publicTransport: e.target.value }))}
              placeholder="Informations sur les transports disponibles..."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? 'Mise à jour...' : 'Enregistrer les informations détaillées'}
      </Button>
    </form>
  );
}
