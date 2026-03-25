import { useEffect, useState } from 'react';
import { supabase, News } from '../lib/supabase';
import { Comments } from '../components/Comments';
import { ArrowLeft } from 'lucide-react';

type NewsDetailProps = {
  newsId: string;
  onNavigate: (page: string) => void;
};

export function NewsDetail({ newsId, onNavigate }: NewsDetailProps) {
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNews();
  }, [newsId]);

  const loadNews = async () => {
    try {
      const { data, error } = await supabase
        .from('news')
        .select('*')
        .eq('id', newsId)
        .maybeSingle();

      if (error) throw error;
      setNews(data);
    } catch (error) {
      console.error('Error loading news:', error);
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

  if (!news) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">Berita tidak ditemukan</p>
            <button
              onClick={() => onNavigate('news')}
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
      <div className="container mx-auto max-w-4xl">
        <button
          onClick={() => onNavigate('news')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Berita</span>
        </button>

        <article className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          {news.image_url && (
            <img
              src={news.image_url}
              alt={news.title}
              className="w-full h-96 object-cover"
            />
          )}
          <div className="p-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">{news.title}</h1>
            <p className="text-sm text-gray-500 mb-6">
              {new Date(news.created_at).toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
              {news.content}
            </div>
          </div>
        </article>

        <Comments contentType="news" contentId={newsId} />
      </div>
    </div>
  );
}
