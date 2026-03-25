import { useEffect, useState } from 'react';
import { supabase, SiteSettings, News, Activity } from '../lib/supabase';
import { Users, GraduationCap, Calendar, Image as ImageIcon, ArrowRight } from 'lucide-react';

type HomeProps = {
  onNavigate: (page: string, id?: string) => void;
};

export function Home({ onNavigate }: HomeProps) {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [stats, setStats] = useState({ alumni: 0, teachers: 0, activities: 0, gallery: 0 });
  const [latestNews, setLatestNews] = useState<News[]>([]);
  const [latestActivities, setLatestActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [settingsRes, alumniRes, teachersRes, activitiesRes, galleryRes, newsRes, activityPostsRes] = await Promise.all([
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
        supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'alumni').eq('status', 'approved'),
        supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'teacher').eq('status', 'approved'),
        supabase.from('activities').select('id', { count: 'exact', head: true }),
        supabase.from('gallery_albums').select('id', { count: 'exact', head: true }),
        supabase.from('news').select('*').order('created_at', { ascending: false }).limit(2),
        supabase.from('activities').select('*').order('created_at', { ascending: false }).limit(2),
      ]);

      if (settingsRes.data) setSettings(settingsRes.data);
      setStats({
        alumni: alumniRes.count || 0,
        teachers: teachersRes.count || 0,
        activities: activitiesRes.count || 0,
        gallery: galleryRes.count || 0,
      });
      setLatestNews(newsRes.data || []);
      setLatestActivities(activityPostsRes.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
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

  return (
    <div>
      <section
        className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-32"
        style={settings?.hero_background_url ? {
          backgroundImage: `linear-gradient(rgba(30, 58, 138, 0.85), rgba(29, 78, 216, 0.85)), url(${settings.hero_background_url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        } : {}}
      >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              {settings?.site_title || 'Sistem Informasi Alumni SMKS BINONG PERMAI'}
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-12">
              {settings?.site_slogan || 'Menghubungkan Alumni, Membangun Masa Depan'}
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <Users className="w-10 h-10 mx-auto mb-3" />
                <div className="text-3xl font-bold mb-1">{stats.alumni}</div>
                <div className="text-sm text-blue-100">Alumni</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <GraduationCap className="w-10 h-10 mx-auto mb-3" />
                <div className="text-3xl font-bold mb-1">{stats.teachers}</div>
                <div className="text-sm text-blue-100">Guru</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <Calendar className="w-10 h-10 mx-auto mb-3" />
                <div className="text-3xl font-bold mb-1">{stats.activities}</div>
                <div className="text-sm text-blue-100">Kegiatan</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <ImageIcon className="w-10 h-10 mx-auto mb-3" />
                <div className="text-3xl font-bold mb-1">{stats.gallery}</div>
                <div className="text-sm text-blue-100">Galeri</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Berita Terkini</h2>
          {latestNews.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {latestNews.map((news) => (
                <div
                  key={news.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => onNavigate('news-detail', news.id)}
                >
                  {news.image_url && (
                    <img src={news.image_url} alt={news.title} className="w-full h-48 object-cover" />
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{news.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">{news.content}</p>
                    <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium">
                      <span>Baca Selengkapnya</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">Belum ada berita terkini</p>
          )}
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Kegiatan Terkini</h2>
          {latestActivities.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {latestActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
                  onClick={() => onNavigate('activity-detail', activity.id)}
                >
                  {activity.image_url && (
                    <img src={activity.image_url} alt={activity.title} className="w-full h-48 object-cover" />
                  )}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">{activity.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">{activity.content}</p>
                    <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium">
                      <span>Lihat Detail</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">Belum ada kegiatan terkini</p>
          )}
        </div>
      </section>
    </div>
  );
}
