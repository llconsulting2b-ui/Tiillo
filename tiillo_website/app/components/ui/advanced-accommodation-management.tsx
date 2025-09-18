
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
// Tabs personnalisés avec style custom
import { Separator } from '@/components/ui/separator';
import MediaLibrary from '@/components/ui/media-library';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { 
  Bed, 
  Plus, 
  Edit, 
  Trash2, 
  MapPin,
  Users,
  Home,
  Image,
  Upload,
  Camera,
  Wifi,
  Car,
  Utensils,
  Bath,
  Thermometer,
  Wind,
  Settings,
  Coffee,
  Tv,
  Shield,
  Crown,
  Trees,
  Waves,
  Move,
  X
} from 'lucide-react';

// Types
interface AccommodationRoom {
  id?: string;
  name: string;
  roomNumber: number;
  photos: string[];
  description?: string;
  // Équipements de couchage
  singleBed: number;
  doubleBed: number;
  queenBed: number;
  kingBed: number;
  twinBeds: number;
  bunkBed: number;
  sofaBed: number;
  babyBed: number;
  extraMattress: number;
  // Confort général
  airConditioning: boolean;
  fan: boolean;
  floorHeating: boolean;
  radiator: boolean;
  extraBedding: boolean;
  blackoutCurtains: boolean;
  safe: boolean;
  desk: boolean;
  armchair: boolean;
  coffeeTable: boolean;
  bedsideLamp: boolean;
  closet: boolean;
  hangingRail: boolean;
  mirror: boolean;
  alarmClock: boolean;
  // Salle de bain
  privateBathroom: boolean;
  shower: boolean;
  bathtub: boolean;
  jacuzziBathtub: boolean;
  washbasin: boolean;
  toilet: boolean;
  hairDryer: boolean;
  magnifyingMirror: boolean;
  towels: boolean;
  bathrobes: boolean;
  toiletries: boolean;
  // Multimédia & technologie
  television: boolean;
  smartTV: boolean;
  landlinePhone: boolean;
  wifi: boolean;
  bluetoothSpeaker: boolean;
  usbOutlets: boolean;
  wirelessCharger: boolean;
  // Équipements de restauration
  miniBar: boolean;
  refrigerator: boolean;
  kettle: boolean;
  coffeemaker: boolean;
  teaCoffeeProvided: boolean;
  basicDishware: boolean;
  microwave: boolean;
  // Sécurité
  smokeDetector: boolean;
  carbonMonoxideDetector: boolean;
  fireExtinguisher: boolean;
  electronicLock: boolean;
  doorPeephole: boolean;
  securityChain: boolean;
  // Options premium/luxe
  privateBalcony: boolean;
  seaView: boolean;
  mountainView: boolean;
  gardenView: boolean;
  privatePool: boolean;
  privateSauna: boolean;
  fireplace: boolean;
  library: boolean;
  artworks: boolean;
  butlerService: boolean;
}

interface AccommodationCommonArea {
  id?: string;
  name: string;
  photos: string[];
  description?: string;
  livingRoom: boolean;
  diningRoom: boolean;
  kitchen: boolean;
  fullKitchen: boolean;
  refrigerator: boolean;
  microwave: boolean;
  oven: boolean;
  dishwasher: boolean;
  cookingUtensils: boolean;
  television: boolean;
  wifi: boolean;
  airConditioning: boolean;
  heating: boolean;
  fireplace: boolean;
  soundSystem: boolean;
  gameConsole: boolean;
  books: boolean;
  boardGames: boolean;
  washingMachine: boolean;
  dryer: boolean;
  ironingBoard: boolean;
  cleaningSupplies: boolean;
}

interface AccommodationOtherSpace {
  id?: string;
  name: string;
  spaceType: string;
  photos: string[];
  description?: string;
  equipment: Record<string, any>;
}

interface AccommodationUnit {
  id: string;
  name: string;
  type: string;
  capacity: number;
  photos: string[];
  description?: string;
  surface?: number;
  address?: string;
  monthlyRent?: number;
  numberOfRooms?: number;
  hasCommonArea: boolean;
  isAvailable: boolean;
  rooms?: AccommodationRoom[];
  commonArea?: AccommodationCommonArea;
  otherSpaces?: AccommodationOtherSpace[];
}

interface AdvancedAccommodationManagementProps {
  recruiterId: string;
}

export default function AdvancedAccommodationManagement({ recruiterId }: AdvancedAccommodationManagementProps) {
  const [accommodations, setAccommodations] = useState<AccommodationUnit[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [selectedAccommodation, setSelectedAccommodation] = useState<AccommodationUnit | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [mediaTarget, setMediaTarget] = useState<{ scope: 'general' | 'room'; index?: number }>({ scope: 'general' });
  const [activeTab, setActiveTab] = useState('general');

  // États du formulaire principal
  const [generalData, setGeneralData] = useState({
    name: '',
    type: 'chambre',
    capacity: 1,
    description: '',
    surface: '',
    address: '',
    monthlyRent: '',
    photos: [] as string[],
    numberOfRooms: 1,
    hasCommonArea: false,
  });

  const [rooms, setRooms] = useState<AccommodationRoom[]>([]);
  const [commonArea, setCommonArea] = useState<AccommodationCommonArea>({
    name: 'Espace commun',
    photos: [],
    description: '',
    livingRoom: false,
    diningRoom: false,
    kitchen: false,
    fullKitchen: false,
    refrigerator: false,
    microwave: false,
    oven: false,
    dishwasher: false,
    cookingUtensils: false,
    television: false,
    wifi: true,
    airConditioning: false,
    heating: true,
    fireplace: false,
    soundSystem: false,
    gameConsole: false,
    books: false,
    boardGames: false,
    washingMachine: false,
    dryer: false,
    ironingBoard: false,
    cleaningSupplies: false
  });

  const [otherSpaces, setOtherSpaces] = useState<AccommodationOtherSpace[]>([]);

  useEffect(() => {
    loadAccommodations();
  }, []);

  useEffect(() => {
    if (supportsMultipleRooms(generalData.type) && rooms.length === 0) {
      const count = Math.max(1, generalData.numberOfRooms || 1);
      const newRooms = Array.from({ length: count }, (_, index) => createEmptyRoom(index + 1));
      setRooms(newRooms);
    }
  }, [generalData.type]);

  // Fonctions utilitaires
  const createEmptyRoom = (roomNumber: number): AccommodationRoom => ({
    name: `Chambre ${roomNumber}`,
    roomNumber,
    photos: [],
    description: '',
    singleBed: 0,
    doubleBed: 1,
    queenBed: 0,
    kingBed: 0,
    twinBeds: 0,
    bunkBed: 0,
    sofaBed: 0,
    babyBed: 0,
    extraMattress: 0,
    airConditioning: false,
    fan: false,
    floorHeating: false,
    radiator: true,
    extraBedding: true,
    blackoutCurtains: true,
    safe: false,
    desk: true,
    armchair: false,
    coffeeTable: false,
    bedsideLamp: true,
    closet: true,
    hangingRail: true,
    mirror: true,
    alarmClock: false,
    privateBathroom: false,
    shower: false,
    bathtub: false,
    jacuzziBathtub: false,
    washbasin: false,
    toilet: false,
    hairDryer: false,
    magnifyingMirror: false,
    towels: true,
    bathrobes: false,
    toiletries: false,
    television: false,
    smartTV: false,
    landlinePhone: false,
    wifi: true,
    bluetoothSpeaker: false,
    usbOutlets: true,
    wirelessCharger: false,
    miniBar: false,
    refrigerator: false,
    kettle: false,
    coffeemaker: false,
    teaCoffeeProvided: false,
    basicDishware: false,
    microwave: false,
    smokeDetector: true,
    carbonMonoxideDetector: false,
    fireExtinguisher: false,
    electronicLock: false,
    doorPeephole: false,
    securityChain: false,
    privateBalcony: false,
    seaView: false,
    mountainView: false,
    gardenView: false,
    privatePool: false,
    privateSauna: false,
    fireplace: false,
    library: false,
    artworks: false,
    butlerService: false
  });

  const loadAccommodations = async () => {
    try {
      const response = await fetch(`/api/accommodations?recruiterId=${recruiterId}`);
      if (response.ok) {
        const data = await response.json();
        setAccommodations(data.accommodations || []);
      }
    } catch (error) {
      console.error('Erreur chargement hébergements:', error);
      toast.error('Erreur lors du chargement des hébergements');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNumberOfRoomsChange = useCallback((newNumber: number) => {
    setGeneralData(prev => ({ ...prev, numberOfRooms: newNumber }));
    
    // Ajuster le nombre de chambres
    if (newNumber > rooms.length) {
      // Ajouter des chambres
      const newRooms = [...rooms];
      for (let i = rooms.length + 1; i <= newNumber; i++) {
        newRooms.push(createEmptyRoom(i));
      }
      setRooms(newRooms);
    } else if (newNumber < rooms.length) {
      // Supprimer des chambres
      setRooms(rooms.slice(0, newNumber));
    }
  }, [rooms]);

  const openMediaSelector = (scope: 'general' | 'room', index?: number) => {
    setMediaTarget({ scope, index });
    setShowMediaLibrary(true);
  };

  const handleMediaSelect = (url: string) => {
    if (mediaTarget.scope === 'general') {
      setGeneralData(prev => ({ ...prev, photos: prev.photos.includes(url) ? prev.photos : [...prev.photos, url] }));
    } else if (mediaTarget.scope === 'room' && typeof mediaTarget.index === 'number') {
      const newRooms = [...rooms];
      const room = newRooms[mediaTarget.index];
      if (room) {
        room.photos = room.photos?.includes(url) ? room.photos : [...room.photos, url];
        setRooms(newRooms);
      }
    }
    setShowMediaLibrary(false);
  };

  const removeGeneralPhoto = (index: number) => {
    setGeneralData(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== index) }));
  };

  const removeRoomPhoto = (roomIndex: number, photoIndex: number) => {
    const newRooms = [...rooms];
    if (newRooms[roomIndex]) {
      newRooms[roomIndex].photos = newRooms[roomIndex].photos.filter((_, i) => i !== photoIndex);
      setRooms(newRooms);
    }
  };

  const supportsMultipleRooms = (type: string) => {
    return ['appartement', 'maison', 'villa'].includes(type);
  };

  const resetForm = () => {
    setGeneralData({
      name: '',
      type: 'chambre',
      capacity: 1,
      description: '',
      surface: '',
      address: '',
      monthlyRent: '',
      photos: [],
      numberOfRooms: 1,
      hasCommonArea: false,
    });
    setRooms([]);
    setCommonArea({
      name: 'Espace commun',
      photos: [],
      description: '',
      livingRoom: false,
      diningRoom: false,
      kitchen: false,
      fullKitchen: false,
      refrigerator: false,
      microwave: false,
      oven: false,
      dishwasher: false,
      cookingUtensils: false,
      television: false,
      wifi: true,
      airConditioning: false,
      heating: true,
      fireplace: false,
      soundSystem: false,
      gameConsole: false,
      books: false,
      boardGames: false,
      washingMachine: false,
      dryer: false,
      ironingBoard: false,
      cleaningSupplies: false
    });
    setOtherSpaces([]);
    setActiveTab('general');
  };

  const handleSubmit = async () => {
    if (!generalData.name.trim()) {
      toast.error('Le nom de l\'hébergement est obligatoire');
      return;
    }

    try {
      const method = selectedAccommodation ? 'PUT' : 'POST';
      const url = selectedAccommodation 
        ? `/api/accommodations/${selectedAccommodation.id}`
        : '/api/accommodations';

      const payload = {
        recruiterId,
        ...generalData,
        capacity: parseInt(generalData.capacity.toString()) || 1,
        surface: generalData.surface ? parseInt(generalData.surface) : null,
        monthlyRent: generalData.monthlyRent ? parseFloat(generalData.monthlyRent) : null,
        rooms: supportsMultipleRooms(generalData.type) ? rooms : [],
        commonArea: generalData.hasCommonArea ? commonArea : null,
        otherSpaces
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (data.success) {
        toast.success(selectedAccommodation ? 'Hébergement modifié' : 'Hébergement créé');
        setShowCreateDialog(false);
        setShowEditDialog(false);
        setSelectedAccommodation(null);
        resetForm();
        loadAccommodations();
      } else {
        toast.error(data.error || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur sauvegarde:', error);
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const openEditDialog = (accommodation: AccommodationUnit) => {
    setSelectedAccommodation(accommodation);
    setGeneralData({
      name: accommodation.name,
      type: accommodation.type,
      capacity: accommodation.capacity,
      description: accommodation.description || '',
      surface: accommodation.surface?.toString() || '',
      address: accommodation.address || '',
      monthlyRent: accommodation.monthlyRent?.toString() || '',
      photos: accommodation.photos,
      numberOfRooms: accommodation.numberOfRooms || 1,
      hasCommonArea: accommodation.hasCommonArea
    });
    
    if (accommodation.rooms && accommodation.rooms.length > 0) {
      setRooms(accommodation.rooms);
    } else if (supportsMultipleRooms(accommodation.type)) {
      const count = Math.max(1, accommodation.numberOfRooms || 1);
      const newRooms = Array.from({ length: count }, (_, index) => createEmptyRoom(index + 1));
      setRooms(newRooms);
    } else {
      setRooms([]);
    }
    
    if (accommodation.commonArea) {
      setCommonArea(accommodation.commonArea);
    }
    
    if (accommodation.otherSpaces) {
      setOtherSpaces(accommodation.otherSpaces);
    }
    
    setShowEditDialog(true);
  };

  // Fonction pour rendre les onglets dynamiques
  const renderTabsList = () => {
    const tabs = ['general'];
    
    if (supportsMultipleRooms(generalData.type) && generalData.hasCommonArea) {
      tabs.push('common');
    }
    
    if (supportsMultipleRooms(generalData.type)) {
      for (let i = 1; i <= generalData.numberOfRooms; i++) {
        tabs.push(`room-${i}`);
      }
    }
    
    if (otherSpaces.length > 0) {
      tabs.push('other-spaces');
    }
    
    return tabs;
  };

  const getAccommodationIcon = (type: string) => {
    switch (type) {
      case 'chambre': return <Bed className="w-4 h-4" />;
      case 'studio': return <Home className="w-4 h-4" />;
      case 'appartement': return <Home className="w-4 h-4" />;
      case 'maison': return <Home className="w-4 h-4" />;
      case 'villa': return <Crown className="w-4 h-4" />;
      default: return <Bed className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Chargement des hébergements...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Hébergements Avancés</h2>
          <p className="text-gray-600">Créez des hébergements complets avec chambres, espaces communs et équipements détaillés</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Créer un hébergement
        </Button>
      </div>

      {/* Liste des hébergements */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accommodations.map((accommodation) => (
          <Card key={accommodation.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-2">
                  {getAccommodationIcon(accommodation.type)}
                  <CardTitle className="text-lg">{accommodation.name}</CardTitle>
                </div>
                <Badge variant={accommodation.isAvailable ? 'default' : 'secondary'}>
                  {accommodation.isAvailable ? 'Disponible' : 'Occupé'}
                </Badge>
              </div>
              <div className="flex items-center text-sm text-gray-600 space-x-4">
                <span className="flex items-center">
                  <Users className="w-4 h-4 mr-1" />
                  {accommodation.capacity} pers.
                </span>
                {accommodation.numberOfRooms && accommodation.numberOfRooms > 1 && (
                  <span>{accommodation.numberOfRooms} chambres</span>
                )}
                {accommodation.monthlyRent && (
                  <span className="font-medium text-green-600">
                    {accommodation.monthlyRent}€/mois
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Photos */}
              <div className="relative">
                {accommodation.photos.length > 0 ? (
                  <div className="grid grid-cols-3 gap-2">
                    {accommodation.photos.slice(0, 3).map((photo, index) => (
                      <div key={index} className="aspect-video bg-gray-200 rounded-md overflow-hidden">
                        <img 
                          src={photo} 
                          alt={`${accommodation.name} - Photo ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                    {accommodation.photos.length > 3 && (
                      <div className="absolute top-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-bl-md">
                        +{accommodation.photos.length - 3}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="aspect-video bg-gray-100 rounded-md flex items-center justify-center">
                    <div className="text-center text-gray-500">
                      <Camera className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Aucune photo</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description */}
              {accommodation.description && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {accommodation.description}
                </p>
              )}

              {/* Adresse */}
              {accommodation.address && (
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{accommodation.address}</span>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEditDialog(accommodation)}
                  className="flex-1"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (confirm('Êtes-vous sûr de vouloir supprimer cet hébergement ?')) {
                      // TODO: Implémenter la suppression
                      toast.info('Fonction de suppression à implémenter');
                    }
                  }}
                  className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Placeholder si aucun hébergement */}
        {accommodations.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Bed className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun hébergement</h3>
            <p className="text-gray-600 mb-4">
              Créez votre premier hébergement avec toutes ses caractéristiques détaillées.
            </p>
            <Button onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Créer un hébergement
            </Button>
          </div>
        )}
      </div>

      {/* Dialog Création/Édition avec onglets */}
      <Dialog open={showCreateDialog || showEditDialog} onOpenChange={(open) => {
        if (!open) {
          setShowCreateDialog(false);
          setShowEditDialog(false);
          setSelectedAccommodation(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {selectedAccommodation ? 'Modifier l\'hébergement' : 'Nouvel hébergement'}
            </DialogTitle>
            <DialogDescription>
              Configurez votre hébergement avec tous ses espaces et équipements
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-hidden flex flex-col">
              <div className="flex flex-wrap gap-1 p-1 bg-gray-100 rounded-lg mb-4 flex-shrink-0">
                <button
                  onClick={() => setActiveTab("general")}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                    activeTab === "general"
                      ? "bg-white text-orange-600 shadow-sm border border-orange-200"
                      : "bg-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                  }`}
                >
                  Général
                </button>
                {supportsMultipleRooms(generalData.type) && generalData.hasCommonArea && (
                  <button
                    onClick={() => setActiveTab("common")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      activeTab === "common"
                        ? "bg-white text-orange-600 shadow-sm border border-orange-200"
                        : "bg-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                  >
                    Espace commun
                  </button>
                )}
                {supportsMultipleRooms(generalData.type) && Array.from({length: generalData.numberOfRooms}, (_, i) => (
                  <button
                    key={`room-${i + 1}`}
                    onClick={() => setActiveTab(`room-${i + 1}`)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      activeTab === `room-${i + 1}`
                        ? "bg-white text-orange-600 shadow-sm border border-orange-200"
                        : "bg-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                  >
                    {rooms[i]?.name || `Chambre ${i + 1}`}
                  </button>
                ))}
                {otherSpaces.length > 0 && (
                  <button
                    onClick={() => setActiveTab("other-spaces")}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                      activeTab === "other-spaces"
                        ? "bg-white text-orange-600 shadow-sm border border-orange-200"
                        : "bg-transparent text-gray-600 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                  >
                    Autres espaces
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto">
                {/* Onglet Général */}
                {activeTab === "general" && (
                  <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom de l'hébergement *</Label>
                      <Input
                        id="name"
                        value={generalData.name}
                        onChange={(e) => setGeneralData({ ...generalData, name: e.target.value })}
                        placeholder="ex: Appartement Les Roses, Villa Seaside..."
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Type d'hébergement</Label>
                      <Select 
                        value={generalData.type} 
                        onValueChange={(value) => {
                          setGeneralData(prev => ({
                            ...prev,
                            type: value,
                            ...(supportsMultipleRooms(value) ? {} : { numberOfRooms: 1, hasCommonArea: false })
                          }));

                          if (supportsMultipleRooms(value)) {
                            handleNumberOfRoomsChange(Math.max(1, generalData.numberOfRooms || 1));
                          } else {
                            setRooms([]);
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="chambre">Chambre</SelectItem>
                          <SelectItem value="studio">Studio</SelectItem>
                          <SelectItem value="appartement">Appartement</SelectItem>
                          <SelectItem value="maison">Maison</SelectItem>
                          <SelectItem value="villa">Villa</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Capacité (personnes)</Label>
                      <Input
                        id="capacity"
                        type="number"
                        min="1"
                        max="20"
                        value={generalData.capacity}
                        onChange={(e) => setGeneralData({ ...generalData, capacity: parseInt(e.target.value) || 1 })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="surface">Surface (m²)</Label>
                      <Input
                        id="surface"
                        type="number"
                        min="1"
                        value={generalData.surface}
                        onChange={(e) => setGeneralData({ ...generalData, surface: e.target.value })}
                        placeholder="ex: 45"
                      />
                    </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthlyRent">Loyer mensuel (€)</Label>
                    <Input
                      id="monthlyRent"
                      type="number"
                        min="0"
                        step="0.01"
                        value={generalData.monthlyRent}
                        onChange={(e) => setGeneralData({ ...generalData, monthlyRent: e.target.value })}
                        placeholder="ex: 650"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Photos de l'hébergement</Label>
                    <div className="flex flex-wrap gap-3">
                      {generalData.photos.map((photo, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={photo}
                            alt={`Photo hébergement ${index + 1}`}
                            className="w-24 h-24 rounded-lg object-cover border"
                          />
                          <button
                            type="button"
                            onClick={() => removeGeneralPhoto(index)}
                            className="absolute -top-2 -right-2 bg-white border rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition"
                            aria-label="Supprimer la photo"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => openMediaSelector('general')}
                        className="h-24 w-24 flex flex-col items-center justify-center gap-1 border-dashed"
                      >
                        <Upload className="w-4 h-4" />
                        <span className="text-xs">Ajouter</span>
                      </Button>
                    </div>
                    <p className="text-xs text-gray-500">
                      Les images sélectionnées proviennent de la médiathèque. Ajoutez-en depuis l'onglet Médias si nécessaire.
                    </p>
                  </div>

                  {/* Configuration des chambres multiples */}
                  {supportsMultipleRooms(generalData.type) && (
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-medium">Configuration des espaces</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="numberOfRooms">Nombre de chambres</Label>
                          <Select 
                            value={generalData.numberOfRooms.toString()} 
                            onValueChange={(value) => handleNumberOfRoomsChange(parseInt(value))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Array.from({length: 6}, (_, i) => (
                                <SelectItem key={i + 1} value={(i + 1).toString()}>
                                  {i + 1} chambre{i > 0 ? 's' : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="hasCommonArea"
                            checked={generalData.hasCommonArea}
                            onCheckedChange={(checked) => setGeneralData({ ...generalData, hasCommonArea: checked })}
                          />
                          <Label htmlFor="hasCommonArea">Espace commun</Label>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="address">Adresse complète</Label>
                    <Input
                      id="address"
                      value={generalData.address}
                      onChange={(e) => setGeneralData({ ...generalData, address: e.target.value })}
                      placeholder="123 Rue de la Paix, 75001 Paris"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description générale</Label>
                    <Textarea
                      id="description"
                      value={generalData.description}
                      onChange={(e) => setGeneralData({ ...generalData, description: e.target.value })}
                      placeholder="Décrivez l'hébergement, son environnement, ses avantages..."
                      rows={3}
                    />
                  </div>
                  </div>
                )}

                {/* Onglet Espace commun */}
                {supportsMultipleRooms(generalData.type) && generalData.hasCommonArea && activeTab === "common" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Espace commun</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="space-y-2">
                          <Label htmlFor="commonAreaName">Nom de l'espace</Label>
                          <Input
                            id="commonAreaName"
                            value={commonArea.name}
                            onChange={(e) => setCommonArea({ ...commonArea, name: e.target.value })}
                            placeholder="ex: Salon principal, Espace de vie..."
                          />
                        </div>
                      </div>

                      <div className="space-y-2 mb-6">
                        <Label htmlFor="commonAreaDescription">Description</Label>
                        <Textarea
                          id="commonAreaDescription"
                          value={commonArea.description}
                          onChange={(e) => setCommonArea({ ...commonArea, description: e.target.value })}
                          placeholder="Décrivez l'espace commun..."
                          rows={2}
                        />
                      </div>

                      {/* Équipements de l'espace commun */}
                      <div className="space-y-4">
                        <h4 className="font-medium">Équipements et espaces</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.livingRoom}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, livingRoom: checked })}
                            />
                            <Label>Salon</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.diningRoom}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, diningRoom: checked })}
                            />
                            <Label>Salle à manger</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.kitchen}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, kitchen: checked })}
                            />
                            <Label>Cuisine</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.fullKitchen}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, fullKitchen: checked })}
                            />
                            <Label>Cuisine équipée</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.refrigerator}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, refrigerator: checked })}
                            />
                            <Label>Réfrigérateur</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.microwave}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, microwave: checked })}
                            />
                            <Label>Micro-ondes</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.oven}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, oven: checked })}
                            />
                            <Label>Four</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.dishwasher}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, dishwasher: checked })}
                            />
                            <Label>Lave-vaisselle</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.television}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, television: checked })}
                            />
                            <Label>Télévision</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.wifi}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, wifi: checked })}
                            />
                            <Label>WiFi</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.washingMachine}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, washingMachine: checked })}
                            />
                            <Label>Lave-linge</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={commonArea.dryer}
                              onCheckedChange={(checked) => setCommonArea({ ...commonArea, dryer: checked })}
                            />
                            <Label>Sèche-linge</Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Onglets Chambres */}
                {supportsMultipleRooms(generalData.type) && rooms.map((room, roomIndex) => (
                  activeTab === `room-${roomIndex + 1}` && (
                    <div key={`room-${roomIndex + 1}`} className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Chambre {roomIndex + 1}</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="space-y-2">
                          <Label>Nom de la chambre</Label>
                          <Input
                            value={room.name}
                            onChange={(e) => {
                              const newRooms = [...rooms];
                              newRooms[roomIndex].name = e.target.value;
                              setRooms(newRooms);
                            }}
                            placeholder={`Chambre ${roomIndex + 1}`}
                          />
                        </div>
                      </div>

                      <div className="space-y-2 mb-6">
                        <Label>Description</Label>
                        <Textarea
                          value={room.description || ''}
                          onChange={(e) => {
                            const newRooms = [...rooms];
                            newRooms[roomIndex].description = e.target.value;
                            setRooms(newRooms);
                          }}
                          placeholder="Décrivez cette chambre..."
                          rows={2}
                        />
                      </div>

                      <div className="space-y-2 mb-6">
                        <Label>Photos de la chambre</Label>
                        <div className="flex flex-wrap gap-3">
                          {room.photos?.map((photo, photoIndex) => (
                            <div key={photoIndex} className="relative group">
                              <img
                                src={photo}
                                alt={`Chambre ${roomIndex + 1} - photo ${photoIndex + 1}`}
                                className="w-20 h-20 rounded-lg object-cover border"
                              />
                              <button
                                type="button"
                                onClick={() => removeRoomPhoto(roomIndex, photoIndex)}
                                className="absolute -top-2 -right-2 bg-white border rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition"
                                aria-label="Supprimer la photo"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => openMediaSelector('room', roomIndex)}
                            className="h-20 w-20 flex flex-col items-center justify-center gap-1 border-dashed"
                          >
                            <Upload className="w-4 h-4" />
                            <span className="text-xs">Ajouter</span>
                          </Button>
                        </div>
                      </div>

                      {/* Équipements de couchage */}
                      <div className="space-y-4">
                        <h4 className="font-medium flex items-center">
                          <Bed className="w-4 h-4 mr-2" />
                          Équipements de couchage
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <Label>Lit simple</Label>
                            <Input
                              type="number"
                              min="0"
                              max="5"
                              value={room.singleBed}
                              onChange={(e) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].singleBed = parseInt(e.target.value) || 0;
                                setRooms(newRooms);
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Lit double</Label>
                            <Input
                              type="number"
                              min="0"
                              max="5"
                              value={room.doubleBed}
                              onChange={(e) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].doubleBed = parseInt(e.target.value) || 0;
                                setRooms(newRooms);
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Lit queen</Label>
                            <Input
                              type="number"
                              min="0"
                              max="5"
                              value={room.queenBed}
                              onChange={(e) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].queenBed = parseInt(e.target.value) || 0;
                                setRooms(newRooms);
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Lit king</Label>
                            <Input
                              type="number"
                              min="0"
                              max="5"
                              value={room.kingBed}
                              onChange={(e) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].kingBed = parseInt(e.target.value) || 0;
                                setRooms(newRooms);
                              }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Confort général */}
                      <div className="space-y-4">
                        <h4 className="font-medium flex items-center">
                          <Settings className="w-4 h-4 mr-2" />
                          Confort général
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.airConditioning}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].airConditioning = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Climatisation</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.desk}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].desk = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Bureau</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.closet}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].closet = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Placard</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.safe}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].safe = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Coffre-fort</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.blackoutCurtains}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].blackoutCurtains = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Rideaux occultants</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.bedsideLamp}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].bedsideLamp = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Lampe de chevet</Label>
                          </div>
                        </div>
                      </div>

                      {/* Salle de bain */}
                      <div className="space-y-4">
                        <h4 className="font-medium flex items-center">
                          <Bath className="w-4 h-4 mr-2" />
                          Salle de bain
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.privateBathroom}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].privateBathroom = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Salle de bain privée</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.shower}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].shower = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Douche</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.bathtub}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].bathtub = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Baignoire</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.hairDryer}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].hairDryer = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Sèche-cheveux</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.towels}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].towels = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Serviettes</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.toiletries}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].toiletries = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Produits de toilette</Label>
                          </div>
                        </div>
                      </div>

                      {/* Multimédia & technologie */}
                      <div className="space-y-4">
                        <h4 className="font-medium flex items-center">
                          <Tv className="w-4 h-4 mr-2" />
                          Multimédia & technologie
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.television}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].television = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Télévision</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.smartTV}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].smartTV = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Smart TV</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.wifi}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].wifi = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>WiFi</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.bluetoothSpeaker}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].bluetoothSpeaker = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Haut-parleur Bluetooth</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.usbOutlets}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].usbOutlets = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Prises USB</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.wirelessCharger}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].wirelessCharger = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Chargeur sans fil</Label>
                          </div>
                        </div>
                      </div>

                      {/* Options premium */}
                      <div className="space-y-4">
                        <h4 className="font-medium flex items-center">
                          <Crown className="w-4 h-4 mr-2" />
                          Options premium
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.privateBalcony}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].privateBalcony = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Balcon privé</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.seaView}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].seaView = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Vue mer</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.mountainView}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].mountainView = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Vue montagne</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.fireplace}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].fireplace = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Cheminée</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.privatePool}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].privatePool = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Piscine privée</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={room.butlerService}
                              onCheckedChange={(checked) => {
                                const newRooms = [...rooms];
                                newRooms[roomIndex].butlerService = checked;
                                setRooms(newRooms);
                              }}
                            />
                            <Label>Service majordome</Label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  )
                ))}

                {/* Onglet Autres espaces */}
                {otherSpaces.length > 0 && activeTab === "other-spaces" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Autres espaces</h3>
                      <p className="text-gray-600 mb-4">
                        Configurez les espaces additionnels comme terrasses, jardins, piscines, etc.
                      </p>
                      <Button 
                        onClick={() => {
                          const newSpace: AccommodationOtherSpace = {
                            name: 'Nouvel espace',
                            spaceType: 'terrace',
                            photos: [],
                            description: '',
                            equipment: {}
                          };
                          setOtherSpaces([...otherSpaces, newSpace]);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Ajouter un espace
                      </Button>
                    </div>
                  </div>
                )}
              </div>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setShowCreateDialog(false);
                setShowEditDialog(false);
                setSelectedAccommodation(null);
                resetForm();
              }}
            >
              Annuler
            </Button>
            <Button onClick={handleSubmit}>
              {selectedAccommodation ? 'Modifier l\'hébergement' : 'Créer l\'hébergement'}
            </Button>
          </DialogFooter>
      </DialogContent>
    </Dialog>

      <Dialog open={showMediaLibrary} onOpenChange={setShowMediaLibrary}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Sélectionner des médias</DialogTitle>
            <DialogDescription>
              Choisissez ou importez des photos depuis la médiathèque pour illustrer vos hébergements.
            </DialogDescription>
          </DialogHeader>
          <MediaLibrary
            recruiterId={recruiterId}
            selectionMode
            categoryFilter="accommodation"
            onSelectMedia={(media) => handleMediaSelect(media.url)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
