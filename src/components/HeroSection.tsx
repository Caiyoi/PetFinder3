import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart, Search, PawPrint } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden hero-gradient">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-secondary/10 blur-3xl" />
      </div>
      
      <div className="container relative py-20 md:py-32">
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-primary/10 text-primary animate-fade-in">
            <PawPrint className="h-4 w-4" />
            <span className="text-sm font-medium">Encontre seu novo melhor amigo</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Conectando <span className="text-gradient">pets</span> a lares cheios de{' '}
            <span className="text-gradient">amor</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Ajudamos animais a encontrarem famílias amorosas e reunimos pets perdidos 
            com seus donos. Faça parte dessa rede de carinho!
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/pets?status=adoption">
              <Button variant="hero" size="xl" className="gap-2 w-full sm:w-auto">
                <Heart className="h-5 w-5" />
                Quero Adotar
              </Button>
            </Link>
            <Link to="/pets?status=lost">
              <Button variant="hero-outline" size="xl" className="gap-2 w-full sm:w-auto">
                <Search className="h-5 w-5" />
                Buscar Perdidos
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20 animate-fade-in" style={{ animationDelay: '0.4s' }}>
          {[
            { value: '500+', label: 'Pets Adotados' },
            { value: '150+', label: 'Reencontros' },
            { value: '50+', label: 'Cidades' },
            { value: '1000+', label: 'Voluntários' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center p-6 rounded-2xl bg-card card-shadow"
            >
              <span className="text-3xl md:text-4xl font-extrabold text-primary">{stat.value}</span>
              <span className="text-sm text-muted-foreground mt-1">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
