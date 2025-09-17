
'use client';

import { useState, useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Check, X, Search, ChevronDown } from 'lucide-react';

interface Position {
  id: string;
  name: string;
  category: string;
  description?: string;
  isActive: boolean;
}

interface PositionMultiSelectorProps {
  label: string;
  selectedPositions: string[];
  onPositionsChange: (positions: string[]) => void;
  maxSelections?: number;
  required?: boolean;
  placeholder?: string;
}

export default function PositionMultiSelector({
  label,
  selectedPositions,
  onPositionsChange,
  maxSelections = 10,
  required = false,
  placeholder = "Rechercher et sélectionner des positions..."
}: PositionMultiSelectorProps) {
  const [positions, setPositions] = useState<Position[]>([]);
  const [filteredPositions, setFilteredPositions] = useState<Position[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Charger les positions
  useEffect(() => {
    const loadPositions = async () => {
      try {
        const response = await fetch('/api/positions');
        const data = await response.json();
        if (data.success && data.positions) {
          const activePositions = data.positions.filter((pos: Position) => pos.isActive);
          setPositions(activePositions);
          setFilteredPositions(activePositions);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des positions:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadPositions();
  }, []);

  // Filtrer les positions selon la recherche
  useEffect(() => {
    if (searchTerm) {
      const filtered = positions.filter(position =>
        position.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        position.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPositions(filtered);
    } else {
      setFilteredPositions(positions);
    }
  }, [searchTerm, positions]);

  // Fermer le dropdown quand on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePositionToggle = (position: Position) => {
    const isSelected = selectedPositions.includes(position.name);
    
    if (isSelected) {
      // Retirer la position
      onPositionsChange(selectedPositions.filter(p => p !== position.name));
    } else {
      // Ajouter la position si on n'a pas atteint la limite
      if (selectedPositions.length < maxSelections) {
        onPositionsChange([...selectedPositions, position.name]);
      }
    }
  };

  const handleRemovePosition = (positionName: string) => {
    onPositionsChange(selectedPositions.filter(p => p !== positionName));
  };

  const handleInputFocus = () => {
    setIsDropdownOpen(true);
  };

  const clearSearch = () => {
    setSearchTerm('');
    inputRef.current?.focus();
  };

  // Grouper les positions par catégorie
  const groupedPositions = filteredPositions.reduce((acc, position) => {
    const category = position.category || 'Autres';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(position);
    return acc;
  }, {} as Record<string, Position[]>);

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>

      {/* Zone de recherche */}
      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            ref={inputRef}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={handleInputFocus}
            placeholder={placeholder}
            className="pl-10 pr-10"
            disabled={isLoading}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <ChevronDown 
              className={`w-4 h-4 text-gray-400 transition-transform ${
                isDropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </div>

        {/* Dropdown des positions */}
        {isDropdownOpen && !isLoading && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-64 overflow-y-auto">
            {Object.keys(groupedPositions).length === 0 ? (
              <div className="p-3 text-sm text-gray-500 text-center">
                Aucune position trouvée
              </div>
            ) : (
              <div className="py-1">
                {Object.entries(groupedPositions).map(([category, categoryPositions]) => (
                  <div key={category}>
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b">
                      {category}
                    </div>
                    {categoryPositions.map((position) => {
                      const isSelected = selectedPositions.includes(position.name);
                      const isDisabled = !isSelected && selectedPositions.length >= maxSelections;

                      return (
                        <button
                          key={position.id}
                          type="button"
                          onClick={() => handlePositionToggle(position)}
                          disabled={isDisabled}
                          className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${
                            isSelected ? 'bg-orange-50 text-orange-700' : ''
                          } ${isDisabled ? 'text-gray-400 cursor-not-allowed' : ''}`}
                        >
                          <div>
                            <div className="font-medium">{position.name}</div>
                            {position.description && (
                              <div className="text-xs text-gray-500 mt-1">
                                {position.description}
                              </div>
                            )}
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-orange-600" />}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Positions sélectionnées */}
      {selectedPositions.length > 0 && (
        <div className="space-y-2">
          <div className="text-sm text-gray-600">
            Positions sélectionnées ({selectedPositions.length}/{maxSelections}) :
          </div>
          <div className="flex flex-wrap gap-2">
            {selectedPositions.map((positionName, index) => (
              <Badge key={index} variant="secondary" className="flex items-center gap-2">
                {positionName}
                <button
                  type="button"
                  onClick={() => handleRemovePosition(positionName)}
                  className="text-gray-500 hover:text-red-500 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Indicateur de limite atteinte */}
      {selectedPositions.length >= maxSelections && (
        <div className="text-sm text-amber-600">
          Limite maximum de {maxSelections} positions atteinte
        </div>
      )}

      {/* Message d'aide */}
      {selectedPositions.length === 0 && required && (
        <div className="text-sm text-gray-500">
          Sélectionnez au moins une position recherchée
        </div>
      )}
    </div>
  );
}
