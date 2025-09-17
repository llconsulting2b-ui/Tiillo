
'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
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
  Upload, 
  Image as ImageIcon, 
  Video, 
  FileText, 
  Filter, 
  Search, 
  Grid3X3, 
  List, 
  Eye, 
  Edit2, 
  Trash2, 
  Download, 
  Star, 
  Tag, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Plus,
  X,
  Copy,
  ExternalLink,
  Zap
} from 'lucide-react';

interface MediaAsset {
  id: string;
  fileName: string;
  originalName: string;
  url: string;
  mimeType: string;
  fileSize: number;
  type: 'image' | 'video' | 'document';
  category: string;
  tags: string[];
  title?: string;
  altText?: string;
  description?: string;
  qualityScore: number;
  isValidated: boolean;
  validatedAt?: string;
  usageCount: number;
  lastUsedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface MediaLibraryProps {
  recruiterId: string;
  onSelectMedia?: (media: MediaAsset) => void;
  selectionMode?: boolean;
  categoryFilter?: string;
}

const CATEGORIES = [
  { value: 'establishment', label: 'Établissement', icon: '🏢' },
  { value: 'accommodation', label: 'Hébergement', icon: '🏠' },
  { value: 'workspace', label: 'Espace de travail', icon: '👔' },
  { value: 'food', label: 'Nourriture', icon: '🍽️' },
  { value: 'team', label: 'Équipe', icon: '👥' },
  { value: 'document', label: 'Documents', icon: '📄' },
  { value: 'other', label: 'Autre', icon: '📁' }
];

const QUALITY_LEVELS = [
  { min: 90, label: 'Excellente', color: 'text-green-600', bg: 'bg-green-100' },
  { min: 70, label: 'Bonne', color: 'text-blue-600', bg: 'bg-blue-100' },
  { min: 50, label: 'Correcte', color: 'text-orange-600', bg: 'bg-orange-100' },
  { min: 0, label: 'À améliorer', color: 'text-red-600', bg: 'bg-red-100' }
];

export default function MediaLibrary({ 
  recruiterId, 
  onSelectMedia, 
  selectionMode = false, 
  categoryFilter 
}: MediaLibraryProps) {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [filteredAssets, setFilteredAssets] = useState<MediaAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  
  // Filtres
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter1, setCategoryFilter] = useState(categoryFilter || 'all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [qualityFilter, setQualityFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('');

  // Formulaire d'édition
  const [editForm, setEditForm] = useState({
    title: '',
    altText: '',
    description: '',
    tags: '',
    category: 'other'
  });

  useEffect(() => {
    loadAssets();
  }, [recruiterId]);

  useEffect(() => {
    applyFilters();
  }, [assets, searchQuery, categoryFilter1, typeFilter, qualityFilter, tagFilter]);

  const loadAssets = async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({ recruiterId });
      if (categoryFilter) params.append('category', categoryFilter);
      
      const response = await fetch(`/api/etablissement/media?${params}`);
      if (response.ok) {
        const data = await response.json();
        setAssets(data.assets || []);
      } else {
        toast.error('Erreur lors du chargement des médias');
      }
    } catch (error) {
      console.error('Erreur chargement médias:', error);
      toast.error('Erreur lors du chargement des médias');
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = useCallback(() => {
    let filtered = assets;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(asset => 
        asset.fileName.toLowerCase().includes(query) ||
        asset.originalName.toLowerCase().includes(query) ||
        asset.title?.toLowerCase().includes(query) ||
        asset.description?.toLowerCase().includes(query) ||
        asset.tags.some(tag => tag.toLowerCase().includes(query))
      );
    }

    if (categoryFilter1 !== 'all') {
      filtered = filtered.filter(asset => asset.category === categoryFilter1);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(asset => asset.type === typeFilter);
    }

    if (qualityFilter !== 'all') {
      const minQuality = parseInt(qualityFilter);
      filtered = filtered.filter(asset => asset.qualityScore >= minQuality);
    }

    if (tagFilter) {
      filtered = filtered.filter(asset => 
        asset.tags.some(tag => tag.toLowerCase().includes(tagFilter.toLowerCase()))
      );
    }

    setFilteredAssets(filtered);
  }, [assets, searchQuery, categoryFilter1, typeFilter, qualityFilter, tagFilter]);

  const handleFileUpload = async (files: FileList) => {
    for (const file of Array.from(files)) {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
        
        // Déterminer la catégorie automatiquement selon le type de fichier
        let autoCategory = 'other';
        if (file.type.startsWith('image/')) {
          autoCategory = 'establishment'; // Par défaut pour les images
        } else if (file.type.includes('pdf') || file.type.includes('document')) {
          autoCategory = 'document';
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('recruiterId', recruiterId);
        formData.append('category', categoryFilter || autoCategory);
        formData.append('type', file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'document');

        const response = await fetch('/api/etablissement/media/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const data = await response.json();
          setUploadProgress(prev => ({ ...prev, [file.name]: 100 }));
          toast.success(`${file.name} uploadé avec succès`);
          
          // Recharger les assets
          loadAssets();
        } else {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Erreur upload');
        }
      } catch (error) {
        console.error('Erreur upload:', error);
        toast.error(`Erreur lors de l'upload de ${file.name}`);
        setUploadProgress(prev => {
          const newProgress = { ...prev };
          delete newProgress[file.name];
          return newProgress;
        });
      }
    }

    // Nettoyer les progress bars après 3 secondes
    setTimeout(() => {
      setUploadProgress({});
    }, 3000);
  };

  const handleEditAsset = async () => {
    if (!selectedAsset) return;

    try {
      const response = await fetch(`/api/etablissement/media/${selectedAsset.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editForm.title || null,
          altText: editForm.altText || null,
          description: editForm.description || null,
          category: editForm.category,
          tags: editForm.tags ? editForm.tags.split(',').map(t => t.trim()).filter(Boolean) : []
        })
      });

      if (response.ok) {
        toast.success('Média modifié avec succès');
        setShowEditDialog(false);
        setSelectedAsset(null);
        loadAssets();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Erreur lors de la modification');
      }
    } catch (error) {
      console.error('Erreur modification:', error);
      toast.error('Erreur lors de la modification');
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce média ?')) return;

    try {
      const response = await fetch(`/api/etablissement/media/${assetId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('Média supprimé');
        loadAssets();
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur suppression:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('URL copiée dans le presse-papiers');
  };

  const openEditDialog = (asset: MediaAsset) => {
    setSelectedAsset(asset);
    setEditForm({
      title: asset.title || '',
      altText: asset.altText || '',
      description: asset.description || '',
      category: asset.category,
      tags: asset.tags.join(', ')
    });
    setShowEditDialog(true);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getQualityInfo = (score: number) => {
    return QUALITY_LEVELS.find(level => score >= level.min) || QUALITY_LEVELS[QUALITY_LEVELS.length - 1];
  };

  const getFileIcon = (type: string, mimeType: string) => {
    if (type === 'image' || mimeType.startsWith('image/')) {
      return <ImageIcon className="w-5 h-5" />;
    } else if (type === 'video' || mimeType.startsWith('video/')) {
      return <Video className="w-5 h-5" />;
    } else {
      return <FileText className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p>Chargement de la médiathèque...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Médiathèque</h2>
          <p className="text-gray-600">
            Gérez vos photos et documents. Total: {assets.length} fichiers
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
          </Button>
          <Button onClick={() => setShowUploadDialog(true)}>
            <Upload className="w-4 h-4 mr-2" />
            Importer des médias
          </Button>
        </div>
      </div>

      {/* Filtres */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={categoryFilter1} onValueChange={setCategoryFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les catégories</SelectItem>
                {CATEGORIES.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.icon} {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="image">Images</SelectItem>
                <SelectItem value="video">Vidéos</SelectItem>
                <SelectItem value="document">Documents</SelectItem>
              </SelectContent>
            </Select>

            <Select value={qualityFilter} onValueChange={setQualityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Qualité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes qualités</SelectItem>
                <SelectItem value="90">Excellente (90+)</SelectItem>
                <SelectItem value="70">Bonne (70+)</SelectItem>
                <SelectItem value="50">Correcte (50+)</SelectItem>
                <SelectItem value="0">À améliorer</SelectItem>
              </SelectContent>
            </Select>

            <Input
              placeholder="Filtrer par tag..."
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Grille/Liste des médias */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredAssets.map((asset) => {
            const qualityInfo = getQualityInfo(asset.qualityScore);
            return (
              <Card key={asset.id} className="hover:shadow-lg transition-shadow group">
                <div className="relative aspect-square bg-gray-100">
                  {asset.type === 'image' ? (
                    <img
                      src={asset.url}
                      alt={asset.altText || asset.originalName}
                      className="w-full h-full object-cover rounded-t-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/placeholder-image.jpg';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {getFileIcon(asset.type, asset.mimeType)}
                      <span className="ml-2 text-sm font-medium">{asset.type.toUpperCase()}</span>
                    </div>
                  )}
                  
                  {/* Overlay avec actions */}
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-2">
                      {selectionMode ? (
                        <Button
                          size="sm"
                          onClick={() => onSelectMedia?.(asset)}
                        >
                          Sélectionner
                        </Button>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditDialog(asset)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => copyToClipboard(asset.url)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteAsset(asset.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Badge qualité */}
                  <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium ${qualityInfo.bg} ${qualityInfo.color}`}>
                    {asset.qualityScore}
                  </div>

                  {/* Badge validation */}
                  {asset.isValidated && (
                    <div className="absolute top-2 left-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                  )}
                </div>

                <CardContent className="p-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h4 className="font-medium text-sm truncate flex-1">
                        {asset.title || asset.originalName}
                      </h4>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{formatFileSize(asset.fileSize)}</span>
                      <span>{asset.usageCount} utilisation{asset.usageCount > 1 ? 's' : ''}</span>
                    </div>

                    {asset.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {asset.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {asset.tags.length > 2 && (
                          <Badge variant="outline" className="text-xs">
                            +{asset.tags.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredAssets.map((asset) => {
                const qualityInfo = getQualityInfo(asset.qualityScore);
                return (
                  <div key={asset.id} className="p-4 hover:bg-gray-50 flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0">
                      {asset.type === 'image' ? (
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.originalName}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {getFileIcon(asset.type, asset.mimeType)}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium truncate">
                          {asset.title || asset.originalName}
                        </h4>
                        {asset.isValidated && (
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {asset.description || 'Aucune description'}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                        <span>{formatFileSize(asset.fileSize)}</span>
                        <span className={`px-2 py-1 rounded ${qualityInfo.bg} ${qualityInfo.color}`}>
                          Qualité: {asset.qualityScore}
                        </span>
                        <span>{asset.usageCount} utilisation{asset.usageCount > 1 ? 's' : ''}</span>
                        <span>{new Date(asset.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      {selectionMode ? (
                        <Button
                          size="sm"
                          onClick={() => onSelectMedia?.(asset)}
                        >
                          Sélectionner
                        </Button>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditDialog(asset)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(asset.url)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteAsset(asset.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Message si aucun résultat */}
      {filteredAssets.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <ImageIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun média trouvé</h3>
            <p className="text-gray-600 mb-4">
              {assets.length === 0 
                ? 'Importez vos premiers médias pour commencer'
                : 'Modifiez vos filtres ou importez de nouveaux médias'
              }
            </p>
            <Button onClick={() => setShowUploadDialog(true)}>
              <Upload className="w-4 h-4 mr-2" />
              Importer des médias
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialog Upload */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Importer des médias</DialogTitle>
            <DialogDescription>
              Ajoutez des photos et documents à votre médiathèque
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Zone d'upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors relative">
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <div className="space-y-2">
                <p className="text-lg font-medium">Glissez vos fichiers ici</p>
                <p className="text-gray-600">ou cliquez pour sélectionner</p>
                <p className="text-sm text-gray-500">
                  Images (JPG, PNG), Vidéos (MP4), Documents (PDF) jusqu'à 10MB chacun
                </p>
              </div>
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.doc,.docx"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    handleFileUpload(e.target.files);
                    // Reset input pour permettre le re-upload du même fichier
                    e.target.value = '';
                  }
                }}
              />
            </div>

            {/* Progress bars */}
            {Object.entries(uploadProgress).length > 0 && (
              <div className="space-y-2">
                <h4 className="font-medium">Upload en cours...</h4>
                {Object.entries(uploadProgress).map(([fileName, progress]) => (
                  <div key={fileName} className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600 flex-1 truncate">{fileName}</span>
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-12">{progress}%</span>
                    {progress === 100 && <CheckCircle className="w-4 h-4 text-green-600" />}
                  </div>
                ))}
              </div>
            )}

            {/* Conseils */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">
                <Zap className="w-4 h-4 inline mr-2" />
                Conseils pour de meilleurs résultats
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Utilisez des noms de fichiers descriptifs</li>
                <li>• Ajoutez des descriptions et tags après l'upload</li>
                <li>• Organisez vos médias par catégories</li>
                <li>• Privilégiez des images de haute qualité (min. 1200px de largeur)</li>
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowUploadDialog(false)}>
              Fermer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog Édition */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Modifier le média</DialogTitle>
            <DialogDescription>
              Optimisez votre média pour un meilleur référencement
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input
                id="title"
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                placeholder="Titre descriptif du média"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Catégorie</Label>
              <Select 
                value={editForm.category} 
                onValueChange={(value) => setEditForm({ ...editForm, category: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(cat => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.icon} {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="altText">Texte alternatif</Label>
              <Input
                id="altText"
                value={editForm.altText}
                onChange={(e) => setEditForm({ ...editForm, altText: e.target.value })}
                placeholder="Description pour l'accessibilité"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                placeholder="Description détaillée du contenu"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (séparés par des virgules)</Label>
              <Input
                id="tags"
                value={editForm.tags}
                onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                placeholder="restaurant, équipe, cuisine, service..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Annuler
            </Button>
            <Button onClick={handleEditAsset}>
              Sauvegarder
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
