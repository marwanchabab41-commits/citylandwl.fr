import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Search, Plus, FileText, AlertTriangle, Eye, Car, ClipboardList, Shield, Heart, Users, Siren } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Citizen {
  id: string;
  citizen_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string | null;
  phone: string | null;
  address: string | null;
  job: string | null;
  notes: string | null;
}

interface CriminalRecord {
  id: string;
  offense: string;
  description: string | null;
  fine_amount: number | null;
  jail_time: number | null;
  officer_name: string | null;
  created_at: string;
}

interface MedicalRecord {
  id: string;
  diagnosis: string;
  treatment: string | null;
  medic_name: string | null;
  notes: string | null;
  created_at: string;
}

interface Warrant {
  id: string;
  warrant_type: string;
  reason: string;
  issued_by: string;
  status: string;
  created_at: string;
  citizen: Citizen | null;
}

interface Vehicle {
  id: string;
  plate: string;
  model: string;
  color: string | null;
  notes: string | null;
  owner_id: string | null;
  owner?: Citizen | null;
  created_at: string;
}

interface Report {
  id: string;
  title: string;
  content: string;
  report_type: string;
  author_id: string | null;
  citizen_id: string | null;
  citizen?: Citizen | null;
  created_at: string;
}

type ActiveSection = 'home' | 'sasp' | 'samc' | 'warrants' | 'vehicles' | 'reports';

const categories = [
  {
    id: 'sasp' as const,
    title: 'SASP',
    description: 'San Andreas State Police - Gestion des citoyens et casiers',
    icon: Shield,
    color: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
  },
  {
    id: 'samc' as const,
    title: 'SAMC',
    description: 'San Andreas Medical Center - Dossiers médicaux',
    icon: Heart,
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
  },
  {
    id: 'warrants' as const,
    title: 'Mandats',
    description: 'Gestion des mandats actifs',
    icon: AlertTriangle,
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
  },
  {
    id: 'vehicles' as const,
    title: 'Véhicules',
    description: 'Recherche et gestion des véhicules',
    icon: Car,
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
  },
  {
    id: 'reports' as const,
    title: 'Rapports',
    description: 'Rapports d\'intervention et enquêtes',
    icon: ClipboardList,
    color: 'text-purple-400',
    bgColor: 'bg-purple-500/10',
    borderColor: 'border-purple-500/30',
  },
];

const MDT = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeSection, setActiveSection] = useState<ActiveSection>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [plateQuery, setPlateQuery] = useState('');
  const [citizens, setCitizens] = useState<Citizen[]>([]);
  const [selectedCitizen, setSelectedCitizen] = useState<Citizen | null>(null);
  const [criminalRecords, setCriminalRecords] = useState<CriminalRecord[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [warrants, setWarrants] = useState<Warrant[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);

  // Dialog states
  const [citizenDialogOpen, setCitizenDialogOpen] = useState(false);
  const [recordDialogOpen, setRecordDialogOpen] = useState(false);
  const [warrantDialogOpen, setWarrantDialogOpen] = useState(false);
  const [medicalDialogOpen, setMedicalDialogOpen] = useState(false);
  const [viewCitizenDialogOpen, setViewCitizenDialogOpen] = useState(false);
  const [vehicleDialogOpen, setVehicleDialogOpen] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);

  // Form states
  const [newCitizen, setNewCitizen] = useState({ first_name: '', last_name: '', phone: '', address: '', job: '' });
  const [newRecord, setNewRecord] = useState({ offense: '', description: '', fine_amount: '', jail_time: '' });
  const [newWarrant, setNewWarrant] = useState({ warrant_type: 'arrest', reason: '' });
  const [newMedical, setNewMedical] = useState({ diagnosis: '', treatment: '', notes: '' });
  const [newVehicle, setNewVehicle] = useState({ plate: '', model: '', color: '', notes: '', owner_id: '' });
  const [newReport, setNewReport] = useState({ title: '', content: '', report_type: 'incident', citizen_id: '' });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWarrants();
      fetchReports();
    }
  }, [isAuthenticated]);

  const searchCitizens = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('citizens')
        .select('*')
        .or(`first_name.ilike.%${searchQuery}%,last_name.ilike.%${searchQuery}%,citizen_id.ilike.%${searchQuery}%`)
        .limit(20);

      if (error) throw error;
      setCitizens(data || []);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const fetchCitizenRecords = async (citizen: Citizen) => {
    setSelectedCitizen(citizen);
    setViewCitizenDialogOpen(true);

    const [criminalRes, medicalRes] = await Promise.all([
      supabase.from('criminal_records').select('*').eq('citizen_id', citizen.id).order('created_at', { ascending: false }),
      supabase.from('medical_records').select('*').eq('citizen_id', citizen.id).order('created_at', { ascending: false })
    ]);

    setCriminalRecords(criminalRes.data || []);
    setMedicalRecords(medicalRes.data || []);
  };

  const fetchWarrants = async () => {
    const { data } = await supabase
      .from('warrants')
      .select('*, citizen:citizens(*)')
      .eq('status', 'active')
      .order('created_at', { ascending: false });
    setWarrants(data || []);
  };

  const createCitizen = async () => {
    try {
      const { error } = await supabase.from('citizens').insert({
        first_name: newCitizen.first_name,
        last_name: newCitizen.last_name,
        phone: newCitizen.phone || null,
        address: newCitizen.address || null,
        job: newCitizen.job || null
      });

      if (error) throw error;
      toast({ title: 'Citoyen ajouté' });
      setCitizenDialogOpen(false);
      setNewCitizen({ first_name: '', last_name: '', phone: '', address: '', job: '' });
      searchCitizens();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const createCriminalRecord = async () => {
    if (!selectedCitizen) return;
    try {
      const { error } = await supabase.from('criminal_records').insert({
        citizen_id: selectedCitizen.id,
        offense: newRecord.offense,
        description: newRecord.description || null,
        fine_amount: newRecord.fine_amount ? parseFloat(newRecord.fine_amount) : null,
        jail_time: newRecord.jail_time ? parseInt(newRecord.jail_time) : null,
        officer_name: user?.email || 'Inconnu'
      });

      if (error) throw error;
      toast({ title: 'Casier ajouté' });
      setRecordDialogOpen(false);
      setNewRecord({ offense: '', description: '', fine_amount: '', jail_time: '' });
      fetchCitizenRecords(selectedCitizen);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const createWarrant = async () => {
    if (!selectedCitizen) return;
    try {
      const { error } = await supabase.from('warrants').insert({
        citizen_id: selectedCitizen.id,
        warrant_type: newWarrant.warrant_type,
        reason: newWarrant.reason,
        issued_by: user?.email || 'Inconnu'
      });

      if (error) throw error;
      toast({ title: 'Mandat émis' });
      setWarrantDialogOpen(false);
      setNewWarrant({ warrant_type: 'arrest', reason: '' });
      fetchWarrants();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const createMedicalRecord = async () => {
    if (!selectedCitizen) return;
    try {
      const { error } = await supabase.from('medical_records').insert({
        citizen_id: selectedCitizen.id,
        diagnosis: newMedical.diagnosis,
        treatment: newMedical.treatment || null,
        notes: newMedical.notes || null,
        medic_name: user?.email || 'Inconnu'
      });

      if (error) throw error;
      toast({ title: 'Dossier médical ajouté' });
      setMedicalDialogOpen(false);
      setNewMedical({ diagnosis: '', treatment: '', notes: '' });
      fetchCitizenRecords(selectedCitizen);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const executeWarrant = async (warrantId: string) => {
    try {
      const { error } = await supabase.from('warrants').update({ status: 'executed' }).eq('id', warrantId);
      if (error) throw error;
      toast({ title: 'Mandat exécuté' });
      fetchWarrants();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const searchVehicles = async () => {
    if (!plateQuery.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vehicles')
        .select('*, owner:citizens(*)')
        .ilike('plate', `%${plateQuery}%`)
        .limit(20);

      if (error) throw error;
      setVehicles(data || []);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const createVehicle = async () => {
    try {
      const { error } = await supabase.from('vehicles').insert({
        plate: newVehicle.plate,
        model: newVehicle.model,
        color: newVehicle.color || null,
        notes: newVehicle.notes || null,
        owner_id: newVehicle.owner_id || null
      });

      if (error) throw error;
      toast({ title: 'Véhicule ajouté' });
      setVehicleDialogOpen(false);
      setNewVehicle({ plate: '', model: '', color: '', notes: '', owner_id: '' });
      searchVehicles();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  const fetchReports = async () => {
    const { data } = await supabase
      .from('reports')
      .select('*, citizen:citizens(*)')
      .order('created_at', { ascending: false })
      .limit(50);
    setReports(data || []);
  };

  const createReport = async () => {
    try {
      const { error } = await supabase.from('reports').insert({
        title: newReport.title,
        content: newReport.content,
        report_type: newReport.report_type,
        author_id: user?.id || null,
        citizen_id: newReport.citizen_id || null
      });

      if (error) throw error;
      toast({ title: 'Rapport créé' });
      setReportDialogOpen(false);
      setNewReport({ title: '', content: '', report_type: 'incident', citizen_id: '' });
      fetchReports();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: error.message });
    }
  };

  if (isLoading) {
    return <Layout><div className="text-center mt-40">Chargement...</div></Layout>;
  }

  if (!isAuthenticated) return null;

  const renderHomeSection = () => (
    <>
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Siren className="w-10 h-10 text-accent" />
          <h1 className="text-4xl font-bold text-foreground">MDT - cityland</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Mobile Data Terminal - Accédez aux bases de données des services d'urgence
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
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
            <CardContent>
              <Button className="w-full bg-primary hover:bg-primary/80">
                Accéder
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Stats */}
      <Card className="bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Statistiques rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-accent">{warrants.length}</div>
              <div className="text-sm text-muted-foreground">Mandats actifs</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-accent">{reports.length}</div>
              <div className="text-sm text-muted-foreground">Rapports</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-accent">{citizens.length}</div>
              <div className="text-sm text-muted-foreground">Recherches récentes</div>
            </div>
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <div className="text-3xl font-bold text-accent">{vehicles.length}</div>
              <div className="text-sm text-muted-foreground">Véhicules trouvés</div>
            </div>
          </div>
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
      <Button variant="outline" onClick={() => setActiveSection('home')}>
        Retour
      </Button>
    </div>
  );

  const renderSASPSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('San Andreas State Police', <Shield className="w-8 h-8 text-blue-400" />)}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2 flex-wrap">
          <div className="flex gap-2">
            <Input 
              placeholder="Rechercher un citoyen (Nom ou ID)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchCitizens()}
              className="w-64 bg-input/50"
            />
            <Button onClick={searchCitizens} disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              Rechercher
            </Button>
          </div>
          
          <Dialog open={citizenDialogOpen} onOpenChange={setCitizenDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Plus className="w-4 h-4 mr-2" />Nouveau citoyen</Button>
            </DialogTrigger>
            <DialogContent className="bg-card">
              <DialogHeader><DialogTitle>Ajouter un citoyen</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Prénom</Label><Input value={newCitizen.first_name} onChange={(e) => setNewCitizen({...newCitizen, first_name: e.target.value})} /></div>
                  <div><Label>Nom</Label><Input value={newCitizen.last_name} onChange={(e) => setNewCitizen({...newCitizen, last_name: e.target.value})} /></div>
                </div>
                <div><Label>Téléphone</Label><Input value={newCitizen.phone} onChange={(e) => setNewCitizen({...newCitizen, phone: e.target.value})} /></div>
                <div><Label>Adresse</Label><Input value={newCitizen.address} onChange={(e) => setNewCitizen({...newCitizen, address: e.target.value})} /></div>
                <div><Label>Emploi</Label><Input value={newCitizen.job} onChange={(e) => setNewCitizen({...newCitizen, job: e.target.value})} /></div>
                <Button onClick={createCitizen} className="w-full">Ajouter</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>ID</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead>Emploi</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {citizens.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Aucun résultat</TableCell></TableRow>
            ) : citizens.map((citizen) => (
              <TableRow key={citizen.id}>
                <TableCell className="font-mono">{citizen.citizen_id}</TableCell>
                <TableCell>{citizen.first_name} {citizen.last_name}</TableCell>
                <TableCell>{citizen.phone || '-'}</TableCell>
                <TableCell>{citizen.job || '-'}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" onClick={() => fetchCitizenRecords(citizen)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderSAMCSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('San Andreas Medical Center', <Heart className="w-8 h-8 text-red-400" />)}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2 flex-wrap">
          <Input 
            placeholder="Rechercher un patient (Nom ou ID)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && searchCitizens()}
            className="w-64 bg-input/50"
          />
          <Button onClick={searchCitizens} disabled={loading}>
            <Search className="w-4 h-4 mr-2" />
            Rechercher
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>ID</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {citizens.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Aucun résultat</TableCell></TableRow>
            ) : citizens.map((citizen) => (
              <TableRow key={citizen.id}>
                <TableCell className="font-mono">{citizen.citizen_id}</TableCell>
                <TableCell>{citizen.first_name} {citizen.last_name}</TableCell>
                <TableCell>{citizen.phone || '-'}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" onClick={() => fetchCitizenRecords(citizen)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderWarrantsSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('Mandats Actifs', <AlertTriangle className="w-8 h-8 text-orange-400" />)}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>Citoyen</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Raison</TableHead>
              <TableHead>Émis par</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {warrants.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Aucun mandat actif</TableCell></TableRow>
            ) : warrants.map((warrant) => (
              <TableRow key={warrant.id}>
                <TableCell>{warrant.citizen?.first_name} {warrant.citizen?.last_name}</TableCell>
                <TableCell>
                  <Badge variant={warrant.warrant_type === 'arrest' ? 'destructive' : 'secondary'}>
                    {warrant.warrant_type === 'arrest' ? 'Arrestation' : warrant.warrant_type === 'search' ? 'Perquisition' : 'Enquête'}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-xs truncate">{warrant.reason}</TableCell>
                <TableCell>{warrant.issued_by}</TableCell>
                <TableCell>{new Date(warrant.created_at).toLocaleDateString('fr-FR')}</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" onClick={() => executeWarrant(warrant.id)}>Exécuter</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderVehiclesSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        {renderSectionHeader('Recherche Véhicules', <Car className="w-8 h-8 text-green-400" />)}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex gap-2 flex-wrap">
          <div className="flex gap-2">
            <Input 
              placeholder="Rechercher par plaque"
              value={plateQuery}
              onChange={(e) => setPlateQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchVehicles()}
              className="w-64 bg-input/50"
            />
            <Button onClick={searchVehicles} disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              Rechercher
            </Button>
          </div>
          
          <Dialog open={vehicleDialogOpen} onOpenChange={setVehicleDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline"><Plus className="w-4 h-4 mr-2" />Nouveau véhicule</Button>
            </DialogTrigger>
            <DialogContent className="bg-card">
              <DialogHeader><DialogTitle>Ajouter un véhicule</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Plaque</Label><Input value={newVehicle.plate} onChange={(e) => setNewVehicle({...newVehicle, plate: e.target.value})} /></div>
                  <div><Label>Modèle</Label><Input value={newVehicle.model} onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})} /></div>
                </div>
                <div><Label>Couleur</Label><Input value={newVehicle.color} onChange={(e) => setNewVehicle({...newVehicle, color: e.target.value})} /></div>
                <div><Label>Notes</Label><Textarea value={newVehicle.notes} onChange={(e) => setNewVehicle({...newVehicle, notes: e.target.value})} /></div>
                <Button onClick={createVehicle} className="w-full">Ajouter</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-border">
              <TableHead>Plaque</TableHead>
              <TableHead>Modèle</TableHead>
              <TableHead>Couleur</TableHead>
              <TableHead>Propriétaire</TableHead>
              <TableHead>Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {vehicles.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Aucun véhicule trouvé</TableCell></TableRow>
            ) : vehicles.map((vehicle) => (
              <TableRow key={vehicle.id}>
                <TableCell className="font-mono font-bold">{vehicle.plate}</TableCell>
                <TableCell>{vehicle.model}</TableCell>
                <TableCell>{vehicle.color || '-'}</TableCell>
                <TableCell>
                  {vehicle.owner ? `${vehicle.owner.first_name} ${vehicle.owner.last_name}` : '-'}
                </TableCell>
                <TableCell className="max-w-xs truncate">{vehicle.notes || '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  const renderReportsSection = () => (
    <Card className="bg-card/80 backdrop-blur-sm border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          {renderSectionHeader('Rapports', <ClipboardList className="w-8 h-8 text-purple-400" />)}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" />Nouveau rapport</Button>
          </DialogTrigger>
          <DialogContent className="bg-card max-w-2xl">
            <DialogHeader><DialogTitle>Créer un rapport</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Titre</Label><Input value={newReport.title} onChange={(e) => setNewReport({...newReport, title: e.target.value})} /></div>
              <div>
                <Label>Type</Label>
                <Select value={newReport.report_type} onValueChange={(value) => setNewReport({...newReport, report_type: value})}>
                  <SelectTrigger className="bg-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="incident">Incident</SelectItem>
                    <SelectItem value="arrest">Arrestation</SelectItem>
                    <SelectItem value="investigation">Enquête</SelectItem>
                    <SelectItem value="patrol">Patrouille</SelectItem>
                    <SelectItem value="medical">Médical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Contenu</Label><Textarea className="min-h-40" value={newReport.content} onChange={(e) => setNewReport({...newReport, content: e.target.value})} /></div>
              <Button onClick={createReport} className="w-full">Créer</Button>
            </div>
          </DialogContent>
        </Dialog>

        <div className="space-y-4">
          {reports.length === 0 ? (
            <p className="text-center text-muted-foreground">Aucun rapport</p>
          ) : reports.map((report) => (
            <Card key={report.id} className="p-4 bg-card/50">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-semibold">{report.title}</h3>
                  <Badge variant="outline" className="mt-1">
                    {report.report_type === 'incident' ? 'Incident' : 
                     report.report_type === 'arrest' ? 'Arrestation' :
                     report.report_type === 'investigation' ? 'Enquête' :
                     report.report_type === 'patrol' ? 'Patrouille' : 'Médical'}
                  </Badge>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(report.created_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.content}</p>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Layout showVideo={false}>
      <div className="w-full max-w-6xl mx-auto p-5 mt-20">
        {activeSection === 'home' && renderHomeSection()}
        {activeSection === 'sasp' && renderSASPSection()}
        {activeSection === 'samc' && renderSAMCSection()}
        {activeSection === 'warrants' && renderWarrantsSection()}
        {activeSection === 'vehicles' && renderVehiclesSection()}
        {activeSection === 'reports' && renderReportsSection()}
      </div>

      {/* View Citizen Dialog */}
      <Dialog open={viewCitizenDialogOpen} onOpenChange={setViewCitizenDialogOpen}>
        <DialogContent className="bg-card max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedCitizen?.first_name} {selectedCitizen?.last_name}</span>
              <Badge variant="outline">{selectedCitizen?.citizen_id}</Badge>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div><span className="text-muted-foreground">Téléphone:</span> {selectedCitizen?.phone || '-'}</div>
              <div><span className="text-muted-foreground">Emploi:</span> {selectedCitizen?.job || '-'}</div>
              <div className="col-span-2"><span className="text-muted-foreground">Adresse:</span> {selectedCitizen?.address || '-'}</div>
            </div>

            <div className="flex gap-2 flex-wrap">
              <Dialog open={recordDialogOpen} onOpenChange={setRecordDialogOpen}>
                <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Ajouter casier</Button></DialogTrigger>
                <DialogContent className="bg-card">
                  <DialogHeader><DialogTitle>Ajouter au casier</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div><Label>Infraction</Label><Input value={newRecord.offense} onChange={(e) => setNewRecord({...newRecord, offense: e.target.value})} /></div>
                    <div><Label>Description</Label><Textarea value={newRecord.description} onChange={(e) => setNewRecord({...newRecord, description: e.target.value})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><Label>Amende ($)</Label><Input type="number" value={newRecord.fine_amount} onChange={(e) => setNewRecord({...newRecord, fine_amount: e.target.value})} /></div>
                      <div><Label>Prison (min)</Label><Input type="number" value={newRecord.jail_time} onChange={(e) => setNewRecord({...newRecord, jail_time: e.target.value})} /></div>
                    </div>
                    <Button onClick={createCriminalRecord} className="w-full">Ajouter</Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={warrantDialogOpen} onOpenChange={setWarrantDialogOpen}>
                <DialogTrigger asChild><Button size="sm" variant="destructive"><AlertTriangle className="w-4 h-4 mr-2" />Émettre mandat</Button></DialogTrigger>
                <DialogContent className="bg-card">
                  <DialogHeader><DialogTitle>Émettre un mandat</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Type</Label>
                      <select 
                        className="w-full p-2 rounded border bg-input"
                        value={newWarrant.warrant_type} 
                        onChange={(e) => setNewWarrant({...newWarrant, warrant_type: e.target.value})}
                      >
                        <option value="arrest">Arrestation</option>
                        <option value="search">Perquisition</option>
                        <option value="investigation">Enquête</option>
                      </select>
                    </div>
                    <div><Label>Raison</Label><Textarea value={newWarrant.reason} onChange={(e) => setNewWarrant({...newWarrant, reason: e.target.value})} /></div>
                    <Button onClick={createWarrant} className="w-full" variant="destructive">Émettre</Button>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={medicalDialogOpen} onOpenChange={setMedicalDialogOpen}>
                <DialogTrigger asChild><Button size="sm" variant="secondary"><FileText className="w-4 h-4 mr-2" />Ajouter dossier médical</Button></DialogTrigger>
                <DialogContent className="bg-card">
                  <DialogHeader><DialogTitle>Ajouter dossier médical</DialogTitle></DialogHeader>
                  <div className="space-y-4">
                    <div><Label>Diagnostic</Label><Input value={newMedical.diagnosis} onChange={(e) => setNewMedical({...newMedical, diagnosis: e.target.value})} /></div>
                    <div><Label>Traitement</Label><Textarea value={newMedical.treatment} onChange={(e) => setNewMedical({...newMedical, treatment: e.target.value})} /></div>
                    <div><Label>Notes</Label><Textarea value={newMedical.notes} onChange={(e) => setNewMedical({...newMedical, notes: e.target.value})} /></div>
                    <Button onClick={createMedicalRecord} className="w-full">Ajouter</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2 text-destructive">Casier Judiciaire ({criminalRecords.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {criminalRecords.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Aucun casier</p>
                  ) : criminalRecords.map((record) => (
                    <Card key={record.id} className="p-3 bg-destructive/10 border-destructive/30">
                      <div className="font-medium">{record.offense}</div>
                      {record.description && <p className="text-sm text-muted-foreground">{record.description}</p>}
                      <div className="flex gap-4 text-xs mt-1">
                        {record.fine_amount && <span>Amende: ${record.fine_amount}</span>}
                        {record.jail_time && <span>Prison: {record.jail_time} min</span>}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(record.created_at).toLocaleDateString('fr-FR')} - {record.officer_name}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2 text-blue-400">Dossier Médical ({medicalRecords.length})</h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {medicalRecords.length === 0 ? (
                    <p className="text-muted-foreground text-sm">Aucun dossier médical</p>
                  ) : medicalRecords.map((record) => (
                    <Card key={record.id} className="p-3 bg-blue-500/10 border-blue-500/30">
                      <div className="font-medium">{record.diagnosis}</div>
                      {record.treatment && <p className="text-sm text-muted-foreground">Traitement: {record.treatment}</p>}
                      {record.notes && <p className="text-sm text-muted-foreground">{record.notes}</p>}
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(record.created_at).toLocaleDateString('fr-FR')} - {record.medic_name}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default MDT;
