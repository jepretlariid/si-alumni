import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { LogIn, Eye, EyeOff } from 'lucide-react';

type LoginProps = {
  onNavigate: (page: string) => void;
};

export function Login({ onNavigate }: LoginProps) {
  const { refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSuperadminLogin = async () => {
    try {
      let { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', 'superadmin@smksbinongpermai.sch.id')
        .maybeSingle();

      if (!existingUser) {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: 'superadmin@smksbinongpermai.sch.id',
          password: 'superadmin',
        });

        if (authError) throw authError;
        if (!authData.user) throw new Error('Failed to create superadmin');

        const { data: userData, error: userError } = await supabase.from('users').insert({
          auth_user_id: authData.user.id,
          email: 'superadmin@smksbinongpermai.sch.id',
          role: 'superadmin',
          status: 'approved',
          full_name: 'Super Admin',
          gender: 'Laki-laki',
        }).select().single();

        if (userError) throw userError;
        existingUser = userData;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'superadmin@smksbinongpermai.sch.id',
        password: 'superadmin',
      });

      if (signInError) throw signInError;
      await refreshUser();
      onNavigate('admin-dashboard');
    } catch (error: unknown) {
      console.error('Superadmin login error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (formData.username === 'superadmin' && formData.password === 'superadmin') {
        await handleSuperadminLogin();
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: formData.username,
        password: formData.password,
      });

      if (signInError) throw signInError;

      await refreshUser();
      onNavigate('home');
    } catch (error: unknown) {
      console.error('Login error:', error);
      if (error instanceof Error) {
        setError(error.message === 'Invalid login credentials'
          ? 'Email atau password salah'
          : 'Gagal login: ' + error.message);
      } else {
        setError('Gagal login. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <LogIn className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Portal Login</h1>
            <p className="text-gray-600">Masuk ke sistem informasi alumni</p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email / Username
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Masukkan email atau username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                  placeholder="Masukkan password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? 'Masuk...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Belum punya akun?{' '}
              <button
                onClick={() => onNavigate('register')}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Registrasi di sini
              </button>
            </p>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center">
              Untuk admin, gunakan username: <span className="font-mono font-semibold">superadmin</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
