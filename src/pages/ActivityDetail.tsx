import { useEffect, useState } from 'react';
import { supabase, Activity } from '../lib/supabase';
import { Comments } from '../components/Comments';
import { ArrowLeft, Calendar } from 'lucide-react';

type ActivityDetailProps = {
  activityId: string;
  onNavigate: (page: string) => void;
};

export function ActivityDetail({ activityId, onNavigate }: ActivityDetailProps) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivity();
  }, [activityId]);

  const loadActivity = async () => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('id', activityId)
        .maybeSingle();

      if (error) throw error;
      setActivity(data);
    } catch (error) {
      console.error('Error loading activity:', error);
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

  if (!activity) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-500">Kegiatan tidak ditemukan</p>
            <button
              onClick={() => onNavigate('activities')}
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
          onClick={() => onNavigate('activities')}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Kembali ke Kegiatan</span>
        </button>

        <article className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          {activity.image_url && (
            <img
              src={activity.image_url}
              alt={activity.title}
              className="w-full h-96 object-cover"
            />
          )}
          <div className="p-8">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">{activity.title}</h1>
            {activity.event_date && (
              <div className="flex items-center space-x-2 text-gray-600 mb-6">
                <Calendar className="w-5 h-5" />
                <span>
                  {new Date(activity.event_date).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              </div>
            )}
            <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
              {activity.content}
            </div>
          </div>
        </article>

        <Comments contentType="activity" contentId={activityId} />
      </div>
    </div>
  );
}
