import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { statusLabels } from '@/types/pet';
import { Loader2, PawPrint, Edit2, Trash2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Pet } from '@/types/pet';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const MyPets = () => {
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const { data: pets = [], isLoading } = useQuery({
        queryKey: ['my-pets', user?.id],
        queryFn: async () => {
            if (!user) return [];
            const { data, error } = await supabase
                .from('pets')
                .select('*')
                .eq('user_id', user.id)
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
        enabled: !!user,
    });

    const deletePet = useMutation({
        mutationFn: async (petId: string) => {
            const { error } = await supabase.from('pets').delete().eq('id', petId);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-pets'] });
            toast.success('Pet removido com sucesso');
        },
        onError: (error: any) => toast.error(error.message),
    });

    const resolvePet = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: 'adoption' | 'lost' }) => {
            const newStatus = status === 'adoption' ? 'adopted' : 'found';
            const { error } = await supabase
                .from('pets')
                .update({ status: newStatus })
                .eq('id', id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['my-pets'] });
            toast.success('Status atualizado!');
        },
        onError: (error: any) => toast.error(error.message),
    });

    return (
        <div className="min-h-screen flex flex-col bg-muted/20">
            <Header />
            <main className="flex-1 py-10">
                <div className="container">
                    <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
                                Meus Pets
                            </h1>
                            <p className="text-muted-foreground">Gerencie seus anúncios cadastrados</p>
                        </div>
                        <Link to="/register">
                            <Button variant="hero">Cadastrar Novo Pet</Button>
                        </Link>
                    </div>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : pets.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {pets.map((pet) => (
                                <div key={pet.id} className="bg-card rounded-3xl card-shadow overflow-hidden flex flex-col">
                                    <div className="relative aspect-video">
                                        <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
                                        <Badge className="absolute top-3 left-3">
                                            {statusLabels[pet.status]}
                                        </Badge>
                                    </div>
                                    <div className="p-6 flex-1 flex flex-col">
                                        <div className="mb-4">
                                            <h3 className="text-xl font-bold text-foreground">{pet.name}</h3>
                                            <p className="text-muted-foreground text-sm">{pet.breed}</p>
                                        </div>

                                        <div className="mt-auto space-y-3">
                                            <div className="grid grid-cols-2 gap-2">
                                                <Link to={`/pet/${pet.id}/edit`}>
                                                    <Button variant="outline" className="w-full gap-2">
                                                        <Edit2 className="h-4 w-4" /> Editar
                                                    </Button>
                                                </Link>
                                                <Link to={`/pet/${pet.id}`}>
                                                    <Button variant="secondary" className="w-full gap-2">
                                                        Ver
                                                    </Button>
                                                </Link>
                                            </div>

                                            {(pet.status === 'adoption' || pet.status === 'lost') && (
                                                <Button
                                                    variant="default"
                                                    className="w-full gap-2 bg-green-600 hover:bg-green-700"
                                                    onClick={() => resolvePet.mutate({ id: pet.id, status: pet.status as 'adoption' | 'lost' })}
                                                    disabled={resolvePet.isPending}
                                                >
                                                    <CheckCircle2 className="h-4 w-4" />
                                                    {pet.status === 'adoption' ? 'Marcar como Adotado' : 'Marcar como Encontrado'}
                                                </Button>
                                            )}

                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 gap-2">
                                                        <Trash2 className="h-4 w-4" /> Excluir Anúncio
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Esta ação não pode ser desfeita. Isso excluirá permanentemente o anúncio do pet <strong>{pet.name}</strong>.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => deletePet.mutate(pet.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                            Excluir
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <div className="p-6 rounded-full bg-muted mb-6">
                                <PawPrint className="h-12 w-12 text-muted-foreground" />
                            </div>
                            <h3 className="text-xl font-bold text-foreground mb-2">
                                Você ainda não tem pets cadastrados
                            </h3>
                            <p className="text-muted-foreground max-w-md mb-6">
                                Comece ajudando um pet a encontrar um lar ou reencontrar sua família.
                            </p>
                            <Link to="/register">
                                <Button variant="hero">Cadastrar Primeiro Pet</Button>
                            </Link>
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default MyPets;
