import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import { Session, User } from '@supabase/supabase-js';

export interface AdminProfile {
  id: string;
  email: string;
  display_name: string;
  role: string;
  created_at: string;
}

interface AuthState {
  user: User | null;
  profile: AdminProfile | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any; profile?: AdminProfile }>;
  signOut: () => Promise<void>;
  initialize: () => Promise<void>;
}

const syncCookie = (sessionExists: boolean) => {
  if (typeof document !== 'undefined') {
    if (sessionExists) {
      document.cookie = 'admin-session=true; path=/; max-age=604800; SameSite=Lax; Secure';
    } else {
      document.cookie = 'admin-session=; path=/; max-age=0; SameSite=Lax; Secure';
    }
  }
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,
  initialized: false,

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        set({ loading: false });
        return { error };
      }

      if (data.user) {
        // Fetch and validate admin role
        const { data: profileData, error: profileErr } = await supabase
          .from('users')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileErr || !profileData || profileData.role !== 'admin') {
          console.error('Profile fetch error:', profileErr, 'Profile data:', profileData);
          // Access Denied: User is not an admin
          await supabase.auth.signOut();
          syncCookie(false);
          set({ user: null, profile: null, session: null, loading: false });
          return { 
            error: new Error(profileData ? 'Access Denied: Admin permissions required.' : 'Could not fetch user profile details.') 
          };
        }

        syncCookie(true);
        set({ user: data.user, session: data.session, profile: profileData });
        return { error: null, profile: profileData };
      }

      return { error: new Error('Authentication failed.') };
    } catch (err: any) {
      console.error('Admin signIn threw error:', err);
      return { error: err };
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('SignOut failed:', err);
    } finally {
      syncCookie(false);
      set({ user: null, profile: null, session: null, loading: false });
    }
  },

  initialize: async () => {
    if (get().initialized) return;
    set({ loading: true });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        const { data: profileData, error: profileErr } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (!profileErr && profileData && profileData.role === 'admin') {
          syncCookie(true);
          set({ user: session.user, session, profile: profileData });
        } else {
          // If session is present but user is not admin, sign them out
          await supabase.auth.signOut();
          syncCookie(false);
          set({ user: null, profile: null, session: null });
        }
      } else {
        syncCookie(false);
        set({ user: null, profile: null, session: null });
      }
    } catch (err) {
      console.error('Auth initialization failed:', err);
    } finally {
      set({ loading: false, initialized: true });
    }

    // Auth state listener
    supabase.auth.onAuthStateChange(async (event, newSession) => {
      try {
        if (newSession?.user) {
          const { data: profileData, error: profileErr } = await supabase
            .from('users')
            .select('*')
            .eq('id', newSession.user.id)
            .single();

          if (!profileErr && profileData && profileData.role === 'admin') {
            syncCookie(true);
            set({ user: newSession.user, session: newSession, profile: profileData });
          } else {
            await supabase.auth.signOut();
            syncCookie(false);
            set({ user: null, profile: null, session: null });
          }
        } else {
          syncCookie(false);
          set({ user: null, profile: null, session: null });
        }
      } catch (err) {
        console.error('Auth state change listener error:', err);
      }
    });
  },
}));
