import React, { useState } from 'react';
import { X, LogIn, UserPlus, KeyRound, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AuthModalProps {
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
  const { loginWithEmail, registerWithEmail, resetPassword, loginAsDemoUser } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
        onClose();
      } else if (mode === 'register') {
        await registerWithEmail(email, password, username);
        setMessage('¡Cuenta creada con éxito! Se ha registrado tu perfil de coleccionista.');
        setTimeout(() => onClose(), 1500);
      } else if (mode === 'reset') {
        await resetPassword(email);
        setMessage('Enlace temporal para restablecer contraseña enviado al correo.');
      }
    } catch (err: any) {
      setError(err?.message || 'Error en la autenticación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center font-mono font-bold text-black text-xs">
              CH
            </div>
            <h3 className="text-sm font-bold text-zinc-100">
              {mode === 'login' && 'Iniciar Sesión en CollectorHub'}
              {mode === 'register' && 'Crear Cuenta de Coleccionista'}
              {mode === 'reset' && 'Recuperar Contraseña'}
            </h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            ✕
          </button>
        </div>

        {/* Demo Fast Login Buttons */}
        <div className="p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80 space-y-2 text-xs">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
            Acceso Rápido para Pruebas:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                loginAsDemoUser(true);
                onClose();
              }}
              className="flex-1 py-1.5 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-amber-400 font-mono text-xs flex items-center justify-center gap-1 border border-amber-500/30"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Demo Admin
            </button>
            <button
              type="button"
              onClick={() => {
                loginAsDemoUser(false);
                onClose();
              }}
              className="flex-1 py-1.5 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs flex items-center justify-center gap-1 border border-zinc-700"
            >
              Demo Coleccionista
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {mode === 'register' && (
            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Nombre de Usuario
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ej: AkibaHunter"
                className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>
          )}

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Correo Electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="coleccionista@gmail.com"
              className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
              required
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>
          )}

          {error && <p className="text-xs text-red-400 font-mono">{error}</p>}
          {message && (
            <p className="text-xs text-emerald-400 font-mono flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {loading
              ? 'Procesando...'
              : mode === 'login'
              ? 'Ingresar a mi Cuenta'
              : mode === 'register'
              ? 'Registrarme (+200 PTS de bienvenida)'
              : 'Enviar Enlace de Recuperación'}
          </button>
        </form>

        {/* Footer switches */}
        <div className="pt-2 border-t border-zinc-800 text-center text-xs space-y-1">
          {mode === 'login' && (
            <>
              <p className="text-zinc-400">
                ¿No tienes cuenta?{' '}
                <button
                  onClick={() => setMode('register')}
                  className="text-amber-400 hover:underline font-semibold"
                >
                  Regístrate aquí
                </button>
              </p>
              <p>
                <button
                  onClick={() => setMode('reset')}
                  className="text-[11px] text-zinc-400 hover:text-zinc-300"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </p>
            </>
          )}

          {mode === 'register' && (
            <p className="text-zinc-400">
              ¿Ya tienes cuenta?{' '}
              <button
                onClick={() => setMode('login')}
                className="text-amber-400 hover:underline font-semibold"
              >
                Inicia sesión aquí
              </button>
            </p>
          )}

          {mode === 'reset' && (
            <button
              onClick={() => setMode('login')}
              className="text-amber-400 hover:underline text-xs"
            >
              ← Volver al inicio de sesión
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
