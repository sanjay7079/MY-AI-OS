/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const SESSION_KEY = 'my-ai-os-session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        // Restore the browser-local session when the app starts.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(JSON.parse(saved));
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const signInLocally = async (email, fullName) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return { success: false, error: 'Enter a valid email address.' };
    const nextUser = {
      uid: `local-${encodeURIComponent(cleanEmail)}`,
      email: cleanEmail,
      displayName: fullName?.trim() || cleanEmail.split('@')[0],
      photoURL: null,
      authMode: 'local',
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    return { success: true };
  };

  const registerUser = (...args) => signInLocally(args[0], args[2]);
  const loginUser = (email) => signInLocally(email);
  const loginWithGoogle = async () => ({
    success: false,
    error: 'Google sign-in is unavailable in local mode. Enter your email to continue, or configure Firebase for Google sign-in.',
  });
  const logoutUser = async () => {
    localStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  const value = { user, loading, authMode: 'local', isFirebase: false, registerUser, loginUser, loginWithGoogle, logoutUser };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

