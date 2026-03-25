import { useEffect, useState } from 'react';
import { supabase, User, AlumniProfile } from '../lib/supabase';
import { Instagram, Search } from 'lucide-react';

type AlumniWithProfile = User & {
  alumni_profiles: AlumniProfile;
};

export function Alumni() {
  const [alumni, setAlumni] = useState<AlumniWithProfile[]>([]);
  const [filteredAlumni, setFilteredAlumni] = useState<AlumniWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterYear, setFilterYear] = useState('');

  useEffect(() => {
    loadAlumni();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchTerm, filterYear, alumni]);

  const loadAlumni = async () => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*, alumni_profiles(*)')
        .eq('role', 'alumni')
        .eq('status', 'approved')
        .order('full_name');

      if (error) throw error;
      setAlumni(data as AlumniWithProfile[]);
      setFilteredAlumni(data as AlumniWithProfile[]);
    } catch (error) {
      console.error('Error loading alumni:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...alumni];

    if (searchTerm) {
      filtered = filtered.filter(
        (a) =>
          a.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.alumni_profiles?.major.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterYear) {
      filtered = filtered.filter((a) => a.alumni_profiles?.graduation_year.toString() === filterYear);
    }

    setFilteredAlumni(filtered);
  };

  const uniqueYears = Array.from(
    new Set(alumni.map((a) => a.alumni_profiles?.graduation_year).filter(Boolean))
  ).sort((a, b) => b - a);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Data Alumni</h1>
          <p className="text-gray-600">Daftar alumni yang telah terdaftar di sistem</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Cari nama atau jurusan..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Semua Tahun</option>
              {uniqueYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredAlumni.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredAlumni.map((alumnus) => (
              <div key={alumnus.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                  {alumnus.profile_photo_url ? (
                    <img
                      src={alumnus.profile_photo_url}
                      alt={alumnus.full_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-6xl font-bold text-blue-300">
                      {alumnus.full_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-lg text-gray-800 mb-1">{alumnus.full_name}</h3>
                  <p className="text-sm text-gray-600 mb-1">{alumnus.alumni_profiles?.major}</p>
                  <p className="text-sm text-gray-500 mb-3">Tahun Lulus: {alumnus.alumni_profiles?.graduation_year}</p>
                  {alumnus.instagram && (
                    <a
                      href={`https://instagram.com/${alumnus.instagram.replace('@', '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 text-sm"
                    >
                      <Instagram className="w-4 h-4" />
                      <span>{alumnus.instagram}</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <p className="text-gray-500 text-lg">Tidak ada alumni yang ditemukan</p>
          </div>
        )}
      </div>
    </div>
  );
}
