import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import MetaTags from '@/components/MetaTags';

import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Heart, Search, Shield, Users } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MetaTags />
      <Header />

      <main className="flex-1">
        <HeroSection />


        {/* How it Works */}
        <section className="py-20">
          <div className="container">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-4">
                Como Funciona
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                É simples ajudar ou encontrar seu novo companheiro
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: Search,
                  title: 'Busque',
                  description: 'Procure por pets disponíveis para adoção ou animais perdidos na sua região.',
                  color: 'bg-primary/10 text-primary',
                },
                {
                  icon: Heart,
                  title: 'Conecte',
                  description: 'Entre em contato com os responsáveis e conheça o pet pessoalmente.',
                  color: 'bg-secondary/10 text-secondary',
                },
                {
                  icon: Users,
                  title: 'Adote ou Ajude',
                  description: 'Dê um lar ao pet ou ajude a reunir um animal perdido com sua família.',
                  color: 'bg-accent/10 text-accent',
                },
              ].map((step, index) => (
                <div
                  key={step.title}
                  className="flex flex-col items-center text-center p-8 rounded-2xl bg-card card-shadow animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`p-4 rounded-2xl ${step.color} mb-6`}>
                    <step.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 hero-gradient">
          <div className="container">
            <div className="flex flex-col md:flex-row items-center justify-between gap-8 p-8 md:p-12 rounded-3xl bg-card card-shadow">
              <div className="flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-primary/10">
                  <Shield className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-foreground">
                    Perdeu seu pet?
                  </h3>
                  <p className="text-muted-foreground">
                    Cadastre agora e aumente as chances de encontrá-lo
                  </p>
                </div>
              </div>
              <Link to="/register">
                <Button variant="hero" size="xl">
                  Cadastrar Pet Perdido
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
