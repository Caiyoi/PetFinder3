import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  Pet,
  PetStatus,
  PetSpecies,
  PetSize,
  PetGender,
  statusLabels,
  speciesLabels,
  sizeLabels,
  genderLabels,
} from '@/types/pet';
import { Plus, X } from 'lucide-react';
import PetImageUpload from '@/components/PetImageUpload';

export const petSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório').max(100, 'Nome muito longo'),
  species: z.enum(['dog', 'cat', 'bird', 'rabbit', 'other'], { required_error: 'Espécie é obrigatória' }),
  breed: z.string().trim().min(1, 'Raça é obrigatória').max(100, 'Raça muito longa'),
  age: z.string().trim().min(1, 'Idade é obrigatória').max(50, 'Idade muito longa'),
  weight: z.number({ invalid_type_error: 'Peso inválido' }).positive('Peso deve ser positivo').max(500, 'Peso muito alto'),
  gender: z.enum(['male', 'female'], { required_error: 'Sexo é obrigatório' }),
  size: z.enum(['small', 'medium', 'large'], { required_error: 'Porte é obrigatório' }),
  status: z.enum(['adoption', 'lost', 'adopted', 'found'], { required_error: 'Status é obrigatório' }),
  description: z.string().trim().min(10, 'Descrição deve ter pelo menos 10 caracteres').max(2000, 'Descrição muito longa'),
  location: z.string().trim().min(3, 'Localização deve ter pelo menos 3 caracteres').max(200, 'Localização muito longa'),
  contact_phone: z.string().regex(/^\+?[\d\s\-()]+$/, 'Telefone inválido').max(30).nullable().optional(),
  contact_email: z.string().email('Email inválido').max(255).nullable().optional(),
});

export type PetFormData = z.infer<typeof petSchema> & {
  vaccines: { name: string; date: string; applied: boolean }[];
  is_neutered: boolean;
  image_url: string;
};

interface PetFormProps {
  initialData?: Partial<PetFormData>;
  userId: string;
  onSubmit: (data: PetFormData) => Promise<void>;
  isSubmitting: boolean;
  submitLabel: string;
}

const PetForm = ({ initialData, userId, onSubmit, isSubmitting, submitLabel }: PetFormProps) => {
  const [vaccines, setVaccines] = useState<string[]>(
    initialData?.vaccines?.map(v => v.name) || []
  );
  const [newVaccine, setNewVaccine] = useState('');
  const [imageUrl, setImageUrl] = useState(initialData?.image_url || '');

  const handleAddVaccine = () => {
    if (newVaccine.trim()) {
      setVaccines([...vaccines, newVaccine.trim()]);
      setNewVaccine('');
    }
  };

  const handleRemoveVaccine = (index: number) => {
    setVaccines(vaccines.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const phoneVal = (formData.get('phone') as string) || null;
    const emailVal = (formData.get('email') as string) || null;

    const parseResult = petSchema.safeParse({
      name: formData.get('name'),
      species: formData.get('species'),
      breed: formData.get('breed'),
      age: formData.get('age'),
      weight: parseFloat(formData.get('weight') as string),
      gender: formData.get('gender'),
      size: formData.get('size'),
      status: formData.get('status'),
      description: formData.get('description'),
      location: formData.get('location'),
      contact_phone: phoneVal || undefined,
      contact_email: emailVal || undefined,
    });

    if (!parseResult.success) {
      const firstError = parseResult.error.errors[0];
      toast.error('Dados inválidos', { description: firstError.message });
      return;
    }

    const validated = parseResult.data;

    const vaccinesData = vaccines.map((name) => ({
      name: name.slice(0, 100),
      date: '',
      applied: true,
    }));

    await onSubmit({
      ...validated,
      vaccines: vaccinesData,
      is_neutered: formData.get('isNeutered') === 'on',
      image_url: imageUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-3xl p-8 card-shadow">
      {/* Photo Upload */}
      <div className="mb-8">
        <Label className="text-base font-bold mb-4 block">Foto do Pet</Label>
        <PetImageUpload 
          userId={userId} 
          onImageUploaded={setImageUrl} 
          currentImageUrl={imageUrl}
        />
      </div>

      {/* Status */}
      <div className="mb-8">
        <Label className="text-base font-bold mb-4 block">
          Tipo de Anúncio *
        </Label>
        <div className="grid grid-cols-2 gap-4">
          {(['adoption', 'lost'] as const).map((status) => (
            <label
              key={status}
              className="flex items-center justify-center p-4 rounded-xl border-2 border-border cursor-pointer transition-all hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary/5"
            >
              <input 
                type="radio" 
                name="status" 
                value={status} 
                className="sr-only" 
                required 
                defaultChecked={initialData?.status === status}
              />
              <span className="font-semibold">{statusLabels[status]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <Label htmlFor="name" className="text-base font-semibold mb-2 block">Nome do Pet *</Label>
          <Input 
            id="name" 
            name="name" 
            placeholder="Ex: Thor" 
            className="h-12 rounded-xl" 
            required 
            defaultValue={initialData?.name}
          />
        </div>
        <div>
          <Label htmlFor="breed" className="text-base font-semibold mb-2 block">Raça *</Label>
          <Input 
            id="breed" 
            name="breed" 
            placeholder="Ex: Golden Retriever" 
            className="h-12 rounded-xl" 
            required 
            defaultValue={initialData?.breed}
          />
        </div>
      </div>

      {/* Species & Gender */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <Label className="text-base font-semibold mb-3 block">Espécie *</Label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(speciesLabels) as PetSpecies[]).map((species) => (
              <label key={species} className="flex items-center px-4 py-2 rounded-full border-2 border-border cursor-pointer transition-all hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground">
                <input 
                  type="radio" 
                  name="species" 
                  value={species} 
                  className="sr-only" 
                  required 
                  defaultChecked={initialData?.species === species}
                />
                <span className="text-sm font-medium">{speciesLabels[species]}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <Label className="text-base font-semibold mb-3 block">Sexo *</Label>
          <div className="flex gap-2">
            {(Object.keys(genderLabels) as PetGender[]).map((gender) => (
              <label key={gender} className="flex-1 flex items-center justify-center px-4 py-2 rounded-full border-2 border-border cursor-pointer transition-all hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground">
                <input 
                  type="radio" 
                  name="gender" 
                  value={gender} 
                  className="sr-only" 
                  required 
                  defaultChecked={initialData?.gender === gender}
                />
                <span className="text-sm font-medium">{genderLabels[gender]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Age, Weight, Size */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div>
          <Label htmlFor="age" className="text-base font-semibold mb-2 block">Idade *</Label>
          <Input 
            id="age" 
            name="age" 
            placeholder="Ex: 2 anos" 
            className="h-12 rounded-xl" 
            required 
            defaultValue={initialData?.age}
          />
        </div>
        <div>
          <Label htmlFor="weight" className="text-base font-semibold mb-2 block">Peso (kg) *</Label>
          <Input 
            id="weight" 
            name="weight" 
            type="number" 
            step="0.1" 
            placeholder="Ex: 12.5" 
            className="h-12 rounded-xl" 
            required 
            defaultValue={initialData?.weight}
          />
        </div>
        <div>
          <Label className="text-base font-semibold mb-3 block">Porte *</Label>
          <div className="flex gap-2">
            {(Object.keys(sizeLabels) as PetSize[]).map((size) => (
              <label key={size} className="flex-1 flex items-center justify-center px-3 py-2 rounded-lg border-2 border-border cursor-pointer transition-all hover:border-primary has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                <input 
                  type="radio" 
                  name="size" 
                  value={size} 
                  className="sr-only" 
                  required 
                  defaultChecked={initialData?.size === size}
                />
                <span className="font-medium">{sizeLabels[size]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="mb-8">
        <Label htmlFor="location" className="text-base font-semibold mb-2 block">Localização *</Label>
        <Input 
          id="location" 
          name="location" 
          placeholder="Ex: São Paulo, SP - Vila Mariana" 
          className="h-12 rounded-xl" 
          required 
          defaultValue={initialData?.location}
        />
      </div>

      {/* Description */}
      <div className="mb-8">
        <Label htmlFor="description" className="text-base font-semibold mb-2 block">Descrição *</Label>
        <Textarea 
          id="description" 
          name="description" 
          placeholder="Descreva o pet: personalidade, história, características especiais..." 
          className="min-h-32 rounded-xl resize-none" 
          required 
          defaultValue={initialData?.description}
        />
      </div>

      {/* Vaccines */}
      <div className="mb-8">
        <Label className="text-base font-semibold mb-3 block">Vacinas Aplicadas</Label>
        <div className="flex gap-2 mb-3">
          <Input
            value={newVaccine}
            onChange={(e) => setNewVaccine(e.target.value)}
            placeholder="Nome da vacina"
            className="h-12 rounded-xl"
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVaccine())}
          />
          <Button type="button" variant="outline" size="icon" className="h-12 w-12 shrink-0 rounded-xl" onClick={handleAddVaccine}>
            <Plus className="h-5 w-5" />
          </Button>
        </div>
        {vaccines.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {vaccines.map((vaccine, index) => (
              <span key={index} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-medium">
                {vaccine}
                <button type="button" onClick={() => handleRemoveVaccine(index)} className="hover:text-destructive">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhuma vacina adicionada.</p>
        )}
      </div>

      {/* Neutered */}
      <div className="mb-8">
        <label className="flex items-center gap-3 cursor-pointer">
          <input 
            type="checkbox" 
            name="isNeutered" 
            className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
            defaultChecked={initialData?.is_neutered}
          />
          <span className="font-medium">O pet é castrado(a)</span>
        </label>
      </div>

      {/* Contact */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <Label htmlFor="phone" className="text-base font-semibold mb-2 block">Telefone *</Label>
          <Input 
            id="phone" 
            name="phone" 
            type="tel" 
            placeholder="(11) 99999-9999" 
            className="h-12 rounded-xl" 
            required 
            defaultValue={initialData?.contact_phone || ''}
          />
        </div>
        <div>
          <Label htmlFor="email" className="text-base font-semibold mb-2 block">Email</Label>
          <Input 
            id="email" 
            name="email" 
            type="email" 
            placeholder="seu@email.com" 
            className="h-12 rounded-xl" 
            defaultValue={initialData?.contact_email || ''}
          />
        </div>
      </div>

      {/* Submit */}
      <Button type="submit" variant="hero" size="xl" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? 'Salvando...' : submitLabel}
      </Button>
    </form>
  );
};

export default PetForm;
