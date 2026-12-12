import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, initialMode = 'login' }) => {
  const {
    user,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    registerWithGoogle,
    resetPassword,
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Cerrar modal automáticamente en cuanto exista un usuario autenticado
  useEffect(() => {
    if (user) {
      onClose();
    }
  }, [user, onClose]);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setMessage(null);
  }, [initialMode]);

  const handleGoogleSignIn = async (activeMode: 'login' | 'register') => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      if (activeMode === 'register') {
        await registerWithGoogle();
      } else {
        await loginWithGoogle();
      }
    } catch (err: any) {
      setError(err?.message || 'No se pudo iniciar sesión con Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else if (mode === 'register') {
        await registerWithEmail(email, password, username);
      } else if (mode === 'reset') {
        await resetPassword(email);
        setMessage('Enlace temporal para restablecer contraseña enviado a tu correo.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error en la autenticación. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-[#E5DFD5] rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-7 space-y-4 shadow-xl my-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#73985B] flex items-center justify-center font-mono font-bold text-white text-xs shadow-sm flex-shrink-0">
              CH
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                {mode === 'login' && 'Iniciar Sesión'}
                {mode === 'register' && 'Crear Cuenta'}
                {mode === 'reset' && 'Recuperar Contraseña'}
              </h3>
              <p className="text-[11px] text-slate-500 font-mono truncate">
                CollectorHub Japanese Boutique
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs for quick touch navigation on mobile */}
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setMessage(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#1A3319] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
                setMessage(null);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#1A3319] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Registrarse
            </button>
          </div>
        )}

        {/* Google One-Click Sign-In */}
        {mode !== 'reset' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleGoogleSignIn(mode === 'register' ? 'register' : 'login')}
              disabled={loading}
              className="w-full min-h-[46px] flex items-center justify-center gap-3 py-3 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700 font-semibold text-xs sm:text-sm shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continuar con Google</span>
            </button>

            <div className="relative flex items-center justify-center py-1">
              <div className="border-t border-slate-200 w-full" />
              <span className="bg-white px-3 text-[10px] text-slate-400 uppercase font-mono tracking-wider whitespace-nowrap">
                o con correo electrónico
              </span>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block text-slate-700 mb-1 font-medium text-xs">
                Nombre de Coleccionista / Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej: AkibaHunter"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#73985B] focus:ring-1 focus:ring-[#73985B]/20 transition-all"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-slate-700 mb-1 font-medium text-xs">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="coleccionista@gmail.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#73985B] focus:ring-1 focus:ring-[#73985B]/20 transition-all"
              required
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-slate-700 mb-1 font-medium text-xs">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm sm:text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#73985B] focus:ring-1 focus:ring-[#73985B]/20 transition-all"
                required
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs sm:text-sm flex items-start gap-2.5 font-medium min-w-0 overflow-hidden">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600 mt-0.5" />
              <span className="min-w-0 flex-1 break-words whitespace-normal leading-relaxed">
                {error}
              </span>
            </div>
          )}
          {message && (
            <div className="p-3 rounded-xl bg-[#EEF4EB] border border-[#73985B]/30 text-[#1A3319] text-xs flex items-start gap-2.5 min-w-0 overflow-hidden">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#73985B] mt-0.5" />
              <span className="min-w-0 flex-1 break-words whitespace-normal leading-relaxed">
                {message}
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-xs sm:text-sm transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? 'Procesando...'
              : mode === 'login'
              ? 'Ingresar a mi Cuenta'
              : mode === 'register'
              ? 'Registrarme (+100 PTS de bienvenida)'
              : 'Enviar Enlace de Recuperación'}
          </button>
        </form>

        {/* Footer switches */}
        <div className="pt-2 border-t border-slate-100 text-center text-xs space-y-1">
          {mode === 'login' && (
            <>
              <p className="text-slate-500">
                ¿No tienes cuenta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setMessage(null);
                  }}
                  className="min-h-[44px] inline-flex items-center px-1 text-[#73985B] hover:text-[#5F804A] hover:underline font-semibold cursor-pointer"
                >
                  Regístrate aquí
                </button>
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError(null);
                    setMessage(null);
                  }}
                  className="min-h-[44px] inline-flex items-center px-2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            </>
          )}

          {mode === 'register' && (
            <p className="text-slate-500">
              ¿Ya tienes cuenta?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setMessage(null);
                }}
                className="min-h-[44px] inline-flex items-center px-1 text-[#73985B] hover:text-[#5F804A] hover:underline font-semibold cursor-pointer"
              >
                Inicia sesión aquí
              </button>
            </p>
          )}

          {mode === 'reset' && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
                setMessage(null);
              }}
              className="min-h-[44px] inline-flex items-center px-2 text-[#73985B] hover:text-[#5F804A] hover:underline text-xs font-semibold cursor-pointer"
            >
              ← Volver al inicio de sesión
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
