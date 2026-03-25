import { useEffect, useState } from 'react';
import { supabase, User, News, Activity, GalleryAlbum } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Settings, Users, Newspaper, Calendar, Image as ImageIcon, Upload, Download, Trash2, Check, X } from 'lucide-react';

type AdminDashboardProps = {
  onNavigate: (page: string) => void;
};

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'settings' | 'users' | 'news' | 'activities' | 'gallery'>('users');
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [approvedUsers, setApprovedUsers] = useState<User[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [loading, setLoading] = useState(true);

  const [siteSettings, setSiteSettings] = useState({
    site_title: '',
    site_slogan: '',
    hero_background_url: '',
    logo_url: '',
  });

  useEffect(() => {
    if (user?.role !== 'superadmin') {
      onNavigate('home');
      return;
    }
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      const [usersRes, newsRes, activitiesRes, albumsRes, settingsRes] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: false }),
        supabase.from('news').select('*').order('created_at', { ascending: false }),
        supabase.from('activities').select('*').order('created_at', { ascending: false }),
        supabase.from('gallery_albums').select('*').order('created_at', { ascending: false }),
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
      ]);

      if (usersRes.data) {
        setPendingUsers(usersRes.data.filter((u) => u.status === 'pending'));
        setApprovedUsers(usersRes.data.filter((u) => u.status === 'approved'));
      }
      setNews(newsRes.data || []);
      setActivities(activitiesRes.data || []);
      setAlbums(albumsRes.data || []);
      if (settingsRes.data) {
        setSiteSettings(settingsRes.data);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveUser = async (userId: string) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({ status: 'approved', approved_at: new Date().toISOString() })
        .eq('id', userId);

      if (error) throw error;
      await loadData();
      alert('User berhasil disetujui');
    } catch (error) {
      console.error('Error approving user:', error);
      alert('Gagal menyetujui user');
    }
  };

  const handleRejectUser = async (userId: string) => {
    if (!confirm('Tolak pendaftaran user ini?')) return;

    try {
      const { error } = await supabase.from('users').update({ status: 'rejected' }).eq('id', userId);
      if (error) throw error;
      await loadData();
      alert('User berhasil ditolak');
    } catch (error) {
      console.error('Error rejecting user:', error);
      alert('Gagal menolak user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Hapus user ini? Tindakan ini tidak dapat dibatalkan.')) return;

    try {
      const { error } = await supabase.from('users').delete().eq('id', userId);
      if (error) throw error;
      await loadData();
      alert('User berhasil dihapus');
    } catch (error) {
      console.error('Error deleting user:', error);
      alert('Gagal menghapus user');
    }
  };

  const handleSaveSettings = async () => {
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({
          site_title: siteSettings.site_title,
          site_slogan: siteSettings.site_slogan,
          hero_background_url: siteSettings.hero_background_url,
          logo_url: siteSettings.logo_url,
          updated_at: new Date().toISOString(),
          updated_by: user?.id,
        })
        .eq('id', (await supabase.from('site_settings').select('id').limit(1).single()).data.id);

      if (error) throw error;
      alert('Pengaturan berhasil disimpan');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Gagal menyimpan pengaturan');
    }
  };

  const handleCreateNews = async () => {
    const title = prompt('Judul berita:');
    if (!title) return;
    const content = prompt('Isi berita:');
    if (!content) return;
    const imageUrl = prompt('URL gambar (opsional):') || null;

    try {
      const { error } = await supabase.from('news').insert({
        title,
        content,
        image_url: imageUrl,
        created_by: user?.id,
      });

      if (error) throw error;
      await loadData();
      alert('Berita berhasil dibuat');
    } catch (error) {
      console.error('Error creating news:', error);
      alert('Gagal membuat berita');
    }
  };

  const handleDeleteNews = async (newsId: string) => {
    if (!confirm('Hapus berita ini?')) return;

    try {
      const { error } = await supabase.from('news').delete().eq('id', newsId);
      if (error) throw error;
      await loadData();
      alert('Berita berhasil dihapus');
    } catch (error) {
      console.error('Error deleting news:', error);
      alert('Gagal menghapus berita');
    }
  };

  const handleCreateActivity = async () => {
    const title = prompt('Judul kegiatan:');
    if (!title) return;
    const content = prompt('Deskripsi kegiatan:');
    if (!content) return;
    const imageUrl = prompt('URL gambar (opsional):') || null;
    const eventDate = prompt('Tanggal kegiatan (YYYY-MM-DD, opsional):') || null;

    try {
      const { error } = await supabase.from('activities').insert({
        title,
        content,
        image_url: imageUrl,
        event_date: eventDate,
        created_by: user?.id,
      });

      if (error) throw error;
      await loadData();
      alert('Kegiatan berhasil dibuat');
    } catch (error) {
      console.error('Error creating activity:', error);
      alert('Gagal membuat kegiatan');
    }
  };

  const handleDeleteActivity = async (activityId: string) => {
    if (!confirm('Hapus kegiatan ini?')) return;

    try {
      const { error } = await supabase.from('activities').delete().eq('id', activityId);
      if (error) throw error;
      await loadData();
      alert('Kegiatan berhasil dihapus');
    } catch (error) {
      console.error('Error deleting activity:', error);
      alert('Gagal menghapus kegiatan');
    }
  };

  const handleCreateAlbum = async () => {
    const title = prompt('Judul album:');
    if (!title) return;
    const description = prompt('Deskripsi album (opsional):') || null;
    const coverUrl = prompt('URL cover album (opsional):') || null;

    try {
      const { error } = await supabase.from('gallery_albums').insert({
        title,
        description,
        cover_image_url: coverUrl,
        created_by: user?.id,
      });

      if (error) throw error;
      await loadData();
      alert('Album berhasil dibuat');
    } catch (error) {
      console.error('Error creating album:', error);
      alert('Gagal membuat album');
    }
  };

  const handleDeleteAlbum = async (albumId: string) => {
    if (!confirm('Hapus album ini beserta semua fotonya?')) return;

    try {
      const { error } = await supabase.from('gallery_albums').delete().eq('id', albumId);
      if (error) throw error;
      await loadData();
      alert('Album berhasil dihapus');
    } catch (error) {
      console.error('Error deleting album:', error);
      alert('Gagal menghapus album');
    }
  };

  const handleDownloadData = async () => {
    try {
      const { data, error } = await supabase.from('users').select('*');
      if (error) throw error;

      const csv = [
        ['Email', 'Name', 'Role', 'Status', 'Gender', 'Phone', 'Instagram'].join(','),
        ...data.map((u) =>
          [u.email, u.full_name, u.role, u.status, u.gender, u.phone, u.instagram].join(',')
        ),
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'alumni-data.csv';
      a.click();
    } catch (error) {
      console.error('Error downloading data:', error);
      alert('Gagal mengunduh data');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'users', label: 'Manajemen User', icon: Users },
    { id: 'news', label: 'Berita', icon: Newspaper },
    { id: 'activities', label: 'Kegiatan', icon: Calendar },
    { id: 'gallery', label: 'Galeri', icon: ImageIcon },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Admin</h1>

        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center space-x-2 px-6 py-4 font-medium whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'users' && (
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">Pendaftaran Pending ({pendingUsers.length})</h2>
                  </div>
                  {pendingUsers.length > 0 ? (
                    <div className="space-y-4">
                      {pendingUsers.map((u) => (
                        <div key={u.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-lg">{u.full_name}</h3>
                              <p className="text-sm text-gray-600">{u.email}</p>
                              <p className="text-sm text-gray-500">
                                {u.role === 'alumni' ? 'Alumni' : 'Guru'} • {u.gender}
                              </p>
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleApproveUser(u.id)}
                                className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"
                              >
                                <Check className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => handleRejectUser(u.id)}
                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">Tidak ada pendaftaran pending</p>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">User Terdaftar ({approvedUsers.length})</h2>
                    <button
                      onClick={handleDownloadData}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Data</span>
                    </button>
                  </div>
                  {approvedUsers.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nama</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Role</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Aksi</th>
                          </tr>
                        </thead>
                        <tbody>
                          {approvedUsers.map((u) => (
                            <tr key={u.id} className="border-t">
                              <td className="px-4 py-3 text-sm">{u.full_name}</td>
                              <td className="px-4 py-3 text-sm">{u.email}</td>
                              <td className="px-4 py-3 text-sm">
                                {u.role === 'alumni' ? 'Alumni' : 'Guru'}
                              </td>
                              <td className="px-4 py-3 text-sm">
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">Belum ada user terdaftar</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'news' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Berita ({news.length})</h2>
                  <button
                    onClick={handleCreateNews}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Buat Berita
                  </button>
                </div>
                {news.length > 0 ? (
                  <div className="space-y-4">
                    {news.map((item) => (
                      <div key={item.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{item.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{item.content}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            {new Date(item.created_at).toLocaleDateString('id-ID')}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteNews(item.id)}
                          className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Belum ada berita</p>
                )}
              </div>
            )}

            {activeTab === 'activities' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Kegiatan ({activities.length})</h2>
                  <button
                    onClick={handleCreateActivity}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Buat Kegiatan
                  </button>
                </div>
                {activities.length > 0 ? (
                  <div className="space-y-4">
                    {activities.map((item) => (
                      <div key={item.id} className="border border-gray-200 rounded-lg p-4 flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{item.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{item.content}</p>
                          <p className="text-xs text-gray-400 mt-2">
                            {item.event_date
                              ? new Date(item.event_date).toLocaleDateString('id-ID')
                              : 'Tanggal tidak ditentukan'}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteActivity(item.id)}
                          className="ml-4 p-2 text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Belum ada kegiatan</p>
                )}
              </div>
            )}

            {activeTab === 'gallery' && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">Album Galeri ({albums.length})</h2>
                  <button
                    onClick={handleCreateAlbum}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Buat Album
                  </button>
                </div>
                {albums.length > 0 ? (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {albums.map((album) => (
                      <div key={album.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        {album.cover_image_url ? (
                          <img src={album.cover_image_url} alt={album.title} className="w-full h-40 object-cover" />
                        ) : (
                          <div className="w-full h-40 bg-gray-100 flex items-center justify-center">
                            <ImageIcon className="w-12 h-12 text-gray-300" />
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className="font-semibold">{album.title}</h3>
                          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{album.description}</p>
                          <button
                            onClick={() => handleDeleteAlbum(album.id)}
                            className="mt-3 text-red-600 hover:text-red-700 text-sm"
                          >
                            Hapus Album
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Belum ada album galeri</p>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="max-w-2xl">
                <h2 className="text-xl font-semibold mb-6">Pengaturan Website</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Judul Website</label>
                    <input
                      type="text"
                      value={siteSettings.site_title}
                      onChange={(e) => setSiteSettings({ ...siteSettings, site_title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Slogan Website</label>
                    <input
                      type="text"
                      value={siteSettings.site_slogan}
                      onChange={(e) => setSiteSettings({ ...siteSettings, site_slogan: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">URL Background Hero</label>
                    <input
                      type="text"
                      value={siteSettings.hero_background_url}
                      onChange={(e) => setSiteSettings({ ...siteSettings, hero_background_url: e.target.value })}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">URL Logo</label>
                    <input
                      type="text"
                      value={siteSettings.logo_url}
                      onChange={(e) => setSiteSettings({ ...siteSettings, logo_url: e.target.value })}
                      placeholder="https://example.com/logo.png"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <button
                    onClick={handleSaveSettings}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Simpan Pengaturan
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
