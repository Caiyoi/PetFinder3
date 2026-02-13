export type PetStatus = 'adoption' | 'lost' | 'adopted' | 'found';
export type PetSpecies = 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
export type PetSize = 'small' | 'medium' | 'large';
export type PetGender = 'male' | 'female';

export interface Vaccine {
  name: string;
  date: string;
  applied: boolean;
}

export interface Pet {
  id: string;
  name: string;
  species: PetSpecies;
  breed: string;
  age: string;
  weight: number;
  gender: PetGender;
  size: PetSize;
  status: PetStatus;
  description: string;
  imageUrl: string;
  location: string;
  vaccines: Vaccine[];
  isNeutered: boolean;
  createdAt: string;
  contactPhone?: string;
  contactEmail?: string;
}

export const speciesLabels: Record<PetSpecies, string> = {
  dog: 'Cachorro',
  cat: 'Gato',
  bird: 'Pássaro',
  rabbit: 'Coelho',
  other: 'Outro',
};

export const statusLabels: Record<PetStatus, string> = {
  adoption: 'Para Adoção',
  lost: 'Perdido',
  adopted: 'Adotado',
  found: 'Encontrado',
};

export const sizeLabels: Record<PetSize, string> = {
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
};

export const genderLabels: Record<PetGender, string> = {
  male: 'Macho',
  female: 'Fêmea',
};
