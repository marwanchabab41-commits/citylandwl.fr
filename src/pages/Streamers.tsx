import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Twitch, Youtube, Twitter, Users } from 'lucide-react';

const streamers = [
  {
    name: 'StreamerGTA',
    platform: 'Twitch',
    followers: '15.2K',
    description: 'Streamer officiel cityland - RP quotidien',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=StreamerGTA',
    links: {
      twitch: 'https://twitch.tv',
      twitter: 'https://twitter.com',
    },
    isLive: true,
  },
  {
    name: 'RPMaster',
    platform: 'Twitch',
    followers: '8.5K',
    description: 'Membre du SASP - Roleplay policier',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=RPMaster',
    links: {
      twitch: 'https://twitch.tv',
      youtube: 'https://youtube.com',
    },
    isLive: false,
  },
  {
    name: 'CityLifeRP',
    platform: 'YouTube',
    followers: '22.1K',
    description: 'Vidéos RP et moments épiques',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CityLifeRP',
    links: {
      youtube: 'https://youtube.com',
      twitter: 'https://twitter.com',
    },
    isLive: false,
  },
  {
    name: 'GangsterVibes',
    platform: 'Twitch',
    followers: '5.8K',
    description: 'Chef de gang - RP criminel intense',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=GangsterVibes',
    links: {
      twitch: 'https://twitch.tv',
    },
    isLive: true,
  },
  {
    name: 'EMSAngel',
    platform: 'Twitch',
    followers: '3.2K',
    description: 'Médecin au SAMC - Sauver des vies en RP',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=EMSAngel',
    links: {
      twitch: 'https://twitch.tv',
      twitter: 'https://twitter.com',
    },
    isLive: false,
  },
  {
    name: 'MayorOfCity',
    platform: 'YouTube',
    followers: '12.4K',
    description: 'Gouverneur - Politics RP',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MayorOfCity',
    links: {
      youtube: 'https://youtube.com',
    },
    isLive: false,
  },
];

const Streamers = () => {
  return (
    <Layout>
      <div className="w-full max-w-6xl mx-auto p-5 mt-20">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Nos Streamers Partenaires
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Découvrez les créateurs de contenu qui font vivre cityland au quotidien.
            Suivez-les pour ne rien rater de l'action !
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {streamers.map((streamer) => (
            <Card 
              key={streamer.name}
              className="bg-card/80 backdrop-blur-sm border-border hover:border-primary/50 transition-all duration-300 hover:scale-[1.02]"
            >
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="relative">
                  <img
                    src={streamer.avatar}
                    alt={streamer.name}
                    className="w-16 h-16 rounded-full bg-muted"
                  />
                  {streamer.isLive && (
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-card animate-pulse" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{streamer.name}</CardTitle>
                    {streamer.isLive && (
                      <Badge variant="destructive" className="text-xs">
                        LIVE
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    {streamer.platform === 'Twitch' ? (
                      <Twitch className="w-4 h-4" />
                    ) : (
                      <Youtube className="w-4 h-4" />
                    )}
                    <span>{streamer.platform}</span>
                    <span>•</span>
                    <Users className="w-4 h-4" />
                    <span>{streamer.followers}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/80 text-sm mb-4">
                  {streamer.description}
                </p>
                <div className="flex gap-2">
                  {streamer.links.twitch && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.open(streamer.links.twitch, '_blank')}
                    >
                      <Twitch className="w-4 h-4 mr-2" />
                      Twitch
                    </Button>
                  )}
                  {streamer.links.youtube && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.open(streamer.links.youtube, '_blank')}
                    >
                      <Youtube className="w-4 h-4 mr-2" />
                      YouTube
                    </Button>
                  )}
                  {streamer.links.twitter && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.open(streamer.links.twitter, '_blank')}
                    >
                      <Twitter className="w-4 h-4 mr-2" />
                      Twitter
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Card className="bg-primary/20 border-primary/30 inline-block p-6">
            <h3 className="text-xl font-semibold mb-2">Devenir Streamer Partenaire</h3>
            <p className="text-muted-foreground mb-4 max-w-md">
              Tu streames régulièrement sur cityland ? Rejoins notre programme partenaire !
            </p>
            <Button 
              className="bg-primary hover:bg-primary/80"
              onClick={() => window.open('https://discord.gg/56SWvhqXuE', '_blank')}
            >
              Postuler sur Discord
            </Button>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Streamers;
