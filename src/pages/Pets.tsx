import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PetCard from '@/components/PetCard';
import PetFilters from '@/components/PetFilters';
import { supabase } from '@/integrations/supabase/client';
import { Pet, PetStatus, PetSpecies } from '@/types/pet';
import { PawPrint, Loader2 } from 'lucide-react';

const Pets = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = (searchParams.get('status') as PetStatus | 'all') || 'all';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<PetStatus | 'all'>(initialStatus);
  const [selectedSpecies, setSelectedSpecies] = useState<PetSpecies | 'all'>('all');

  const { data: pets = [], isLoading } = useQuery({
    queryKey: ['pets'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map((row: any): Pet => ({
        id: row.id,
        name: row.name,
        species: row.species,
        breed: row.breed,
        age: row.age,
        weight: Number(row.weight),
        gender: row.gender,
        size: row.size,
        status: row.status,
        description: row.description,
        imageUrl: row.image_url || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
        location: row.location,
        vaccines: (row.vaccines as any[]) || [],
        isNeutered: row.is_neutered,
        createdAt: row.created_at,
        contactPhone: row.contact_phone,
        contactEmail: row.contact_email,
      }));
    },
  });

  const handleStatusChange = (status: PetStatus | 'all') => {
    setSelectedStatus(status);
    if (status === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', status);
    }
    setSearchParams(searchParams);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedStatus('all');
    setSelectedSpecies('all');
    setSearchParams({});
  };

  const filteredPets = useMemo(() => {
    return pets.filter((pet) => {
      // Hide adopted/found pets from listing
      if (pet.status === 'adopted' || pet.status === 'found') return false;

      const matchesSearch =
        searchTerm === '' ||
        pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pet.location.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || pet.status === selectedStatus;
      const matchesSpecies = selectedSpecies === 'all' || pet.species === selectedSpecies;

      return matchesSearch && matchesStatus && matchesSpecies;
    });
  }, [pets, searchTerm, selectedStatus, selectedSpecies]);

  const getPageTitle = () => {
    if (selectedStatus === 'adoption') return 'Pets para Adoção';
    if (selectedStatus === 'lost') return 'Pets Perdidos';
    return 'Todos os Pets';
  };

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <main className="flex-1 py-10">
        <div className="container">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
              {getPageTitle()}
            </h1>
            <p className="text-muted-foreground">
              {isLoading ? 'Carregando...' : `${filteredPets.length} ${filteredPets.length === 1 ? 'pet encontrado' : 'pets encontrados'}`}
            </p>
          </div>

          <PetFilters
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedStatus={selectedStatus}
            onStatusChange={handleStatusChange}
            selectedSpecies={selectedSpecies}
            onSpeciesChange={setSelectedSpecies}
            onClearFilters={handleClearFilters}
          />

          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : filteredPets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPets.map((pet, index) => (
                <div key={pet.id} className="animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
                  <PetCard pet={pet} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="p-6 rounded-full bg-muted mb-6">
                <PawPrint className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">
                Nenhum pet encontrado
              </h3>
              <p className="text-muted-foreground max-w-md">
                Tente ajustar os filtros de busca para encontrar o que procura.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pets;
