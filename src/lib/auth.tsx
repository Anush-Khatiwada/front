"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  fetchMe,
  hasSession,
  logout as apiLogout,
  login as apiLogin,
  register as apiRegister,
  removeLegacyTokens,
  getMode,
  type Mode,
} from "./api";
import type { Lang, User } from "./types";

interface AuthState {
  user: User | null;
  loading: boolean;
  mode: Mode;
  lang: Lang;
  setLang: (l: Lang) => void;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { email: string; phone: string; preferred_language: Lang; password: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<Mode>("live");
  const [lang, setLangState] = useState<Lang>("en");

  const applyUser = useCallback((u: User | null) => {
    setUser(u);
    if (u?.preferred_language) {
      setLangState(u.preferred_language);
      localStorage.setItem("sahara.lang", u.preferred_language);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const m = await getMode();
        if (!cancelled) setMode(m);
      } catch {
        /* ignore */
      }
      const savedLang = localStorage.getItem("sahara.lang") as Lang | null;
      if (savedLang === "en" || savedLang === "ne") setLangState(savedLang);
      removeLegacyTokens();
      if (hasSession()) {
        try {
          const me = await fetchMe();
          if (!cancelled) applyUser(me);
        } catch {
          if (!cancelled) setUser(null);
        }
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [applyUser]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("sahara.lang", l);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const me = await apiLogin(email, password);
      applyUser(me);
      return me;
    },
    [applyUser],
  );

  const register = useCallback(
    async (input: { email: string; phone: string; preferred_language: Lang; password: string }) => {
      const me = await apiRegister(input);
      return me;
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } finally {
      setUser(null);
      window.location.href = "/";
    }
  }, []);

  const refreshUser = useCallback(async () => {
    if (!hasSession()) return;
    try {
      const me = await fetchMe();
      applyUser(me);
    } catch {
      /* ignore */
    }
  }, [applyUser]);

  const value = useMemo(
    () => ({ user, loading, mode, lang, setLang, login, register, logout, refreshUser }),
    [user, loading, mode, lang, setLang, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
