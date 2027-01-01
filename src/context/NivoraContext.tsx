import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, logOut, signInWithGoogle } from '../lib/firebase.ts';
import { api } from '../lib/api.ts';
import { getUiStrings, type UiStrings } from '../shared/i18n.ts';
import type { LanguageCode } from '../shared/constants.ts';
import type {
  CategoryRecord,
  DepartmentRecord,
  PlatformStats,
  SchemeRecord,
  UserProfile,
} from '../types.ts';

interface NivoraContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signIn: () => Promise<void>;
  signOutUser: () => Promise<void>;
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  strings: UiStrings;
  categories: CategoryRecord[];
  departments: DepartmentRecord[];
  stats: PlatformStats | null;
  savedSlugs: Set<string>;
  toggleSave: (slug: string) => Promise<boolean>;
  refreshMeta: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  getLocalizedScheme: (scheme: SchemeRecord) => {
    name: string;
    summary: string;
    isTranslated: boolean;
    translationVerified: boolean;
  };
}

const NivoraContext = createContext<NivoraContextValue | null>(null);

export function NivoraProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const saved = window.localStorage.getItem('nivora_lang') as LanguageCode | null;
    const allowed: LanguageCode[] = ['en', 'hi', 'kn', 'ta', 'te', 'ml', 'mr', 'bn'];
    return saved && allowed.includes(saved) ? saved : 'en';
  });
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(new Set());

  const refreshMeta = useCallback(async () => {
    try {
      const { data } = await api.get('/meta');
      setCategories(data.categories ?? []);
      setDepartments(data.departments ?? []);
      setStats(data.stats ?? null);
    } catch (err) {
      console.error('Failed to load catalog metadata:', err);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setSavedSlugs(new Set());
      return;
    }
    try {
      const [{ data: meData }, { data: savedData }] = await Promise.all([
        api.get('/me'),
        api.get('/saved'),
      ]);
      setProfile(meData.user ?? null);
      setSavedSlugs(new Set(savedData.savedSlugs ?? []));
      if (meData.user?.preferredLanguage) {
        const l = meData.user.preferredLanguage as LanguageCode;
        setLanguageState(l);
        window.localStorage.setItem('nivora_lang', l);
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
  }, []);

  useEffect(() => {
    refreshMeta();
  }, [refreshMeta]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await refreshProfile();
      } else {
        setProfile(null);
        setSavedSlugs(new Set());
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [refreshProfile]);

  const signIn = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user') {
        setAuthError('Could not complete Google Sign-In. Please allow pop-ups and try again.');
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await logOut();
    setProfile(null);
    setSavedSlugs(new Set());
  }, []);

  const setLanguage = useCallback(
    (code: LanguageCode) => {
      setLanguageState(code);
      window.localStorage.setItem('nivora_lang', code);
      if (auth.currentUser) {
        api.patch('/me', { preferredLanguage: code }).catch(() => {
          // non-blocking preference update
        });
      }
    },
    []
  );

  const toggleSave = useCallback(
    async (slug: string): Promise<boolean> => {
      if (!auth.currentUser) {
        await signIn();
        return false;
      }
      const isCurrentlySaved = savedSlugs.has(slug);
      setSavedSlugs((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.delete(slug);
        else next.add(slug);
        return next;
      });
      try {
        if (isCurrentlySaved) {
          await api.delete(`/saved/${slug}`);
          return false;
        }
        await api.post(`/saved/${slug}`);
        return true;
      } catch (err) {
        setSavedSlugs((prev) => {
          const next = new Set(prev);
          if (isCurrentlySaved) next.add(slug);
          else next.delete(slug);
          return next;
        });
        console.error('Save toggle failed:', err);
        return isCurrentlySaved;
      }
    },
    [savedSlugs, signIn]
  );

  const getLocalizedScheme = useCallback(
    (scheme: SchemeRecord) => {
      if (language !== 'en' && scheme.translations && scheme.translations[language]) {
        const t = scheme.translations[language];
        return {
          name: t.name || scheme.name,
          summary: t.summary || scheme.summary,
          isTranslated: Boolean(t.name || t.summary),
          translationVerified: Boolean(t.verifiedTranslation),
        };
      }
      return {
        name: scheme.name,
        summary: scheme.summary,
        isTranslated: false,
        translationVerified: true,
      };
    },
    [language]
  );

  return (
    <NivoraContext.Provider
      value={{
        firebaseUser,
        profile,
        authLoading,
        authError,
        clearAuthError: () => setAuthError(null),
        signIn,
        signOutUser,
        language,
        setLanguage,
        strings: getUiStrings(language),
        categories,
        departments,
        stats,
        savedSlugs,
        toggleSave,
        refreshMeta,
        refreshProfile,
        getLocalizedScheme,
      }}
    >
      {children}
    </NivoraContext.Provider>
  );
}

export function useNivora() {
  const ctx = useContext(NivoraContext);
  if (!ctx) throw new Error('useNivora must be used inside NivoraProvider');
  return ctx;
}
