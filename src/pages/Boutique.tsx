import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Sparkles, Crown, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

const vipFeatures = [
  'Création de groupes temporaire',
  'Rôle sur le discord et jeu',
  'Poser des props partout',
  'Mettre de la musique partout',
  'Type de propriété unique',
  'Numéro de téléphone custom',
  'Possibilité de faire des tags',
  'Prioritaire dans la queue',
  'Possibilité de sortir votre animal de compagnie',
  'Permet de dépenser plus d\'argent en banque',
  'Skin d\'armes',
  'Couleur de map custom',
  'Couleur voiture caméléon',
  'Possibilité d\'ajuster sa position assise via un gizmo',
  'Les véhicules sont sales deux fois moins vite',
  'Accès à l\'autopilot',
  'Accès à la freecam',
  'Accès prioritaire',
];

const plans = [
  {
    title: 'VIP 1 Mois',
    price: '14.99€',
    period: '/mois',
    originalPrice: null,
    discount: null,
    icon: Star,
    popular: false,
    priceId: 'price_1SjQVRCPerJYa176O1416qmZ',
    productId: 'prod_Tgo7ylcL9nCt5I',
  },
  {
    title: 'VIP 6 Mois',
    price: '79.99€',
    period: '/6mois',
    originalPrice: '119.94€',
    discount: '-33%',
    icon: Sparkles,
    popular: true,
    priceId: 'price_1SjQVTCPerJYa176VT0xNfCd',
    productId: 'prod_Tgo7bXFnLG3mkg',
  },
  {
    title: 'VIP 1 An',
    price: '149.99€',
    period: '/an',
    originalPrice: '179.88€',
    discount: '-17%',
    icon: Crown,
    popular: false,
    priceId: 'price_1SjQVVCPerJYa176nTqprxiU',
    productId: 'prod_Tgo7AwfUHOuVUZ',
  },
];

const Boutique = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<{
    subscribed: boolean;
    product_id: string | null;
    subscription_end: string | null;
  } | null>(null);
  const [checkingSubscription, setCheckingSubscription] = useState(false);

  const callBackendFunction = async <T,>(
    name: string,
    accessToken: string,
    body?: unknown
  ): Promise<T> => {
    const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${name}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
      body: body ? JSON.stringify(body) : JSON.stringify({}),
    });

    const json = await res.json().catch(() => ({}));

    if (!res.ok) {
      const msg = (json && typeof json === 'object' && 'error' in json)
        ? String((json as any).error)
        : `Erreur ${res.status}`;
      throw new Error(msg);
    }

    return json as T;
  };

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('Paiement réussi ! Bienvenue parmi les VIP !');
    } else if (searchParams.get('canceled') === 'true') {
      toast.info('Paiement annulé.');
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      checkSubscription();
    }
  }, [user]);

  const checkSubscription = async () => {
    if (!user) return;

    setCheckingSubscription(true);
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      if (!currentSession) {
        setSubscription(null);
        return;
      }

      const data = await callBackendFunction<{
        subscribed: boolean;
        product_id: string | null;
        subscription_end: string | null;
      }>('check-subscription', currentSession.access_token);

      setSubscription(data);
    } catch (error) {
      console.error('Error checking subscription:', error);
    } finally {
      setCheckingSubscription(false);
    }
  };

  const handleSubscribe = async (priceId: string) => {
    toast.info(
      'Pour vous abonner, veuillez créer un ticket sur notre Discord.',
      {
        duration: 5000,
        action: {
          label: 'Ouvrir Discord',
          onClick: () => window.open('https://discord.gg/56SWvhqXuE', '_blank'),
        },
      }
    );
  };

  const handleManageSubscription = async () => {
    const { data: { session: currentSession } } = await supabase.auth.getSession();
    if (!currentSession) {
      toast.error('Veuillez vous reconnecter pour gérer votre abonnement.');
      return;
    }

    setLoading('portal');
    try {
      const data = await callBackendFunction<{ url?: string; error?: string }>(
        'customer-portal',
        currentSession.access_token
      );

      if (data?.url) {
        window.open(data.url, '_blank');
      } else {
        throw new Error(data?.error || 'Impossible d\'ouvrir le portail');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erreur lors de l\'accès au portail');
    } finally {
      setLoading(null);
    }
  };

  const isCurrentPlan = (productId: string) => {
    return subscription?.subscribed && subscription?.product_id === productId;
  };

  return (
    <Layout>
      <div className="w-full max-w-6xl mx-auto p-5 mt-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Boutique VIP
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Débloquez des avantages exclusifs et soutenez le serveur en devenant VIP.
            Profitez d'une expérience de jeu améliorée !
          </p>
        </div>

        {subscription?.subscribed && (
          <Card className="bg-accent/10 border-accent mb-8">
            <CardContent className="py-4">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-foreground font-semibold">Vous êtes abonné VIP !</p>
                  {subscription.subscription_end && (
                    <p className="text-muted-foreground text-sm">
                      Expire le {new Date(subscription.subscription_end).toLocaleDateString('fr-FR')}
                    </p>
                  )}
                </div>
                <Button
                  variant="outline"
                  onClick={handleManageSubscription}
                  disabled={loading === 'portal'}
                >
                  {loading === 'portal' ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Gérer mon abonnement
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {plans.map((plan) => (
            <Card
              key={plan.title}
              className={`relative bg-card/80 backdrop-blur-sm border-border transition-all duration-300 hover:scale-105 ${
                plan.popular ? 'border-accent ring-2 ring-accent/50' : ''
              } ${isCurrentPlan(plan.productId) ? 'ring-2 ring-primary' : ''}`}
            >
              {plan.popular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground">
                  Populaire
                </Badge>
              )}
              {isCurrentPlan(plan.productId) && (
                <Badge className="absolute -top-3 right-4 bg-primary text-primary-foreground">
                  Votre plan
                </Badge>
              )}
              <CardHeader className="text-center pb-2">
                <plan.icon className={`w-12 h-12 mx-auto mb-4 ${plan.popular ? 'text-accent' : 'text-primary'}`} />
                <CardTitle className="text-2xl">{plan.title}</CardTitle>
                <CardDescription>
                  {plan.originalPrice && (
                    <span className="line-through text-muted-foreground mr-2">
                      {plan.originalPrice}
                    </span>
                  )}
                  {plan.discount && (
                    <Badge variant="destructive" className="mb-2">
                      {plan.discount}
                    </Badge>
                  )}
                </CardDescription>
                <div className="mt-2">
                  <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  className={`w-full font-bold ${
                    plan.popular 
                      ? 'bg-accent hover:bg-accent/80 text-accent-foreground' 
                      : 'bg-primary hover:bg-primary/80'
                  }`}
                  onClick={() => handleSubscribe(plan.priceId)}
                  disabled={loading === plan.priceId || isCurrentPlan(plan.productId)}
                >
                  {loading === plan.priceId ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  {isCurrentPlan(plan.productId) ? 'Plan actuel' : "S'abonner"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features List */}
        <Card className="bg-card/80 backdrop-blur-sm border-border">
          <CardHeader>
            <CardTitle className="text-2xl text-center">
              Avantages VIP inclus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vipFeatures.map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0" />
                  <span className="text-foreground/90 text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Info Section */}
        <div className="mt-8 text-center">
          <Card className="bg-muted/30 border-border inline-block p-6">
            <p className="text-muted-foreground text-sm">
              Les paiements sont sécurisés via Stripe. Pour toute question, contactez-nous sur{' '}
              <a 
                href="https://discord.gg/56SWvhqXuE" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-accent hover:underline"
              >
                Discord
              </a>.
            </p>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Boutique;
