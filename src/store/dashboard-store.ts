import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';

export interface PlatformUser {
  id: string;
  display_name: string;
  email: string;
  role: string;
  created_at: string;
  subscription_plan?: string | null;
  subscription_status?: string | null;
  is_blocked?: boolean; // UI status mapping
}

export interface PlatformLesson {
  id: string;
  title: string;
  language: 'English' | 'Hindi';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  type: 'theory' | 'practical';
  content: string;
  created_at?: string;
}

export interface PlatformResult {
  id: string;
  user_id: string;
  wpm: number;
  accuracy: number;
  mistakes: number;
  total_typed: number;
  duration: number;
  created_at: string;
  users?: {
    display_name: string;
    email: string;
  } | null;
  lessons?: {
    title: string;
    language: 'English' | 'Hindi';
    level?: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  } | null;
}

export interface PlatformOrganization {
  id: string;
  name: string;
  type: 'school' | 'institute';
  logo_url?: string;
  address?: string;
  created_at: string;
}

export interface PlatformNotification {
  id: string;
  title: string;
  description: string;
  time: Date;
  type: 'info' | 'success' | 'achievement' | 'alert';
  read: boolean;
}

export interface PlatformSystemError {
  id: string;
  error_message: string;
  stack_trace?: string;
  pathname?: string;
  user_id?: string | null;
  created_at: string;
  users?: {
    display_name: string;
    email: string;
  } | null;
}

interface PlatformStats {
  totalUsers: number;
  activeUsers: number;
  totalLessons: number;
  totalTests: number;
  avgWpm: number;
  completedLessons: number;
}

interface DashboardState {
  stats: PlatformStats;
  users: PlatformUser[];
  lessons: PlatformLesson[];
  results: PlatformResult[];
  loadingStats: boolean;
  loadingUsers: boolean;
  loadingLessons: boolean;
  loadingResults: boolean;
  notifications: PlatformNotification[];
  systemErrors: PlatformSystemError[];
  loadingErrors: boolean;
  organizations: PlatformOrganization[];
  loadingOrganizations: boolean;
  fetchOrganizations: () => Promise<void>;
  createOrganization: (org: Omit<PlatformOrganization, 'id' | 'created_at'>) => Promise<{ data: PlatformOrganization | null; error: any }>;
  deleteOrganization: (id: string) => Promise<{ error: any }>;
  fetchStats: () => Promise<void>;
  fetchUsers: () => Promise<void>;
  fetchLessons: () => Promise<void>;
  fetchResults: () => Promise<void>;
  fetchSystemErrors: () => Promise<void>;
  blockUser: (userId: string, blocked: boolean) => Promise<{ error: any }>;
  deleteUser: (userId: string) => Promise<{ error: any }>;
  updateSubscription: (userId: string, plan: string, status?: string | null) => Promise<{ error: any }>;
  createLesson: (lesson: Omit<PlatformLesson, 'id'>) => Promise<{ data: PlatformLesson | null; error: any }>;
  updateLesson: (id: string, lesson: Partial<PlatformLesson>) => Promise<{ data: PlatformLesson | null; error: any }>;
  deleteLesson: (id: string) => Promise<{ error: any }>;
  generateNotifications: () => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

// Client-side local storage helpers for SWR caching
const getCachedData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const cached = localStorage.getItem(key);
    return cached ? JSON.parse(cached) : defaultValue;
  } catch (e) {
    console.warn(`Failed to parse cached data for key ${key}:`, e);
    return defaultValue;
  }
};

const setCachedData = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Failed to serialize cached data for key ${key}:`, e);
  }
};

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: {
    totalUsers: 0,
    activeUsers: 0,
    totalLessons: 0,
    totalTests: 0,
    avgWpm: 0,
    completedLessons: 0,
  },
  users: [],
  lessons: [],
  results: [],
  loadingStats: false,
  loadingUsers: false,
  loadingLessons: false,
  loadingResults: false,
  organizations: [],
  loadingOrganizations: false,
  notifications: [],
  systemErrors: [],
  loadingErrors: false,

  fetchStats: async () => {
    // SWR Cache loading initially to make loading instantaneous
    if (get().stats.totalUsers === 0) {
      const cached = getCachedData<PlatformStats | null>('typing_stats', null);
      if (cached) {
        set({ stats: cached });
      }
    }

    // Set loading only if we have absolutely no stats (cached or fresh)
    const isInitialLoad = get().stats.totalUsers === 0;
    if (isInitialLoad) {
      set({ loadingStats: true });
    }

    try {
      // 1. Fetch user count
      const { count: userCount, error: userErr } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      // 2. Fetch lesson count
      const { count: lessonCount, error: lessonErr } = await supabase
        .from('lessons')
        .select('*', { count: 'exact', head: true });

      // 3. Fetch results telemetry
      const { data: resultsData, error: resultsErr } = await supabase
        .from('typing_results')
        .select('wpm, total_typed, user_id');

      // 4. Fetch completed lesson count
      const { count: completedCount, error: progressErr } = await supabase
        .from('progress')
        .select('*', { count: 'exact', head: true })
        .eq('completed', true);

      if (userErr || lessonErr || resultsErr || progressErr) {
        throw new Error('Telemetry retrieval failed.');
      }

      const totalTests = resultsData?.length || 0;
      const avgWpm = totalTests > 0 
        ? Math.round((resultsData?.reduce((acc, r) => acc + r.wpm, 0) || 0) / totalTests)
        : 0;

      // Unique active user IDs from results
      const activeUserIds = new Set(resultsData?.map((r) => r.user_id) || []);

      const freshStats = {
        totalUsers: userCount || 0,
        activeUsers: activeUserIds.size,
        totalLessons: lessonCount || 0,
        totalTests,
        avgWpm,
        completedLessons: completedCount || 0,
      };

      set({ stats: freshStats });
      setCachedData('typing_stats', freshStats);
    } catch (err) {
      console.error('Failed to load dashboard KPIs:', err);
    } finally {
      set({ loadingStats: false });
    }
  },

  fetchUsers: async () => {
    // SWR Cache loading initially
    if (get().users.length === 0) {
      const cached = getCachedData<PlatformUser[]>('typing_users', []);
      if (cached && cached.length > 0) {
        set({ users: cached });
      }
    }

    // Set loading only if we have absolutely no users cached
    const isInitialLoad = get().users.length === 0;
    if (isInitialLoad) {
      set({ loadingUsers: true });
    }

    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const freshUsers = data || [];
      set({ users: freshUsers });
      setCachedData('typing_users', freshUsers);
      get().generateNotifications();
    } catch (err) {
      console.error('Failed to load platform users list:', err);
    } finally {
      set({ loadingUsers: false });
    }
  },

  fetchLessons: async () => {
    // SWR Cache loading initially
    if (get().lessons.length === 0) {
      const cached = getCachedData<PlatformLesson[]>('typing_lessons', []);
      if (cached && cached.length > 0) {
        set({ lessons: cached });
      }
    }

    // Set loading only if we have absolutely no lessons cached
    const isInitialLoad = get().lessons.length === 0;
    if (isInitialLoad) {
      set({ loadingLessons: true });
    }

    try {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const freshLessons = data || [];
      set({ lessons: freshLessons });
      setCachedData('typing_lessons', freshLessons);
    } catch (err) {
      console.error('Failed to load lessons list:', err);
    } finally {
      set({ loadingLessons: false });
    }
  },

  fetchResults: async () => {
    // SWR Cache loading initially
    if (get().results.length === 0) {
      const cached = getCachedData<PlatformResult[]>('typing_results', []);
      if (cached && cached.length > 0) {
        set({ results: cached });
      }
    }

    // Set loading only if we have absolutely no results cached
    const isInitialLoad = get().results.length === 0;
    if (isInitialLoad) {
      set({ loadingResults: true });
    }

    try {
      const { data, error } = await supabase
        .from('typing_results')
        .select(`
          id, user_id, wpm, accuracy, mistakes, total_typed, duration, created_at,
          users ( display_name, email ),
          lessons ( title, language, level )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const freshResults = (data as unknown as PlatformResult[]) || [];
      set({ results: freshResults });
      setCachedData('typing_results', freshResults);
      get().generateNotifications();
    } catch (err) {
      console.error('Failed to load global typing results:', err);
    } finally {
      set({ loadingResults: false });
    }
  },

  fetchSystemErrors: async () => {
    set({ loadingErrors: true });
    try {
      const { data, error } = await supabase
        .from('system_errors')
        .select(`
          id, error_message, stack_trace, pathname, user_id, created_at,
          users ( display_name, email )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const freshErrors = (data as unknown as PlatformSystemError[]) || [];
      set({ systemErrors: freshErrors });
      get().generateNotifications();
    } catch (err) {
      console.error('Failed to load system errors monitoring feed:', err);
    } finally {
      set({ loadingErrors: false });
    }
  },

  blockUser: async (userId, blocked) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ role: blocked ? 'blocked' : 'student' })
        .eq('id', userId);

      if (!error) {
        const nextUsers = get().users.map((u) => 
          u.id === userId ? { ...u, role: blocked ? 'blocked' : 'student' } : u
        );
        set({ users: nextUsers });
        setCachedData('typing_users', nextUsers);
      }
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  },

  deleteUser: async (userId) => {
    try {
      // 1. Delete progress
      await supabase.from('progress').delete().eq('user_id', userId);
      // 2. Delete typing results
      await supabase.from('typing_results').delete().eq('user_id', userId);
      // 3. Delete user row
      const { error } = await supabase.from('users').delete().eq('id', userId);

      if (!error) {
        const nextUsers = get().users.filter((u) => u.id !== userId);
        set({ users: nextUsers });
        setCachedData('typing_users', nextUsers);
      }
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  },

  updateSubscription: async (userId, plan, status = 'active') => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ subscription_plan: plan, subscription_status: status })
        .eq('id', userId);

      if (!error) {
        const nextUsers = get().users.map((u) => 
          u.id === userId ? { ...u, subscription_plan: plan, subscription_status: status } : u
        );
        set({ users: nextUsers });
        setCachedData('typing_users', nextUsers);
      }
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  },

  createLesson: async (lesson) => {
    try {
      console.log('Inserting new lesson into database:', lesson);
      const { data, error } = await supabase
        .from('lessons')
        .insert([lesson])
        .select();

      if (error) {
        console.error('Supabase error during lesson creation:', error);
        return { data: null, error };
      }

      const newLesson = data && data.length > 0 ? data[0] : null;
      if (newLesson) {
        const nextLessons = [newLesson, ...get().lessons];
        set({ lessons: nextLessons });
        setCachedData('typing_lessons', nextLessons);
      }
      return { data: newLesson, error: null };
    } catch (err: any) {
      console.error('Unhandled exception during lesson creation:', err);
      return { data: null, error: err };
    }
  },

  updateLesson: async (id, lesson) => {
    try {
      console.log(`Updating lesson ${id} in database:`, lesson);
      const { data, error } = await supabase
        .from('lessons')
        .update(lesson)
        .eq('id', id)
        .select();

      if (error) {
        console.error(`Supabase error during lesson ${id} update:`, error);
        return { data: null, error };
      }

      const updated = data && data.length > 0 ? data[0] : null;
      if (updated) {
        const nextLessons = get().lessons.map((l) => (l.id === id ? updated : l));
        set({ lessons: nextLessons });
        setCachedData('typing_lessons', nextLessons);
      }
      return { data: updated, error: null };
    } catch (err: any) {
      console.error(`Unhandled exception during lesson ${id} update:`, err);
      return { data: null, error: err };
    }
  },

  deleteLesson: async (id) => {
    try {
      const { error } = await supabase
        .from('lessons')
        .delete()
        .eq('id', id);

      if (error) {
        console.error(`Supabase error during lesson ${id} deletion:`, error);
        return { error };
      }

      const nextLessons = get().lessons.filter((l) => l.id !== id);
      set({ lessons: nextLessons });
      setCachedData('typing_lessons', nextLessons);
      return { error: null };
    } catch (err: any) {
      console.error(`Unhandled exception during lesson ${id} deletion:`, err);
      return { error: err };
    }
  },

  fetchOrganizations: async () => {
    // SWR Cache loading initially
    if (get().organizations.length === 0) {
      const cached = getCachedData<PlatformOrganization[]>('typing_orgs', []);
      if (cached && cached.length > 0) {
        set({ organizations: cached });
      }
    }

    const isInitialLoad = get().organizations.length === 0;
    if (isInitialLoad) {
      set({ loadingOrganizations: true });
    }

    try {
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const freshOrgs = data || [];
      set({ organizations: freshOrgs });
      setCachedData('typing_orgs', freshOrgs);
    } catch (err) {
      console.error('Failed to load organizations:', err);
    } finally {
      set({ loadingOrganizations: false });
    }
  },

  createOrganization: async (org) => {
    try {
      const { data, error } = await supabase
        .from('organizations')
        .insert([org])
        .select();

      if (error) throw error;

      const newOrg = data && data.length > 0 ? data[0] : null;
      if (newOrg) {
        const nextOrgs = [newOrg, ...get().organizations];
        set({ organizations: nextOrgs });
        setCachedData('typing_orgs', nextOrgs);
      }
      return { data: newOrg, error: null };
    } catch (err: any) {
      return { data: null, error: err };
    }
  },

  deleteOrganization: async (id) => {
    try {
      const { error } = await supabase
        .from('organizations')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const nextOrgs = get().organizations.filter(o => o.id !== id);
      set({ organizations: nextOrgs });
      setCachedData('typing_orgs', nextOrgs);
      return { error: null };
    } catch (err: any) {
      return { error: err };
    }
  },

  generateNotifications: () => {
    const { users, results } = get();
    const readIds = getCachedData<string[]>('read_notifications', []);
    const list: PlatformNotification[] = [];

    // 1. Generate new user notifications
    users.forEach((u) => {
      const signupTime = new Date(u.created_at);
      list.push({
        id: `user-${u.id}-${u.created_at}`,
        title: 'New Student Joined',
        description: `${u.display_name || 'A student'} (${u.email}) created their profile.`,
        time: signupTime,
        type: 'info',
        read: readIds.includes(`user-${u.id}-${u.created_at}`),
      });
    });

    // 2. Generate result achievements notifications
    results.forEach((r) => {
      const testTime = new Date(r.created_at);
      const userName = r.users?.display_name || 'A student';
      const lessonTitle = r.lessons?.title || 'Practice Lesson';

      if (r.wpm >= 70) {
        list.push({
          id: `result-speed-${r.id}`,
          title: 'High Speed Achievement',
          description: `${userName} achieved an outstanding ${r.wpm} WPM on "${lessonTitle}"!`,
          time: testTime,
          type: 'achievement',
          read: readIds.includes(`result-speed-${r.id}`),
        });
      } else if (r.accuracy === 100) {
        list.push({
          id: `result-acc-${r.id}`,
          title: 'Perfect Accuracy Alert',
          description: `${userName} completed "${lessonTitle}" with perfect 100% accuracy!`,
          time: testTime,
          type: 'success',
          read: readIds.includes(`result-acc-${r.id}`),
        });
      } else {
        list.push({
          id: `result-comp-${r.id}`,
          title: 'Test Completed',
          description: `${userName} completed a typing test: ${r.wpm} WPM with ${r.accuracy}% accuracy.`,
          time: testTime,
          type: 'alert',
          read: readIds.includes(`result-comp-${r.id}`),
        });
      }
    });

    // 3. Generate system errors notifications (represented as high-priority red alert icons)
    const { systemErrors } = get();
    systemErrors.forEach((e) => {
      const errTime = new Date(e.created_at);
      const userName = e.users?.display_name || 'Anonymous User';
      list.push({
        id: `system-error-${e.id}`,
        title: 'System Error Alert',
        description: `Runtime error on page "${e.pathname || '/'}": ${e.error_message} (User: ${userName})`,
        time: errTime,
        type: 'alert',
        read: readIds.includes(`system-error-${e.id}`),
      });
    });

    // Sort by time descending (newest first)
    list.sort((a, b) => b.time.getTime() - a.time.getTime());

    set({ notifications: list });
  },

  markNotificationAsRead: (id: string) => {
    const readIds = getCachedData<string[]>('read_notifications', []);
    if (!readIds.includes(id)) {
      const nextRead = [...readIds, id];
      setCachedData('read_notifications', nextRead);
      get().generateNotifications();
    }
  },

  markAllNotificationsAsRead: () => {
    const { notifications } = get();
    const readIds = notifications.map((n) => n.id);
    setCachedData('read_notifications', readIds);
    get().generateNotifications();
  },
}));
