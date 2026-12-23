import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, IS_DEMO_MODE, type User } from '../utils/api';

type AuthContextValue = { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<void>; register: (name: string, email: string, password: string) => Promise<string>; verifyEmail: (email: string, code: string) => Promise<void>; resendOtp: (email: string) => Promise<string>; logout: () => Promise<void> };
const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_USER_KEY = 'styleiq_demo_user_v1';
function readDemoUser(): User | null { try { const raw = localStorage.getItem(DEMO_USER_KEY); return raw ? JSON.parse(raw) as User : null; } catch { return null; } }
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => IS_DEMO_MODE ? readDemoUser() : null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { if (IS_DEMO_MODE) { setLoading(false); return; } api.me().then((r) => setUser(r.user)).catch(() => setUser(null)).finally(() => setLoading(false)); }, []);
  useEffect(() => { if (!IS_DEMO_MODE) return; if (user) localStorage.setItem(DEMO_USER_KEY, JSON.stringify(user)); else localStorage.removeItem(DEMO_USER_KEY); }, [user]);
  const login = async (email: string, password: string) => {
    if (IS_DEMO_MODE) { if (!email.trim() || password.length < 10) throw new Error('Enter an email and a password with at least 10 characters.'); const cleanEmail = email.trim().toLowerCase(); const name = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); setUser({ id: 'demo-user', name: name || 'Demo Shopper', email: cleanEmail, role: 'customer', emailVerified: true, addresses: [] }); return; }
    const r = await api.login(email, password); setUser(r.user);
  };
  const register = async (name: string, email: string, password: string) => {
    if (IS_DEMO_MODE) { if (name.trim().length < 2 || !email.trim() || password.length < 10) throw new Error('Enter your name, email and a password with at least 10 characters.'); return 'Demo account created. OTP is simulated in demo mode.'; }
    const r = await api.register(name, email, password); return r.message;
  };
  const verifyEmail = async (email: string, code: string) => {
    if (IS_DEMO_MODE) { const cleanEmail = email.trim().toLowerCase(); setUser({ id: 'demo-user', name: cleanEmail.split('@')[0], email: cleanEmail, role: 'customer', emailVerified: true, addresses: [] }); return; }
    const r = await api.verifyEmail(email, code); setUser(r.user);
  };
  const resendOtp = async (email: string) => { if (IS_DEMO_MODE) return 'Demo mode does not send email OTP.'; const r = await api.resendOtp(email); return r.message; };
  const logout = async () => { if (!IS_DEMO_MODE) await api.logout(); setUser(null); };
  return <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOtp, logout }}>{children}</AuthContext.Provider>;
};
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
