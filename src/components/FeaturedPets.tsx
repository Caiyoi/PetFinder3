import { Link } from 'react-router-dom';
import { mockPets } from '@/data/mockPets';
import PetCard from '@/components/PetCard';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const FeaturedPets = () => {
  const featuredPets = mockPets.slice(0, 4);

  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
              Pets em Destaque
            </h2>
            <p className="text-lg text-muted-foreground">
              Conheça alguns dos nossos amiguinhos que estão esperando por você
            </p>
          </div>
          <Link to="/pets">
            <Button variant="outline" className="gap-2">
              Ver todos
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredPets.map((pet, index) => (
            <div
              key={pet.id}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <PetCard pet={pet} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedPets;
