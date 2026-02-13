import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Pet, speciesLabels, statusLabels, sizeLabels, genderLabels, PetSpecies, PetStatus, PetSize, PetGender } from '@/types/pet';
import {
  ArrowLeft, MapPin, Weight, Calendar, Phone, Mail,
  Syringe, Check, X, Heart, Share2, AlertCircle, Loader2, Edit2, MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import MetaTags from '@/components/MetaTags';

const PetDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: pet, isLoading } = useQuery({
    queryKey: ['pet', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .eq('id', id!)
        .single();

      if (error) throw error;

      const row = data as any;
      return {
        id: row.id,
        user_id: row.user_id,
        name: row.name,
        species: row.species as PetSpecies,
        breed: row.breed,
        age: row.age,
        weight: Number(row.weight),
        gender: row.gender as PetGender,
        size: row.size as PetSize,
        status: row.status as PetStatus,
        description: row.description,
        imageUrl: row.image_url || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
        location: row.location,
        vaccines: (row.vaccines as any[]) || [],
        isNeutered: row.is_neutered,
        createdAt: row.created_at,
        contactPhone: row.contact_phone,
        contactEmail: row.contact_email,
      } as Pet & { user_id: string };
    },
    enabled: !!id,
  });

  const resolvePet = useMutation({
    mutationFn: async () => {
      const newStatus = pet?.status === 'adoption' ? 'adopted' : 'found';
      const { error } = await supabase
        .from('pets')
        .update({ status: newStatus })
        .eq('id', id!);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pets'] });
      queryClient.invalidateQueries({ queryKey: ['pet', id] });
      toast.success(pet?.status === 'adoption' ? 'Pet marcado como adotado!' : 'Pet marcado como encontrado!');
    },
    onError: (error: any) => toast.error(error.message),
  });

  const handleContact = () => {
    if (pet?.contactPhone) {
      const message = `Olá! Vi o anúncio do ${pet.name} no PetFinder e gostaria de mais informações.`;
      const url = `https://wa.me/55${pet.contactPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      window.open(url, '_blank');
    } else if (pet?.contactEmail) {
      window.location.href = `mailto:${pet.contactEmail}?subject=Interesse no pet ${pet.name}`;
    } else {
      toast.error('Este pet não possui informações de contato disponíveis.');
    }
  };

  const isOwner = user?.id === pet?.user_id;
  const isResolved = pet?.status === 'adopted' || pet?.status === 'found';

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Pet não encontrado</h1>
            <Link to="/pets"><Button variant="default">Voltar para a lista</Button></Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const appliedVaccines = pet.vaccines.filter((v) => v.applied);
  const pendingVaccines = pet.vaccines.filter((v) => !v.applied);

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <MetaTags
        title={`${pet.name} - ${speciesLabels[pet.species]} para Adoção/Encontrado`}
        description={`Conheça ${pet.name}, um(a) ${speciesLabels[pet.species].toLowerCase()} ${pet.breed} de ${pet.age}. ${pet.description.substring(0, 150)}...`}
        image={pet.imageUrl}
      />
      <Header />
      <main className="flex-1 py-10">
        <div className="container">
          <Link to="/pets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Voltar para a lista
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image */}
            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden card-shadow">
                <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
              </div>
              <Badge className={`absolute top-4 left-4 text-base px-4 py-1.5 ${pet.status === 'adoption' ? 'bg-secondary text-secondary-foreground' : 'bg-accent text-accent-foreground'}`}>
                {statusLabels[pet.status]}
              </Badge>
              {isOwner && (
                <Link to={`/pet/${pet.id}/edit`}>
                  <Button variant="secondary" size="icon" className="absolute top-4 right-4 rounded-full shadow-lg">
                    <Edit2 className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col">
              <div className="bg-card rounded-3xl p-8 card-shadow">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">{pet.name}</h1>
                    <p className="text-lg text-muted-foreground">{pet.breed} • {speciesLabels[pet.species]}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" className="rounded-full"><Share2 className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="rounded-full"><Heart className="h-4 w-4" /></Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {[
                    { icon: Calendar, label: 'Idade', value: pet.age },
                    { icon: Weight, label: 'Peso', value: `${pet.weight} kg` },
                    { label: 'Porte', value: sizeLabels[pet.size] },
                    { label: 'Sexo', value: genderLabels[pet.gender] },
                  ].map((item, index) => (
                    <div key={index} className="p-4 rounded-xl bg-muted/50 text-center">
                      <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                      <p className="font-bold text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/10 mb-6">
                  <MapPin className="h-5 w-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground">Localização</p>
                    <p className="font-semibold text-foreground">{pet.location}</p>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="font-bold text-foreground mb-3">Sobre</h3>
                  <p className="text-muted-foreground leading-relaxed">{pet.description}</p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-bold text-foreground mb-3">Contato</h3>
                  {pet.contactPhone && (
                    <a href={`tel:${pet.contactPhone}`} className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                      <Phone className="h-5 w-5 text-primary" />
                      <span className="font-medium">{pet.contactPhone}</span>
                    </a>
                  )}
                  {pet.contactEmail && (
                    <a href={`mailto:${pet.contactEmail}`} className="flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors">
                      <Mail className="h-5 w-5 text-primary" />
                      <span className="font-medium">{pet.contactEmail}</span>
                    </a>
                  )}
                </div>

                <div className="mt-8">
                  {isResolved ? (
                    <Badge variant="default" className="w-full justify-center py-3 text-base">
                      {pet.status === 'adopted' ? '✅ Adotado' : '✅ Encontrado'}
                    </Badge>
                  ) : isOwner ? (
                    <Button
                      variant={pet.status === 'adoption' ? 'adoption' : 'lost'}
                      size="xl"
                      className="w-full"
                      onClick={() => resolvePet.mutate()}
                      disabled={resolvePet.isPending}
                    >
                      {resolvePet.isPending ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        pet.status === 'adoption' ? 'Marcar como Adotado' : 'Marcar como Encontrado'
                      )}
                    </Button>
                  ) : (
                    <Button
                      variant={pet.status === 'adoption' ? 'adoption' : 'lost'}
                      size="xl"
                      className="w-full gap-2"
                      onClick={handleContact}
                    >
                      <MessageCircle className="h-5 w-5" />
                      {pet.status === 'adoption' ? 'Quero Adotar' : 'Encontrei esse Pet'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div className="bg-card rounded-3xl p-8 card-shadow">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-xl bg-secondary/10"><Syringe className="h-6 w-6 text-secondary" /></div>
                <h3 className="text-xl font-bold text-foreground">Vacinas</h3>
              </div>
              {pet.vaccines.length === 0 ? (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/50">
                  <AlertCircle className="h-5 w-5 text-muted-foreground" />
                  <p className="text-muted-foreground">Nenhuma vacina registrada</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {appliedVaccines.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Aplicadas</p>
                      <div className="space-y-2">
                        {appliedVaccines.map((vaccine, index) => (
                          <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/5 border border-secondary/10">
                            <div className="flex items-center gap-3">
                              <Check className="h-4 w-4 text-secondary" />
                              <span className="font-medium">{vaccine.name}</span>
                            </div>
                            {vaccine.date && <span className="text-sm text-muted-foreground">{new Date(vaccine.date).toLocaleDateString('pt-BR')}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {pendingVaccines.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Pendentes</p>
                      <div className="space-y-2">
                        {pendingVaccines.map((vaccine, index) => (
                          <div key={index} className="flex items-center gap-3 p-3 rounded-xl bg-accent/5 border border-accent/10">
                            <X className="h-4 w-4 text-accent" />
                            <span className="font-medium">{vaccine.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="bg-card rounded-3xl p-8 card-shadow">
              <h3 className="text-xl font-bold text-foreground mb-6">Informações de Saúde</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <span className="text-muted-foreground">Castrado(a)</span>
                  <Badge variant={pet.isNeutered ? 'default' : 'outline'}>{pet.isNeutered ? 'Sim' : 'Não'}</Badge>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <span className="text-muted-foreground">Porte</span>
                  <Badge variant="outline">{sizeLabels[pet.size]}</Badge>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
                  <span className="text-muted-foreground">Cadastrado em</span>
                  <span className="font-medium">{new Date(pet.createdAt).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PetDetail;
