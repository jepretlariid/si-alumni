import { useEffect, useState } from 'react';
import { supabase, AlumniProfile, TeacherProfile } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { User as UserIcon, Mail, Phone, Instagram, GraduationCap, Calendar } from 'lucide-react';

type ProfileProps = {
  onNavigate: (page: string) => void;
};

export function Profile({ onNavigate }: ProfileProps) {
  const { user } = useAuth();
  const [alumniProfile, setAlumniProfile] = useState<AlumniProfile | null>(null);
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      onNavigate('home');
      return;
    }
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      if (user.role === 'alumni') {
        const { data, error } = await supabase
          .from('alumni_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;
        setAlumniProfile(data);
      } else if (user.role === 'teacher') {
        const { data, error } = await supabase
          .from('teacher_profiles')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) throw error;
        setTeacherProfile(data);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Profil Saya</h1>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 h-32"></div>
          <div className="relative px-8 pb-8">
            <div className="flex flex-col md:flex-row items-center md:items-start -mt-16 mb-6">
              {user.profile_photo_url ? (
                <img
                  src={user.profile_photo_url}
                  alt={user.full_name}
                  className="w-32 h-32 rounded-full border-4 border-white object-cover bg-white"
                />
              ) : (
                <div className="w-32 h-32 rounded-full border-4 border-white bg-blue-100 flex items-center justify-center">
                  <UserIcon className="w-16 h-16 text-blue-600" />
                </div>
              )}
              <div className="md:ml-6 mt-4 md:mt-16 text-center md:text-left">
                <h2 className="text-2xl font-bold text-gray-800">{user.full_name}</h2>
                <p className="text-gray-600">{user.role === 'alumni' ? 'Alumni' : 'Guru'}</p>
                {user.status === 'pending' && (
                  <span className="inline-block mt-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-sm rounded-full">
                    Menunggu Verifikasi
                  </span>
                )}
                {user.status === 'approved' && (
                  <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                    Terverifikasi
                  </span>
                )}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-8">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Informasi Kontak</h3>

                <div className="flex items-center space-x-3 text-gray-700">
                  <Mail className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="font-medium">{user.email}</p>
                  </div>
                </div>

                {user.phone && (
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Telepon</p>
                      <p className="font-medium">{user.phone}</p>
                    </div>
                  </div>
                )}

                {user.instagram && (
                  <div className="flex items-center space-x-3 text-gray-700">
                    <Instagram className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Instagram</p>
                      <a
                        href={`https://instagram.com/${user.instagram.replace('@', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-blue-600 hover:text-blue-700"
                      >
                        {user.instagram}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3 text-gray-700">
                  <UserIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Jenis Kelamin</p>
                    <p className="font-medium">{user.gender}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  {user.role === 'alumni' ? 'Informasi Alumni' : 'Informasi Guru'}
                </h3>

                {user.role === 'alumni' && alumniProfile && (
                  <>
                    <div className="flex items-center space-x-3 text-gray-700">
                      <GraduationCap className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Jurusan</p>
                        <p className="font-medium">{alumniProfile.major}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-gray-700">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Tahun Kelulusan</p>
                        <p className="font-medium">{alumniProfile.graduation_year}</p>
                      </div>
                    </div>

                    <div className="border-t pt-4 mt-4">
                      <p className="text-sm text-gray-500 mb-2">Riwayat Kelas</p>
                      <div className="space-y-1">
                        <p className="text-sm">
                          <span className="font-medium">Kelas X:</span> {alumniProfile.class_x}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Kelas XI:</span> {alumniProfile.class_xi}
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Kelas XII:</span> {alumniProfile.class_xii}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {user.role === 'teacher' && teacherProfile && (
                  <>
                    <div className="flex items-center space-x-3 text-gray-700">
                      <GraduationCap className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Mata Pelajaran</p>
                        <p className="font-medium">{teacherProfile.major}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-gray-700">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Tahun Mengajar</p>
                        <p className="font-medium">
                          {teacherProfile.start_year}
                          {teacherProfile.end_year ? ` - ${teacherProfile.end_year}` : ' - Sekarang'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 text-gray-700">
                      <div className="w-5 h-5" />
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium">
                          {teacherProfile.is_active ? 'Aktif Mengajar' : 'Tidak Aktif'}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
