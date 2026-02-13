import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { PawPrint } from 'lucide-react';
import PetForm, { PetFormData } from '@/components/PetForm';

const RegisterPet = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: PetFormData) => {
    if (!user) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from('pets').insert({
        user_id: user.id,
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
        image_url: data.image_url || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800',
      });

      if (error) throw error;

      toast.success('Pet cadastrado com sucesso!', {
        description: 'Seu anúncio foi publicado.',
      });
      navigate('/pets');
    } catch (error: any) {
      toast.error('Erro ao cadastrar pet', {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-muted/20">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-primary/10 mb-4">
              <PawPrint className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              Faça login para cadastrar um pet
            </h2>
            <p className="text-muted-foreground mb-6">
              Você precisa estar logado para criar um anúncio.
            </p>
            <Button variant="hero" onClick={() => navigate('/auth')}>
              Entrar / Criar Conta
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <main className="flex-1 py-10">
        <div className="container max-w-3xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-primary/10 mb-4">
              <PawPrint className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
              Cadastrar Pet
            </h1>
            <p className="text-muted-foreground">
              Preencha as informações do pet para criar o anúncio
            </p>
          </div>

          <PetForm
            userId={user.id}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel="Cadastrar Pet"
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default RegisterPet;
