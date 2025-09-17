
'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

interface Position {
  id: string;
  name: string;
  category: string | null;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PositionFormData {
  name: string;
  category: string;
  description: string;
  isActive: boolean;
}

export default function AdminPositionsPage() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [groupedPositions, setGroupedPositions] = useState<Record<string, Position[]>>({});
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [formData, setFormData] = useState<PositionFormData>({
    name: '',
    category: '',
    description: '',
    isActive: true
  });

  const categories = [
    'Restauration',
    'Hôtellerie', 
    'Management',
    'Sécurité',
    'Entretien',
    'Commerce',
    'Animation',
    'Autres'
  ];

  // Charger les positions
  const loadPositions = async () => {
    try {
      const response = await fetch('/api/admin/positions');
      if (response.ok) {
        const data = await response.json();
        setPositions(data.positions);
        setGroupedPositions(data.grouped);
      } else {
        toast.error('Erreur lors du chargement des positions');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPositions();
  }, []);

  // Ouvrir le modal pour créer
  const handleCreate = () => {
    setEditingPosition(null);
    setFormData({
      name: '',
      category: '',
      description: '',
      isActive: true
    });
    setShowModal(true);
  };

  // Ouvrir le modal pour éditer
  const handleEdit = (position: Position) => {
    setEditingPosition(position);
    setFormData({
      name: position.name,
      category: position.category || '',
      description: position.description || '',
      isActive: position.isActive
    });
    setShowModal(true);
  };

  // Sauvegarder (créer ou modifier)
  const handleSave = async () => {
    if (!formData.name.trim() || !formData.category.trim()) {
      toast.error('Le nom et la catégorie sont obligatoires');
      return;
    }

    try {
      const url = editingPosition 
        ? '/api/admin/positions'
        : '/api/admin/positions';
      
      const method = editingPosition ? 'PUT' : 'POST';
      
      const payload = editingPosition 
        ? { id: editingPosition.id, ...formData }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        setShowModal(false);
        loadPositions(); // Recharger les données
      } else {
        toast.error(data.error || 'Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  // Supprimer une position
  const handleDelete = async (position: Position) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la position "${position.name}" ?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/positions?id=${position.id}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        loadPositions();
      } else {
        toast.error(data.error || 'Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  // Basculer le statut actif/inactif
  const toggleActive = async (position: Position) => {
    try {
      const response = await fetch('/api/admin/positions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: position.id,
          isActive: !position.isActive
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(`Position ${position.isActive ? 'désactivée' : 'activée'}`);
        loadPositions();
      } else {
        toast.error(data.error || 'Erreur lors de la mise à jour');
      }
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur de connexion');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Positions</h1>
            <p className="text-gray-600 mt-1">Gérez les postes standardisés du secteur HCR</p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-medium inline-flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nouvelle Position
          </button>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-gray-900">{positions.length}</div>
            <div className="text-sm text-gray-600">Total positions</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-green-600">
              {positions.filter(p => p.isActive).length}
            </div>
            <div className="text-sm text-gray-600">Actives</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-red-600">
              {positions.filter(p => !p.isActive).length}
            </div>
            <div className="text-sm text-gray-600">Inactives</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="text-2xl font-bold text-blue-600">
              {Object.keys(groupedPositions).length}
            </div>
            <div className="text-sm text-gray-600">Catégories</div>
          </div>
        </div>
      </div>

      {/* Liste des positions groupées par catégorie */}
      <div className="space-y-6">
        {Object.entries(groupedPositions).map(([category, categoryPositions]) => (
          <div key={category} className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b bg-gray-50 rounded-t-lg">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <span className="w-3 h-3 rounded-full bg-orange-500 mr-3"></span>
                {category}
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({categoryPositions.length} position{categoryPositions.length > 1 ? 's' : ''})
                </span>
              </h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryPositions.map((position) => (
                  <div
                    key={position.id}
                    className={`border rounded-lg p-4 ${
                      position.isActive 
                        ? 'border-gray-200 bg-white' 
                        : 'border-gray-300 bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className={`font-medium ${
                        position.isActive ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {position.name}
                      </h3>
                      <div className="flex items-center space-x-1">
                        {position.isActive ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>
                    
                    {position.description && (
                      <p className={`text-sm mb-3 ${
                        position.isActive ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {position.description}
                      </p>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-400">
                        Créée le {new Date(position.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggleActive(position)}
                          className={`p-1 rounded text-xs font-medium ${
                            position.isActive
                              ? 'text-red-600 hover:bg-red-50'
                              : 'text-green-600 hover:bg-green-50'
                          }`}
                          title={position.isActive ? 'Désactiver' : 'Activer'}
                        >
                          {position.isActive ? 'Désactiver' : 'Activer'}
                        </button>
                        <button
                          onClick={() => handleEdit(position)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded text-xs font-medium"
                          title="Modifier"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => handleDelete(position)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded text-xs font-medium"
                          title="Supprimer"
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de création/édition */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingPosition ? 'Modifier la Position' : 'Nouvelle Position'}
              </h3>
            </div>
            
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom de la position *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                  placeholder="Ex: Serveur/Serveuse"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Catégorie *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="">Sélectionnez une catégorie</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                  rows={3}
                  placeholder="Description des missions et responsabilités..."
                />
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                  className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Position active
                </label>
              </div>
            </div>
            
            <div className="px-6 py-4 border-t flex justify-end space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-md font-medium"
              >
                {editingPosition ? 'Mettre à jour' : 'Créer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
