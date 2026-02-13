import { Link } from 'react-router-dom';
import { Pet, speciesLabels, statusLabels, genderLabels } from '@/types/pet';
import { Badge } from '@/components/ui/badge';
import { MapPin, Weight, Calendar } from 'lucide-react';

interface PetCardProps {
  pet: Pet;
}

const PetCard = ({ pet }: PetCardProps) => {
  return (
    <Link to={`/pet/${pet.id}`} className="group block">
      <article className="bg-card rounded-2xl overflow-hidden card-shadow transition-all duration-300 hover:card-shadow-hover hover:-translate-y-1">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={pet.imageUrl}
            alt={pet.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute top-3 left-3">
            <Badge
              className={`${
                pet.status === 'adoption'
                  ? 'bg-secondary text-secondary-foreground'
                  : 'bg-accent text-accent-foreground'
              } font-semibold shadow-md`}
            >
              {statusLabels[pet.status]}
            </Badge>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        
        <div className="p-5">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                {pet.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {pet.breed} • {genderLabels[pet.gender]}
              </p>
            </div>
            <Badge variant="outline" className="shrink-0">
              {speciesLabels[pet.species]}
            </Badge>
          </div>
          
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              {pet.age}
            </span>
            <span className="flex items-center gap-1.5">
              <Weight className="h-4 w-4 text-primary" />
              {pet.weight} kg
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-primary" />
              {pet.location}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default PetCard;
