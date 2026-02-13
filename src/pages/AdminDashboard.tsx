import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useRole } from '@/hooks/useRole';
import { statusLabels, speciesLabels } from '@/types/pet';
import { Trash2, Shield, ShieldOff, Loader2, PawPrint, Users, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isAdmin, isLoading: roleLoading } = useRole();
  const queryClient = useQueryClient();

  // Fetch all pets
  const { data: pets = [], isLoading: petsLoading } = useQuery({
    queryKey: ['admin-pets'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAdmin,
  });

  // Fetch all profiles
  const { data: profiles = [], isLoading: profilesLoading } = useQuery({
    queryKey: ['admin-profiles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: isAdmin,
  });

  // Fetch all user roles
  const { data: userRoles = [] } = useQuery({
    queryKey: ['admin-user-roles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_roles')
        .select('*');
      if (error) throw error;
      return data;
    },
    enabled: isAdmin,
  });

  // Delete pet mutation
  const deletePet = useMutation({
    mutationFn: async (petId: string) => {
      const { error } = await supabase.from('pets').delete().eq('id', petId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pets'] });
      toast.success('Pet removido com sucesso');
    },
    onError: (error: any) => toast.error(error.message),
  });

  // Toggle admin role
  const toggleAdmin = useMutation({
    mutationFn: async ({ userId, makeAdmin }: { userId: string; makeAdmin: boolean }) => {
      if (makeAdmin) {
        const { error } = await supabase
          .from('user_roles')
          .insert({ user_id: userId, role: 'admin' });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId)
          .eq('role', 'admin');
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-user-roles'] });
      toast.success('Permissão atualizada');
    },
    onError: (error: any) => toast.error(error.message),
  });

  const isUserAdmin = (userId: string) =>
    userRoles.some((r) => r.user_id === userId && r.role === 'admin');

  if (roleLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-destructive/10 mb-4">
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Acesso Negado</h1>
            <p className="text-muted-foreground mb-6">Você não tem permissão para acessar esta página.</p>
            <Button variant="hero" onClick={() => navigate('/')}>Voltar ao Início</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-muted/20">
      <Header />
      <main className="flex-1 py-10">
        <div className="container">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center p-4 rounded-2xl bg-primary/10 mb-4">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">
              Painel Administrativo
            </h1>
            <p className="text-muted-foreground">Gerencie pets e usuários do sistema</p>
          </div>

          <Tabs defaultValue="pets">
            <TabsList className="mb-6">
              <TabsTrigger value="pets" className="gap-2">
                <PawPrint className="h-4 w-4" />
                Pets ({pets.length})
              </TabsTrigger>
              <TabsTrigger value="users" className="gap-2">
                <Users className="h-4 w-4" />
                Usuários ({profiles.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="pets">
              <div className="bg-card rounded-3xl card-shadow overflow-hidden">
                {petsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Espécie</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Localização</TableHead>
                        <TableHead>Data</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {pets.map((pet) => (
                        <TableRow key={pet.id}>
                          <TableCell className="font-medium">{pet.name}</TableCell>
                          <TableCell>{speciesLabels[pet.species as keyof typeof speciesLabels] || pet.species}</TableCell>
                          <TableCell>
                            <Badge variant={pet.status === 'adoption' ? 'default' : 'secondary'}>
                              {statusLabels[pet.status as keyof typeof statusLabels] || pet.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{pet.location}</TableCell>
                          <TableCell>{new Date(pet.created_at).toLocaleDateString('pt-BR')}</TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => deletePet.mutate(pet.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </TabsContent>

            <TabsContent value="users">
              <div className="bg-card rounded-3xl card-shadow overflow-hidden">
                {profilesLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-primary" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nome</TableHead>
                        <TableHead>Cadastro</TableHead>
                        <TableHead>Papel</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profiles.map((profile) => (
                        <TableRow key={profile.id}>
                          <TableCell className="font-medium">{profile.display_name || 'Sem nome'}</TableCell>
                          <TableCell>{new Date(profile.created_at).toLocaleDateString('pt-BR')}</TableCell>
                          <TableCell>
                            <Badge variant={isUserAdmin(profile.user_id) ? 'default' : 'outline'}>
                              {isUserAdmin(profile.user_id) ? 'Admin' : 'Cliente'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            {profile.user_id !== user.id && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="gap-2"
                                onClick={() =>
                                  toggleAdmin.mutate({
                                    userId: profile.user_id,
                                    makeAdmin: !isUserAdmin(profile.user_id),
                                  })
                                }
                              >
                                {isUserAdmin(profile.user_id) ? (
                                  <>
                                    <ShieldOff className="h-4 w-4" />
                                    Remover Admin
                                  </>
                                ) : (
                                  <>
                                    <Shield className="h-4 w-4" />
                                    Tornar Admin
                                  </>
                                )}
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AdminDashboard;
