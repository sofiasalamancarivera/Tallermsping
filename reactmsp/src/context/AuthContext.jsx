import { useState } from 'react';
import api from '../api/axiosConfig';
import AuthContext from './AuthContextValue';
import { ROLE_BY_ID } from '../utils/roleConfig';

const STORAGE_KEY = 'taller-msp-session';
const ROLE_ALIASES = {
  superadmin: 'superadmin',
  'super administrador': 'superadmin',
  admin: 'admin',
  administrador: 'admin',
  recepcionista: 'recepcionista',
  tecnico: 'tecnico',
  'técnico': 'tecnico',
  'tecnico especialista': 'tecnico',
  'técnico especialista': 'tecnico',
  cliente: 'cliente',
  usuario: 'usuario',
};

function readSession() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = async (email, password) => {
    const { data } = await api.post('/login', {
      email: email.trim(),
      password,
    });
    const apiUser = data.user || data;
    const token = data.accessToken || data.token;
    if (!apiUser || typeof apiUser !== 'object') {
      throw new Error('El servidor no devolvió un usuario válido.');
    }

    const namedRole = String(apiUser.rol || apiUser.role || '')
      .trim()
      .toLowerCase();
    const rol =
      ROLE_ALIASES[namedRole] ||
      ROLE_BY_ID[Number(apiUser.ID_Rol ?? apiUser.ID_rol)];

    if (!rol) {
      throw new Error('El servidor no devolvió un usuario con rol válido.');
    }
    if (!token) {
      throw new Error('El servidor no devolvió un token de autenticación.');
    }

    const user = {
      ...apiUser,
      nombre: apiUser.nombre || apiUser.username || '',
      rol,
    };

    const nextSession = { user, token };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
    setSession(nextSession);

    return { success: true, role: user.rol, user };
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    delete api.defaults.headers.common.Authorization;
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{ user: session?.user || null, loading: false, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const savedSession = readSession();
if (savedSession?.token) {
  api.defaults.headers.common.Authorization = `Bearer ${savedSession.token}`;
}
