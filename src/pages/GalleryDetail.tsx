import { useEffect, useState } from 'react';
import { supabase, GalleryAlbum, GalleryPhoto } from '../lib/supabase';
import { Comments } from '../components/Comments';
import { ArrowLeft } from 'lucide-react';

type GalleryDetailProps = {
  albumId: string;
  onNavigate: (page: string) => void;
};

export function GalleryDetail({ albumId, onNavigate }: GalleryDetailProps) {
  const [album, setAlbum] = useState<GalleryAlbum | null>(null);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlbum();
  }, [albumId]);

  const loadAlbum = async () => {
    try {
      const [albumRes, photosRes] = await Promise.all([
        supabase.from('gallery_albums').select('*').eq('id', albumId).maybeSingle(),
        supabase.from('gallery_photos').select('*').eq('album_id', albumId).order('created_at'),
      ]);

      if (albumRes.error) throw albumRes.error;
      if (photosRes.error) throw photosRes.error;

      setAlbum(albumRes.data);
      setPhotos(photosRes.data || []);
    } catch (error) {
      console.error('Error loading album:', error);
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

  if (!album) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">Album tidak ditemukan</p>
            <button
              onClick={() => onNavigate('gallery')}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <button
          onClick={() => onNavigate('gallery')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Galeri</span>
        </button>

        <div className="bg-white rounded-lg shadow-md p-8 mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">{album.title}</h1>
          {album.description && (
            <p className="text-gray-600 mb-6">{album.description}</p>
          )}

          {photos.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="aspect-square overflow-hidden rounded-lg bg-gray-100">
                  <img
                    src={photo.photo_url}
                    alt={photo.caption || 'Photo'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform"
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Belum ada foto di album ini</p>
          )}
        </div>

        <Comments contentType="gallery" contentId={albumId} />
      </div>
    </div>
  );
}
