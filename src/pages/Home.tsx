import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Users, Shield, Gamepad2, MessageCircle } from 'lucide-react';
import fleche from '@/assets/fleche.png';

const features = [
  {
    icon: Users,
    title: 'Communauté Active',
    description: 'Rejoignez des milliers de joueurs passionnés par le roleplay.',
  },
  {
    icon: Shield,
    title: 'Staff Présent',
    description: 'Une équipe de modération active 24/7 pour une expérience optimale.',
  },
  {
    icon: Gamepad2,
    title: 'Contenu Exclusif',
    description: 'Des scripts uniques et des fonctionnalités développées sur mesure.',
  },
  {
    icon: MessageCircle,
    title: 'Immersion Totale',
    description: 'Un univers riche avec de nombreuses factions et métiers.',
  },
];

const Home = () => {
  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-5 relative z-[3]">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Rejoignez l'aventure
            <br />
            Devenez <span className="text-accent">qui vous voulez !</span>
          </h1>
          
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto mb-8">
            cityland est un serveur GTA RP FiveM offrant une expérience roleplay 
            immersive et unique. Créez votre histoire dans notre ville.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <a
              href="https://discord.gg/56SWvhqXuE"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" className="bg-primary hover:bg-primary/80 text-primary-foreground font-bold px-8 py-6 text-lg">
                Nous rejoindre
              </Button>
            </a>
            <a href="fivem://connect/play.cityland.fr">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-accent text-accent hover:bg-accent/20 font-bold px-8 py-6 text-lg"
              >
                Jouer maintenant
              </Button>
            </a>
          </div>
          
          {/* Scroll indicator */}
          <div className="mt-16 animate-bounce">
            <img 
              src={fleche} 
              alt="Scroll down" 
              className="w-8 h-8 mx-auto opacity-70"
            />
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
          {features.map((feature) => (
            <Card 
              key={feature.title}
              className="bg-card/60 backdrop-blur-sm border-border hover:border-primary/50 transition-all duration-300 hover:scale-105"
            >
              <CardContent className="pt-6 text-center">
                <feature.icon className="w-12 h-12 mx-auto mb-4 text-accent" />
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-accent">500+</div>
            <div className="text-muted-foreground">Joueurs actifs</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-accent">50+</div>
            <div className="text-muted-foreground">Métiers</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-accent">24/7</div>
            <div className="text-muted-foreground">Serveur en ligne</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-accent">99%</div>
            <div className="text-muted-foreground">Uptime</div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Home;
