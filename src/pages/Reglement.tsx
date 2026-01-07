import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Globe, 
  MessageSquare, 
  Monitor, 
  AlertTriangle, 
  Shield, 
  Heart, 
  Building, 
  Home, 
  Skull, 
  Ban, 
  Car,
  Gamepad2,
  Users,
  Gavel
} from 'lucide-react';

type ActiveSection = 'home' | 'global' | 'legal' | 'illegal' | 'notionrp';

const categories = [
  {
    id: 'global' as const,
    title: 'Global',
    description: 'Règles Discord, Général/HRP, Important, Véhicules',
    icon: Globe,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
  },
  {
    id: 'legal' as const,
    title: 'Légal',
    description: 'SASP, SAMC, Government, Entreprises, Immobilier, MortRP',
    icon: Shield,
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
  },
  {
    id: 'illegal' as const,
    title: 'Illégal',
    description: 'Règles pour les activités illégales',
    icon: Ban,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
  },
  {
    id: 'notionrp' as const,
    title: 'Notion RP',
    description: 'Concepts et termes du roleplay',
    icon: Gamepad2,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
  },
];

const shortcuts = [
  { id: 'global', label: 'Global', icon: Globe, subsections: [
    { id: 'discord', label: 'Règles Discord' },
    { id: 'general-hrp', label: 'Général/HRP' },
    { id: 'important', label: 'Important' },
    { id: 'vehicules', label: 'Gestion des véhicules' },
  ]},
  { id: 'legal', label: 'Légal', icon: Shield, subsections: [
    { id: 'sasp', label: 'SASP' },
    { id: 'samc', label: 'SAMC' },
    { id: 'government', label: 'Government' },
    { id: 'entreprises', label: 'Entreprises' },
    { id: 'immobilier', label: 'Immobilier' },
    { id: 'mortrp', label: 'MortRP' },
  ]},
  { id: 'illegal', label: 'Illégal', icon: Ban, subsections: [
    { id: 'regles-illegal', label: 'Règles Illégal' },
  ]},
  { id: 'notionrp', label: 'Notion RP', icon: Gamepad2, subsections: [] },
];

const Reglement = () => {
  const [activeSection, setActiveSection] = useState<ActiveSection>('home');

  const renderHomeSection = () => (
    <>
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-4">Règlement</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Dernière modification : 8:00, 10/03/2025
        </p>
      </div>

      {/* Shortcuts Card */}
      <Card className="bg-card/80 backdrop-blur-sm border-border mb-8">
        <CardHeader>
          <CardTitle className="text-xl">Raccourcis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {shortcuts.map((section) => (
              <div key={section.id} className="space-y-2">
                <button
                  onClick={() => setActiveSection(section.id as ActiveSection)}
                  className="flex items-center gap-2 text-accent hover:underline font-semibold"
                >
                  <section.icon className="w-4 h-4" />
                  {section.label}
                </button>
                <ul className="pl-6 space-y-1">
                  {section.subsections.map((sub) => (
                    <li key={sub.id}>
                      <button
                        onClick={() => setActiveSection(section.id as ActiveSection)}
                        className="text-muted-foreground hover:text-foreground text-sm"
                      >
                        {sub.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {categories.map((category) => (
          <Card
            key={category.id}
            className={`relative bg-card/80 backdrop-blur-sm border-border transition-all duration-300 hover:scale-105 cursor-pointer ${category.borderColor} hover:ring-2 hover:ring-accent/50`}
            onClick={() => setActiveSection(category.id)}
          >
            <CardHeader className="text-center pb-2">
              <div className={`w-16 h-16 mx-auto mb-4 rounded-full ${category.bgColor} flex items-center justify-center`}>
                <category.icon className={`w-8 h-8 ${category.color}`} />
              </div>
              <CardTitle className="text-2xl">{category.title}</CardTitle>
              <CardDescription className="text-muted-foreground">
                {category.description}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Preambule */}
      <Card className="bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Préambule</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-foreground/90 text-center max-w-3xl mx-auto">
            Le présent règlement est destiné à organiser la vie et les conditions d'utilisation du serveur cityland. 
            Il est susceptible de subir des modifications à tout moment, elles seront directement prises en compte par vous 
            dès votre première connexion ou prochaine. Le non-respect de ce présent règlement se verra sanctionnable.
          </p>
        </CardContent>
      </Card>
    </>
  );

  const renderSectionHeader = (title: string, icon: React.ReactNode) => (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {icon}
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      </div>
      <button
        onClick={() => setActiveSection('home')}
        className="px-4 py-2 bg-muted hover:bg-muted/80 rounded-md text-sm transition-colors"
      >
        Retour
      </button>
    </div>
  );

  const renderGlobalSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('CHAPITRE I. GLOBAL', <Globe className="w-8 h-8 text-blue-400" />)}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-8">
            {/* Discord Rules */}
            <section id="discord">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Règles Discord
              </h3>
              <ul className="space-y-3">
                {[
                  "Faites preuve de respect envers chaque membre. Tout comportement abusif, insultant ou discriminatoire (harcèlement, intimidation, discours haineux, racisme, homophobie, sexisme, etc.) est strictement interdit.",
                  "Tout partage de contenu illégal, inapproprié ou offensant (images, vidéos, liens, etc.) est prohibé.",
                  "La publicité et le spam, que ce soit dans les salons ou en messages privés, ne sont pas autorisés sans accord préalable.",
                  "Ne partagez jamais d'informations personnelles (les vôtres ou celles d'autrui) sans consentement explicite.",
                  "Les publicités pour d'autres serveurs ou services externes sont interdites.",
                  "Chaque canal a un but précis : utilisez-les à bon escient et évitez le hors-sujet.",
                  "Les propos vulgaires, insultants ou déplacés ne seront pas tolérés.",
                  "Les modérateurs ont le dernier mot en cas de litige. Si un problème survient, contactez un administrateur.",
                  "Les règles peuvent être mises à jour à tout moment. Il est de votre responsabilité de vous tenir informé des éventuelles modifications.",
                  "Tout non-respect des règles peut entraîner des avertissements, des sanctions temporaires ou un bannissement définitif, selon la gravité de l'infraction.",
                  "Si vous avez une question ou un problème, utilisez le système de tickets pour contacter l'équipe de modération."
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5 shrink-0">{i + 1}</Badge>
                    <span className="text-foreground/90">{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* General HRP */}
            <section id="general-hrp">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                Général/HRP
              </h3>
              <ul className="space-y-3">
                {[
                  "Faites preuve de respect envers chaque membre. Tout comportement abusif, insultant ou discriminatoire est strictement interdit.",
                  "Interdictions spécifiques : Suppression ou modification d'éléments du jeu, utilisation de viseurs externes, effets modifiés, modification du FOV, scripts donnant un avantage.",
                  "Toute utilisation de ces modifications est strictement interdite et pourra entraîner des sanctions immédiates.",
                  "Aucun remboursement pour : pertes lors d'un reboot, erreurs de virement, pertes de biens illégaux en cas de coma, inactivité prolongée, vols ou trahisons.",
                  "Nous nous réservons le droit de refuser toute demande de remboursement selon les circonstances.",
                  "Vous êtes libre de streamer, mais TrashTalk, utilisation d'infos HRP via le chat, diffusion des interadmin et dénigrement sont interdits.",
                  "Le wipe consiste à réinitialiser totalement votre personnage avec une nouvelle histoire.",
                  "Aucun transfert de biens entre personnages. Un wipe est impossible si votre compte est en négatif.",
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-0.5 shrink-0">{i + 1}</Badge>
                    <span className="text-foreground/90">{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Important */}
            <section id="important">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Important
              </h3>
              <ul className="space-y-3">
                {[
                  "Aucun propos haineux : racisme, xénophobie, homophobie ou discours incitant à la haine est strictement interdit.",
                  "Aucun contenu inapproprié : images ou contenus à caractère religieux, sexuel, haineux ou discriminatoire.",
                  "Personnages mineurs interdits : Tous les personnages doivent avoir au moins 21 ans.",
                  "Vocal externe interdit : L'utilisation de Discord pour le RP est interdite.",
                  "Streamhack interdit : Il est interdit de regarder un stream en jouant pour en tirer un avantage.",
                  "RP sexuel interdit : Toute forme de RP à caractère sexuel est prohibée.",
                  "Exploitation de bugs et glitchs interdite.",
                  "Aucune transaction d'argent réel.",
                  "Trash corps interdit : Il est interdit d'abuser du corps d'un joueur en coma.",
                  "Aucune communication en coma - pas de micro ni de chat /me pour communiquer.",
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Badge variant="destructive" className="mt-0.5 shrink-0">{i + 1}</Badge>
                    <span className="text-foreground/90">{rule}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Vehicles */}
            <section id="vehicules">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Car className="w-5 h-5" />
                Gestion des Véhicules
              </h3>
              <p className="text-foreground/90">
                Le serveur dispose de plusieurs systèmes de gestion des véhicules pour garantir un usage organisé et réaliste.
                Respectez les règles de conduite et les limitations de vitesse en ville.
              </p>
            </section>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );

  const renderLegalSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('CHAPITRE II. LÉGAL', <Shield className="w-8 h-8 text-green-400" />)}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-8">
            <section id="sasp">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5" />
                SASP (San Andreas State Police)
              </h3>
              <p className="text-foreground/90">
                Les membres du SASP doivent respecter les procédures d'arrestation, de contrôle et d'intervention.
                La corruption modérée est autorisée mais doit rester réaliste.
              </p>
            </section>

            <section id="samc">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5" />
                SAMC (San Andreas Medical Center)
              </h3>
              <p className="text-foreground/90">
                Les EMS doivent soigner tous les patients sans discrimination.
                Le matériel médical ne doit être utilisé qu'en service.
              </p>
            </section>

            <section id="government">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Building className="w-5 h-5" />
                Government
              </h3>
              <p className="text-foreground/90">
                Les membres du gouvernement représentent l'autorité de l'État.
                Ils doivent agir avec professionnalisme et intégrité.
              </p>
            </section>

            <section id="entreprises">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Entreprises
              </h3>
              <p className="text-foreground/90">
                Les entreprises doivent respecter les lois et réglementations en vigueur.
                Les employés représentent leur entreprise en tout temps.
              </p>
            </section>

            <section id="immobilier">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Home className="w-5 h-5" />
                Immobilier
              </h3>
              <p className="text-foreground/90">
                Les propriétés doivent être renouvelées régulièrement pour éviter la perte.
                Le squattage de propriétés abandonnées est possible sous certaines conditions RP.
              </p>
            </section>

            <section id="mortrp">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Skull className="w-5 h-5" />
                MortRP
              </h3>
              <p className="text-foreground/90">
                La mort RP est définitive et entraîne un wipe du personnage.
                Elle doit être validée par le staff selon des critères précis.
              </p>
            </section>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );

  const renderIllegalSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('CHAPITRE III. ILLÉGAL', <Ban className="w-8 h-8 text-red-400" />)}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            <section id="regles-illegal">
              <h3 className="text-xl font-semibold text-accent mb-4">Règles Illégal</h3>
              <ul className="space-y-3">
                {[
                  "Les braquages nécessitent un minimum de joueurs selon le lieu.",
                  "Respectez les délais de cooldown entre les activités criminelles.",
                  "Les prises d'otages doivent avoir un objectif RP clair.",
                  "Les guerres de gangs doivent être déclarées et avoir une raison RP.",
                  "Pas plus de 4 personnes par braquage.",
                  "La vente de drogue doit se faire de manière discrète et réaliste.",
                  "Les organisations criminelles doivent avoir une hiérarchie claire.",
                ].map((rule, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <Badge variant="destructive" className="mt-0.5 shrink-0">{i + 1}</Badge>
                    <span className="text-foreground/90">{rule}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );

  const renderNotionRPSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('CHAPITRE IV. NOTION RP', <Gamepad2 className="w-8 h-8 text-purple-400" />)}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { term: "Metagaming", desc: "Utiliser des informations hors-jeu en jeu (ex: lire un stream)" },
                { term: "Powergaming", desc: "Forcer des actions irréalistes sur d'autres joueurs" },
                { term: "Fail RP", desc: "Actions non réalistes (ex: sauter d'un immeuble sans conséquence)" },
                { term: "Fear RP", desc: "Votre personnage doit avoir peur dans des situations dangereuses" },
                { term: "RDM", desc: "Random Death Match - Tuer sans raison valable ou sans interaction RP" },
                { term: "VDM", desc: "Vehicle Death Match - Tuer avec un véhicule sans raison RP" },
                { term: "Combat Logging", desc: "Se déconnecter pendant une interaction RP" },
                { term: "HRP", desc: "Hors RolePlay - Discussions ou actions hors du jeu de rôle" },
              ].map((item) => (
                <Card key={item.term} className="p-4 bg-muted/30">
                  <h4 className="font-semibold text-accent mb-2">{item.term}</h4>
                  <p className="text-sm text-foreground/80">{item.desc}</p>
                </Card>
              ))}
            </div>

            <section className="mt-8">
              <h3 className="text-xl font-semibold text-accent mb-4 flex items-center gap-2">
                <Gavel className="w-5 h-5" />
                Sanctions
              </h3>
              <ul className="space-y-3">
                {[
                  { sanction: "Avertissement verbal", desc: "Pour les infractions mineures" },
                  { sanction: "Kick", desc: "Exclusion temporaire pour une infraction modérée" },
                  { sanction: "Ban temporaire", desc: "De 1 jour à 1 semaine, selon la gravité" },
                  { sanction: "Ban permanent", desc: "Pour les infractions graves (triche, comportement toxique répété)" },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-muted/20 rounded-lg">
                    <Badge variant={i === 3 ? "destructive" : "secondary"} className="mt-0.5 shrink-0">
                      {i + 1}
                    </Badge>
                    <div>
                      <span className="font-semibold text-foreground">{item.sanction}</span>
                      <span className="text-muted-foreground"> - {item.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="w-full max-w-6xl mx-auto p-5 mt-20">
        {activeSection === 'home' && renderHomeSection()}
        {activeSection === 'global' && renderGlobalSection()}
        {activeSection === 'legal' && renderLegalSection()}
        {activeSection === 'illegal' && renderIllegalSection()}
        {activeSection === 'notionrp' && renderNotionRPSection()}
      </div>
    </Layout>
  );
};

export default Reglement;
