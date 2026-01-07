import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UserPlus, Trash2, Shield, User, RefreshCw } from 'lucide-react';

interface UserData {
  id: string;
  email: string;
  created_at: string;
  roles: string[];
}

const Admin = () => {
  const { isAuthenticated, isAdmin, isLoading, session } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserData[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'user' | 'admin'>('user');

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login');
    } else if (!isLoading && isAuthenticated && !isAdmin) {
      navigate('/mdt');
      toast({
        variant: 'destructive',
        title: 'Accès refusé',
        description: 'Vous devez être admin pour accéder à cette page',
      });
    }
  }, [isAuthenticated, isAdmin, isLoading, navigate, toast]);

  useEffect(() => {
    if (isAdmin && session) {
      fetchUsers();
    }
  }, [isAdmin, session]);

  const fetchUsers = async () => {
    if (!session) return;
    
    setLoadingUsers(true);
    try {
      const response = await supabase.functions.invoke('admin-users', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: null,
      });

      // For GET requests, we need to use a different approach
      const { data, error } = await supabase.functions.invoke('admin-users?action=list', {
        method: 'GET',
      });

      if (error) throw error;
      setUsers(data.users || []);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Impossible de charger les utilisateurs',
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  const createUser = async () => {
    if (!session || !newEmail || !newPassword) return;

    setIsCreating(true);
    try {
      const { data, error } = await supabase.functions.invoke('admin-users?action=create', {
        method: 'POST',
        body: {
          email: newEmail,
          password: newPassword,
          role: newRole,
        },
      });

      if (error) throw error;

      toast({
        title: 'Utilisateur créé',
        description: `${newEmail} a été ajouté avec succès`,
      });

      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      setDialogOpen(false);
      fetchUsers();
    } catch (error: any) {
      console.error('Error creating user:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible de créer l\'utilisateur',
      });
    } finally {
      setIsCreating(false);
    }
  };

  const deleteUser = async (userId: string, email: string) => {
    if (!session) return;
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${email} ?`)) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users?action=delete', {
        method: 'POST',
        body: { userId },
      });

      if (error) throw error;

      toast({
        title: 'Utilisateur supprimé',
        description: `${email} a été supprimé`,
      });

      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible de supprimer l\'utilisateur',
      });
    }
  };

  const updateRole = async (userId: string, newRole: 'admin' | 'user') => {
    if (!session) return;

    try {
      const { data, error } = await supabase.functions.invoke('admin-users?action=update-role', {
        method: 'POST',
        body: { userId, role: newRole },
      });

      if (error) throw error;

      toast({
        title: 'Rôle mis à jour',
        description: `L'utilisateur est maintenant ${newRole}`,
      });

      fetchUsers();
    } catch (error: any) {
      console.error('Error updating role:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible de modifier le rôle',
      });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="text-center">Chargement...</div>
      </Layout>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <Layout showVideo={false}>
      <div className="w-full max-w-6xl mx-auto p-5 mt-20">
        <Card className="bg-card/80 border-border">
          <CardHeader className="border-b border-border flex flex-row items-center justify-between">
            <CardTitle className="text-3xl">Administration</CardTitle>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchUsers}
                disabled={loadingUsers}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loadingUsers ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="bg-primary">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Nouvel utilisateur
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle>Créer un utilisateur</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        type="email"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="email@exemple.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Mot de passe</Label>
                      <Input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Rôle</Label>
                      <Select value={newRole} onValueChange={(v: 'user' | 'admin') => setNewRole(v)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">Utilisateur</SelectItem>
                          <SelectItem value="admin">Administrateur</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      onClick={createUser}
                      disabled={isCreating || !newEmail || !newPassword}
                      className="w-full bg-primary"
                    >
                      {isCreating ? 'Création...' : 'Créer l\'utilisateur'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow className="border-border">
                  <TableHead>Email</TableHead>
                  <TableHead>Rôle</TableHead>
                  <TableHead>Créé le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingUsers ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Aucun utilisateur
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id} className="border-border">
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        {user.roles.includes('admin') ? (
                          <Badge className="bg-accent text-accent-foreground">
                            <Shield className="w-3 h-3 mr-1" />
                            Admin
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <User className="w-3 h-3 mr-1" />
                            Utilisateur
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {new Date(user.created_at).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Select
                            value={user.roles.includes('admin') ? 'admin' : 'user'}
                            onValueChange={(v: 'admin' | 'user') => updateRole(user.id, v)}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">Utilisateur</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => deleteUser(user.id, user.email || '')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Admin;
