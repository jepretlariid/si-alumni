import { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

type LayoutProps = {
  children: ReactNode;
  onNavigate: (page: string) => void;
  currentPage: string;
};

export function Layout({ children, onNavigate, currentPage }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage={currentPage} />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
