import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar, Sidebar } from './components/Navigation';
import { Home } from './pages/Home';
import { Watch } from './pages/Watch';
import { Profile } from './pages/Profile';
import { Upload } from './pages/Upload';
import { Search } from './pages/Search';
import { Shorts } from './pages/Shorts';
import { Notifications } from './pages/Notifications';
import { Settings } from './pages/Settings';
import { CreatorDashboard } from './pages/CreatorDashboard';
import { VideoEditor } from './pages/VideoEditor';
import { VideoGallery } from './pages/VideoGallery';
import { FileManager } from './pages/FileManager';
import { MonetizationDashboard } from './pages/MonetizationDashboard';
import { AdvertiserDashboard } from './pages/AdvertiserDashboard';
import { Suggestions } from './pages/Suggestions';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isWatchPage = location.pathname.startsWith('/watch/');

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="flex pt-16">
        {!isWatchPage && <Sidebar />}
        <main className={`flex-1 p-4 sm:p-6 transition-all ${!isWatchPage ? 'lg:ml-64' : 'max-w-7xl mx-auto'}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/profile/:id" element={<Profile />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/search" element={<Search />} />
            <Route path="/shorts" element={<Shorts />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/dashboard" element={<CreatorDashboard />} />
            <Route path="/editor" element={<VideoEditor />} />
            <Route path="/content" element={<VideoGallery />} />
            <Route path="/files" element={<FileManager />} />
            <Route path="/monetization" element={<MonetizationDashboard />} />
            <Route path="/ads" element={<AdvertiserDashboard />} />
            <Route path="/suggestions" element={<Suggestions />} />
            {/* Fallback for other routes */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}
