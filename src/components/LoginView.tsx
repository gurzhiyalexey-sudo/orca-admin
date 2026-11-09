import React, { useState } from 'react';
import { api, setAuthToken } from '../api';

interface LoginViewProps {
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Заполните все поля');
      return;
    }

    setLoading(true);
    setError(null);

    const res = await api.login(email.trim(), password);
    setLoading(false);

    if (res.ok && res.data?.token) {
      setAuthToken(res.data.token);
      onLoginSuccess();
    } else {
      setError(res.message || 'Неверный email или пароль');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper p-4">
      <div className="w-full max-w-md bg-card rounded-2xl shadow-lg border border-line p-8">
        <div className="flex justify-center mb-6">
          <div className="bg-night rounded-lg px-4 py-2 flex items-center justify-center">
            <img src="/assets/logo.png" alt="ORCA" className="h-6" />
          </div>
        </div>

        <h1 className="text-2xl font-serif text-center text-ink mb-2">
          Вход в панель управления
        </h1>
        <p className="text-center text-muted text-sm mb-6">
          Доступ только для администраторов ORCA
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-rust rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-pine/30 focus:border-pine bg-white text-ink text-sm"
              placeholder="admin@orca.local"
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-1">
              Пароль
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-line rounded-lg focus:outline-none focus:ring-2 focus:ring-pine/30 focus:border-pine bg-white text-ink text-sm"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 px-4 bg-pine hover:bg-pine/90 text-white font-bold rounded-lg transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Вход...
              </>
            ) : (
              'Войти'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

