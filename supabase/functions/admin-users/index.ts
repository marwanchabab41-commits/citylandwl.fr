import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface CreateUserRequest {
  email: string;
  password: string;
  role: 'admin' | 'user';
}

interface DeleteUserRequest {
  userId: string;
}

interface UpdateRoleRequest {
  userId: string;
  role: 'admin' | 'user';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Verify the requesting user is an admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Non autorisé" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user: requestingUser }, error: authError } = await supabaseAdmin.auth.getUser(token);
    
    if (authError || !requestingUser) {
      return new Response(
        JSON.stringify({ error: "Token invalide" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if requesting user is admin
    const { data: isAdmin } = await supabaseAdmin.rpc('has_role', {
      _user_id: requestingUser.id,
      _role: 'admin'
    });

    if (!isAdmin) {
      return new Response(
        JSON.stringify({ error: "Accès refusé - Admin requis" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const url = new URL(req.url);
    const action = url.searchParams.get("action");

    // CREATE USER
    if (action === "create" && req.method === "POST") {
      const { email, password, role }: CreateUserRequest = await req.json();

      if (!email || !password) {
        return new Response(
          JSON.stringify({ error: "Email et mot de passe requis" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Create user with admin API
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (createError) {
        console.error("Error creating user:", createError);
        return new Response(
          JSON.stringify({ error: createError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Add role if admin
      if (role === 'admin' && newUser.user) {
        await supabaseAdmin.from('user_roles').insert({
          user_id: newUser.user.id,
          role: 'admin'
        });
      }

      console.log("User created successfully:", newUser.user?.email);

      return new Response(
        JSON.stringify({ success: true, user: newUser.user }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // LIST USERS
    if (action === "list" && req.method === "GET") {
      const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers();

      if (listError) {
        return new Response(
          JSON.stringify({ error: listError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Get roles for all users
      const { data: roles } = await supabaseAdmin.from('user_roles').select('*');

      const usersWithRoles = users.users.map(user => ({
        id: user.id,
        email: user.email,
        created_at: user.created_at,
        roles: roles?.filter(r => r.user_id === user.id).map(r => r.role) || ['user']
      }));

      return new Response(
        JSON.stringify({ users: usersWithRoles }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // DELETE USER
    if (action === "delete" && req.method === "POST") {
      const { userId }: DeleteUserRequest = await req.json();

      if (!userId) {
        return new Response(
          JSON.stringify({ error: "ID utilisateur requis" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Prevent self-deletion
      if (userId === requestingUser.id) {
        return new Response(
          JSON.stringify({ error: "Vous ne pouvez pas supprimer votre propre compte" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(userId);

      if (deleteError) {
        return new Response(
          JSON.stringify({ error: deleteError.message }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log("User deleted:", userId);

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // UPDATE ROLE
    if (action === "update-role" && req.method === "POST") {
      const { userId, role }: UpdateRoleRequest = await req.json();

      if (!userId || !role) {
        return new Response(
          JSON.stringify({ error: "ID utilisateur et rôle requis" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (role === 'admin') {
        // Add admin role
        await supabaseAdmin.from('user_roles').upsert({
          user_id: userId,
          role: 'admin'
        }, { onConflict: 'user_id,role' });
      } else {
        // Remove admin role
        await supabaseAdmin.from('user_roles').delete()
          .eq('user_id', userId)
          .eq('role', 'admin');
      }

      console.log("Role updated for user:", userId, "to:", role);

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Action non reconnue" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in admin-users function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
