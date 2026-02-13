import { Link } from 'react-router-dom';
import { PawPrint, Heart, Mail, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <PawPrint className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-foreground">
                Pet<span className="text-primary">Finder</span>
              </span>
            </Link>
            <p className="text-muted-foreground max-w-md mb-4">
              Nossa missão é conectar pets a lares cheios de amor e ajudar a reunir 
              animais perdidos com suas famílias.
            </p>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span>Feito com</span>
              <Heart className="h-4 w-4 text-accent fill-accent" />
              <span>para os animais</span>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-bold text-foreground mb-4">Links Rápidos</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/pets?status=adoption" className="text-muted-foreground hover:text-primary transition-colors">
                  Pets para Adoção
                </Link>
              </li>
              <li>
                <Link to="/pets?status=lost" className="text-muted-foreground hover:text-primary transition-colors">
                  Pets Perdidos
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-muted-foreground hover:text-primary transition-colors">
                  Cadastrar Pet
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-foreground mb-4">Contato</h4>
            <ul className="space-y-3">
              <li>
                <a href="mailto:contato@petfinder.com" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Mail className="h-4 w-4" />
                  contato@petfinder.com
                </a>
              </li>
              <li>
                <a href="tel:+5511999999999" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                  <Phone className="h-4 w-4" />
                  (11) 99999-9999
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-10 pt-6 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} PetFinder. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
