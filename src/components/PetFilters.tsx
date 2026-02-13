import { PetStatus, PetSpecies, statusLabels, speciesLabels } from '@/types/pet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, X } from 'lucide-react';

interface PetFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedStatus: PetStatus | 'all';
  onStatusChange: (status: PetStatus | 'all') => void;
  selectedSpecies: PetSpecies | 'all';
  onSpeciesChange: (species: PetSpecies | 'all') => void;
  onClearFilters: () => void;
}

const PetFilters = ({
  searchTerm,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  selectedSpecies,
  onSpeciesChange,
  onClearFilters,
}: PetFiltersProps) => {
  const hasFilters = searchTerm || selectedStatus !== 'all' || selectedSpecies !== 'all';

  return (
    <div className="bg-card rounded-2xl p-6 card-shadow mb-8">
      <div className="flex flex-col gap-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nome, raça ou localização..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-12 h-12 text-base rounded-xl border-2 focus:border-primary"
          />
        </div>

        {/* Status Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Tipo de Busca
          </label>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onStatusChange('all')}
              className="rounded-full"
            >
              Todos
            </Button>
            <Button
              variant={selectedStatus === 'adoption' ? 'adoption' : 'outline'}
              size="sm"
              onClick={() => onStatusChange('adoption')}
              className="rounded-full"
            >
              {statusLabels.adoption}
            </Button>
            <Button
              variant={selectedStatus === 'lost' ? 'lost' : 'outline'}
              size="sm"
              onClick={() => onStatusChange('lost')}
              className="rounded-full"
            >
              {statusLabels.lost}
            </Button>
          </div>
        </div>

        {/* Species Filter */}
        <div>
          <label className="text-sm font-semibold text-foreground mb-3 block">
            Espécie
          </label>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={selectedSpecies === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSpeciesChange('all')}
              className="rounded-full"
            >
              Todas
            </Button>
            {(Object.keys(speciesLabels) as PetSpecies[]).map((species) => (
              <Button
                key={species}
                variant={selectedSpecies === species ? 'default' : 'outline'}
                size="sm"
                onClick={() => onSpeciesChange(species)}
                className="rounded-full"
              >
                {speciesLabels[species]}
              </Button>
            ))}
          </div>
        </div>

        {/* Clear Filters */}
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="self-start text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-2" />
            Limpar filtros
          </Button>
        )}
      </div>
    </div>
  );
};

export default PetFilters;
