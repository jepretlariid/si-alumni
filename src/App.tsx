import { useState } from 'react';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Alumni } from './pages/Alumni';
import { Gallery } from './pages/Gallery';
import { GalleryDetail } from './pages/GalleryDetail';
import { Activities } from './pages/Activities';
import { ActivityDetail } from './pages/ActivityDetail';
import { News } from './pages/News';
import { NewsDetail } from './pages/NewsDetail';
import { Register } from './pages/Register';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';

type Page =
  | 'home'
  | 'alumni'
  | 'gallery'
  | 'gallery-detail'
  | 'activities'
  | 'activity-detail'
  | 'news'
  | 'news-detail'
  | 'register'
  | 'login'
  | 'profile'
  | 'admin-dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [selectedId, setSelectedId] = useState<string>('');

  const handleNavigate = (page: string, id?: string) => {
    setCurrentPage(page as Page);
    if (id) setSelectedId(id);
    window.scrollTo(0, 0);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={handleNavigate} />;
      case 'alumni':
        return <Alumni />;
      case 'gallery':
        return <Gallery onNavigate={handleNavigate} />;
      case 'gallery-detail':
        return <GalleryDetail albumId={selectedId} onNavigate={handleNavigate} />;
      case 'activities':
        return <Activities onNavigate={handleNavigate} />;
      case 'activity-detail':
        return <ActivityDetail activityId={selectedId} onNavigate={handleNavigate} />;
      case 'news':
        return <News onNavigate={handleNavigate} />;
      case 'news-detail':
        return <NewsDetail newsId={selectedId} onNavigate={handleNavigate} />;
      case 'register':
        return <Register onNavigate={handleNavigate} />;
      case 'login':
        return <Login onNavigate={handleNavigate} />;
      case 'profile':
        return <Profile onNavigate={handleNavigate} />;
      case 'admin-dashboard':
        return <AdminDashboard onNavigate={handleNavigate} />;
      default:
        return <Home onNavigate={handleNavigate} />;
    }
  };

  if (currentPage === 'register' || currentPage === 'login' || currentPage === 'admin-dashboard') {
    return renderPage();
  }

  return (
    <Layout onNavigate={handleNavigate} currentPage={currentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;
