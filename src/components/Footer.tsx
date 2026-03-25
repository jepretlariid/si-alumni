import { Mail, School } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <School className="w-6 h-6" />
              <span className="font-bold text-lg">SMKS BINONG PERMAI</span>
            </div>
            <p className="text-gray-400 text-sm">
              Sistem Informasi Alumni yang menghubungkan alumni, guru, dan sekolah dalam satu platform.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Kontak</h3>
            <div className="flex items-center space-x-2 text-gray-400">
              <Mail className="w-5 h-5" />
              <a href="mailto:miftahuliman@jepretlari.id" className="hover:text-white transition-colors">
                miftahuliman@jepretlari.id
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-lg mb-4">Tentang</h3>
            <p className="text-gray-400 text-sm">
              Platform ini dirancang untuk memudahkan pendataan alumni dan berbagi informasi mengenai kegiatan sekolah.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-400 text-sm">
          <p>&copy; {new Date().getFullYear()} SMKS BINONG PERMAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
