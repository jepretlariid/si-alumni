import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { UserPlus, Upload, Eye, EyeOff } from 'lucide-react';

type RegisterProps = {
  onNavigate: (page: string) => void;
};

export function Register({ onNavigate }: RegisterProps) {
  const [userType, setUserType] = useState<'alumni' | 'teacher'>('alumni');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    gender: 'Laki-laki' as 'Laki-laki' | 'Perempuan',
    phone: '',
    instagram: '',
    profile_photo: null as File | null,
    major: '',
    graduation_year: new Date().getFullYear(),
    class_x: '',
    class_xi: '',
    class_xii: '',
    start_year: new Date().getFullYear(),
    end_year: '',
    is_active: true,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('Ukuran file maksimal 2MB');
        return;
      }
      setFormData((prev) => ({ ...prev, profile_photo: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user');

      let profilePhotoUrl = null;
      if (formData.profile_photo) {
        const fileExt = formData.profile_photo.name.split('.').pop();
        const fileName = `${authData.user.id}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('profiles')
          .upload(fileName, formData.profile_photo);

        if (!uploadError) {
          const { data: { publicUrl } } = supabase.storage
            .from('profiles')
            .getPublicUrl(fileName);
          profilePhotoUrl = publicUrl;
        }
      }

      const { data: userData, error: userError } = await supabase.from('users').insert({
        auth_user_id: authData.user.id,
        email: formData.email,
        role: userType,
        status: 'pending',
        full_name: formData.full_name,
        gender: formData.gender,
        phone: formData.phone,
        instagram: formData.instagram,
        profile_photo_url: profilePhotoUrl,
      }).select().single();

      if (userError) throw userError;

      if (userType === 'alumni') {
        const { error: profileError } = await supabase.from('alumni_profiles').insert({
          user_id: userData.id,
          major: formData.major,
          graduation_year: formData.graduation_year,
          class_x: formData.class_x,
          class_xi: formData.class_xi,
          class_xii: formData.class_xii,
        });
        if (profileError) throw profileError;
      } else {
        const { error: profileError } = await supabase.from('teacher_profiles').insert({
          user_id: userData.id,
          major: formData.major,
          start_year: formData.start_year,
          end_year: formData.end_year ? parseInt(formData.end_year) : null,
          is_active: formData.is_active,
        });
        if (profileError) throw profileError;
      }

      await supabase.auth.signOut();
      setShowSuccess(true);
    } catch (error: unknown) {
      console.error('Error registering:', error);
      if (error instanceof Error) {
        alert('Gagal registrasi: ' + error.message);
      } else {
        alert('Gagal registrasi. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Registrasi Berhasil!</h2>
          <p className="text-gray-600 mb-6">
            Data sedang diverifikasi oleh admin. Anda akan menerima email verifikasi setelah akun disetujui.
          </p>
          <button
            onClick={() => onNavigate('home')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Registrasi</h1>
          <p className="text-gray-600 mb-6">Daftarkan diri Anda sebagai alumni atau guru</p>

          <div className="flex space-x-4 mb-6">
            <button
              onClick={() => setUserType('alumni')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                userType === 'alumni'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Alumni
            </button>
            <button
              onClick={() => setUserType('teacher')}
              className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                userType === 'teacher'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Guru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Foto Profil (Maksimal 2MB)
              </label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors">
                  <Upload className="w-5 h-5" />
                  <span>Pilih File</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {formData.profile_photo && (
                  <span className="text-sm text-gray-600">{formData.profile_photo.name}</span>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nama Lengkap *</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Jenis Kelamin *</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Jurusan *</label>
              <input
                type="text"
                name="major"
                value={formData.major}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {userType === 'alumni' ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tahun Kelulusan *</label>
                  <input
                    type="number"
                    name="graduation_year"
                    value={formData.graduation_year}
                    onChange={handleInputChange}
                    required
                    min="1980"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Kelas X *</label>
                    <input
                      type="text"
                      name="class_x"
                      value={formData.class_x}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Kelas XI *</label>
                    <input
                      type="text"
                      name="class_xi"
                      value={formData.class_xi}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nama Kelas XII *</label>
                    <input
                      type="text"
                      name="class_xii"
                      value={formData.class_xii}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tahun Awal Mengajar *</label>
                    <input
                      type="number"
                      name="start_year"
                      value={formData.start_year}
                      onChange={handleInputChange}
                      required
                      min="1980"
                      max={new Date().getFullYear()}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Tahun Akhir Mengajar</label>
                    <input
                      type="number"
                      name="end_year"
                      value={formData.end_year}
                      onChange={handleInputChange}
                      min="1980"
                      max={new Date().getFullYear()}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={formData.is_active}
                      onChange={handleInputChange}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Aktif Mengajar Saat Ini</span>
                  </label>
                </div>
              </>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nomor Handphone *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Akun Instagram</label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 border border-r-0 border-gray-300 bg-gray-50 text-gray-500 rounded-l-lg">
                    @
                  </span>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Untuk Login *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password Untuk Login *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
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
              {loading ? 'Mendaftar...' : 'Registrasi'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
