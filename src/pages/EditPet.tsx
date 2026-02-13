import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import PetForm, { PetFormData } from '@/components/PetForm';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Pet } from '@/types/pet';

const EditPet = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [pet, setPet] = useState<Pet | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchPet = async () => {
            if (!id || !user) return;

            try {
                const { data, error } = await supabase
                    .from('pets')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) throw error;

                if (data.user_id !== user.id) {
                    toast.error('Você não tem permissão para editar este pet');
                    navigate('/pets');
                    return;
                }

                const petData: Pet = {
                    id: data.id,
                    name: data.name,
                    species: data.species,
                    breed: data.breed,
                    age: data.age,
                    weight: Number(data.weight),
                    gender: data.gender,
                    size: data.size,
                    status: data.status,
                    description: data.description,
                    imageUrl: data.image_url,
                    location: data.location,
                    vaccines: data.vaccines || [],
                    isNeutered: data.is_neutered,
                    createdAt: data.created_at,
                    contactPhone: data.contact_phone,
                    contactEmail: data.contact_email,
                };

                setPet(petData);
            } catch (error: any) {
                toast.error('Erro ao carregar pet', { description: error.message });
                navigate('/pets');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPet();
    }, [id, user, navigate]);

    const handleSubmit = async (data: PetFormData) => {
        if (!user || !id) return;
        setIsSubmitting(true);

        try {
            const { error } = await supabase
                .from('pets')
                .update({
                    name: data.name,
                    species: data.species,
                    breed: data.breed,
                    age: data.age,
                    weight: data.weight,
                    gender: data.gender,
                    size: data.size,
                    status: data.status,
                    description: data.description,
                    location: data.location,
                    contact_phone: data.contact_phone ?? null,
                    contact_email: data.contact_email ?? null,
                    vaccines: data.vaccines,
                    is_neutered: data.is_neutered,
                    image_url: data.image_url,
                })
                .eq('id', id);

            if (error) throw error;

            toast.success('Pet atualizado com sucesso!');
            navigate(`/pet/${id}`);
        } catch (error: any) {
            toast.error('Erro ao atualizar pet', { description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col bg-muted/20">
                <Header />
                <main className="flex-1 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </main>
                <Footer />
            </div>
        );
    }

    if (!pet || !user) return null;

    return (
        <div className="min-h-screen flex flex-col bg-muted/20">
            <Header />
            <main className="flex-1 py-10">
                <div className="container max-w-3xl">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
                            Editar Pet
                        </h1>
                        <p className="text-muted-foreground">
                            Atualize as informações do seu pet
                        </p>
                    </div>
                    <PetForm
                        initialData={{
                            ...pet,
                            is_neutered: pet.isNeutered,
                            image_url: pet.imageUrl,
                            contact_phone: pet.contactPhone,
                            contact_email: pet.contactEmail,
                        }}
                        userId={user.id}
                        onSubmit={handleSubmit}
                        isSubmitting={isSubmitting}
                        submitLabel="Salvar Alterações"
                    />
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default EditPet;
