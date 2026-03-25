import { useAuth } from '../contexts/AuthContext';
import { LogIn, LogOut, UserPlus, School } from 'lucide-react';

type NavbarProps = {
  onNavigate: (page: string) => void;
  currentPage: string;
};

export function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const { user, signOut } = useAuth();

  const menuItems = [
    { id: 'home', label: 'Beranda' },
    { id: 'alumni', label: 'Alumni' },
    { id: 'gallery', label: 'Galeri' },
    { id: 'activities', label: 'Kegiatan' },
    { id: 'news', label: 'Berita' },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigate('home')}>
            <School className="w-8 h-8 text-blue-600" />
            <span className="font-bold text-xl text-gray-800">SMKS BINONG PERMAI</span>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`font-medium transition-colors ${
                  currentPage === item.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-700 hover:text-blue-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-3">
            {user ? (
              <>
                {user.role === 'superadmin' && (
                  <button
                    onClick={() => onNavigate('admin-dashboard')}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
                  >
                    Dashboard Admin
                  </button>
                )}
                {(user.role === 'alumni' || user.role === 'teacher') && (
                  <button
                    onClick={() => onNavigate('profile')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Profil
                  </button>
                )}
                <button
                  onClick={signOut}
                  className="flex items-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Keluar</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('register')}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Registrasi</span>
                </button>
                <button
                  onClick={() => onNavigate('login')}
                  className="flex items-center space-x-2 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Portal Login</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
