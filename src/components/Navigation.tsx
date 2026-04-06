import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, Bell, Upload, User, Menu, X, Play, Home, Compass, Clock, ThumbsUp, PlaySquare, History, Settings as SettingsIcon, BarChart3, FolderOpen, DollarSign, Target, TrendingUp, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { signInWithGoogle, logout } from '../firebase';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const trendingSuggestions = [
    'AI Video Editing',
    'Travel Vlogs 2024',
    'Lo-fi Hip Hop',
    'Next.js 14 Tutorial',
    'Minimalist Home Office'
  ];

  const allSuggestions = [
    ...trendingSuggestions,
    'React tutorials',
    'Modern web design',
    'Minimalist workspace',
    'Tokyo travel guide',
    'Ramen recipe',
    'Cyberpunk 2077 review',
    'Software engineer routine',
    'AI future',
    'Vite vs Webpack',
    'Tailwind CSS tips'
  ];

  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = allSuggestions.filter(s => 
        s.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSuggestions(false);
    }
  };

  const menuItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: PlaySquare, label: 'Shorts', path: '/shorts' },
    { icon: Compass, label: 'Explore', path: '/explore' },
    { icon: PlaySquare, label: 'Subscriptions', path: '/subscriptions' },
    { icon: Clock, label: 'Watch Later', path: '/watch-later' },
    { icon: ThumbsUp, label: 'Liked Videos', path: '/liked' },
    { icon: History, label: 'History', path: '/history' },
    { icon: BarChart3, label: 'Creator Studio', path: '/dashboard' },
    { icon: PlaySquare, label: 'My Content', path: '/content' },
    { icon: FolderOpen, label: 'File Manager', path: '/files' },
    { icon: DollarSign, label: 'Monetization', path: '/monetization' },
    { icon: Target, label: 'Ads Manager', path: '/ads' },
    { icon: Sparkles, label: 'Suggestions', path: '/suggestions' },
    { icon: SettingsIcon, label: 'Settings', path: '/settings' },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-16 bg-background/80 backdrop-blur-md border-b border-border z-50 px-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 hover:bg-muted rounded-full lg:hidden"
          >
            <Menu size={20} />
          </button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Play size={18} fill="white" className="text-white ml-0.5" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight hidden sm:block">VibeStream</span>
          </Link>
        </div>

        <div className="flex-1 max-w-2xl mx-4 relative">
          <form onSubmit={handleSearch} className="relative group">
            <input
              type="text"
              placeholder="Search vibes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery && setShowSuggestions(true)}
              className="w-full bg-muted border border-border rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            />
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-accent" size={18} />
          </form>

          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-muted border border-border rounded-2xl overflow-hidden shadow-2xl z-50">
              {searchQuery.trim() ? (
                suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSearchQuery(s);
                      navigate(`/search?q=${encodeURIComponent(s)}`);
                      setShowSuggestions(false);
                    }}
                    className="w-full px-4 py-3 text-left hover:bg-accent/10 flex items-center gap-3 transition-colors"
                  >
                    <SearchIcon size={14} className="text-muted-foreground" />
                    <span>{s}</span>
                  </button>
                ))
              ) : (
                <div className="p-2">
                  <div className="px-3 py-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                    <TrendingUp size={12} />
                    <span>Trending Suggestions</span>
                  </div>
                  {trendingSuggestions.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setSearchQuery(s);
                        navigate(`/search?q=${encodeURIComponent(s)}`);
                        setShowSuggestions(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-accent/10 flex items-center gap-3 rounded-xl transition-colors"
                    >
                      <SearchIcon size={14} className="text-muted-foreground" />
                      <span>{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {user ? (
            <>
              <Link to="/upload" className="p-2 hover:bg-muted rounded-full transition-colors">
                <Upload size={20} />
              </Link>
              <Link to="/notifications" className="p-2 hover:bg-muted rounded-full transition-colors relative">
                <Bell size={20} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-background"></span>
              </Link>
              <div className="relative group">
                <button className="w-8 h-8 rounded-full overflow-hidden border border-border">
                  <img src={profile?.avatar || user.photoURL || "https://picsum.photos/seed/user/100/100"} alt="Avatar" referrerPolicy="no-referrer" />
                </button>
                <div className="absolute top-full right-0 mt-2 w-48 bg-background border border-border rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 p-2">
                  <div className="px-3 py-2 border-b border-border mb-1">
                    <p className="font-bold text-sm truncate">{profile?.name || user.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <Link to={`/profile/${user.uid}`} className="block px-3 py-2 text-sm hover:bg-muted rounded-lg transition-colors">Your Profile</Link>
                  <Link to="/dashboard" className="block px-3 py-2 text-sm hover:bg-muted rounded-lg transition-colors">Creator Studio</Link>
                  <Link to="/ads" className="block px-3 py-2 text-sm hover:bg-muted rounded-lg transition-colors">Ads Manager</Link>
                  <Link to="/settings" className="block px-3 py-2 text-sm hover:bg-muted rounded-lg transition-colors">Settings</Link>
                  <button 
                    onClick={() => logout()}
                    className="w-full text-left px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          ) : (
            <button 
              onClick={() => signInWithGoogle()}
              className="bg-accent text-white px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-all"
            >
              Sign In
            </button>
          )}
        </div>
      </nav>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-72 bg-background border-r border-border z-[70] lg:hidden flex flex-col p-6 gap-2"
            >
              <div className="flex items-center justify-between mb-8">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                    <Play size={18} fill="white" className="text-white ml-0.5" />
                  </div>
                  <span className="font-display font-bold text-xl tracking-tight">VibeStream</span>
                </Link>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 hover:bg-muted rounded-full"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex flex-col gap-1 overflow-y-auto">
                {menuItems.map((item, i) => (
                  <Link
                    key={i}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-muted transition-colors group"
                  >
                    <item.icon size={20} className="text-muted-foreground group-hover:text-accent transition-colors" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className="mt-auto p-4 bg-muted/50 rounded-2xl">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  © 2024 VibeStream. Built for the next generation of creators.
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export const Sidebar = () => {
  const menuItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: PlaySquare, label: 'Shorts', path: '/shorts' },
    { icon: Compass, label: 'Explore', path: '/explore' },
    { icon: PlaySquare, label: 'Subscriptions', path: '/subscriptions' },
    { icon: Clock, label: 'Watch Later', path: '/watch-later' },
    { icon: ThumbsUp, label: 'Liked Videos', path: '/liked' },
    { icon: History, label: 'History', path: '/history' },
    { icon: BarChart3, label: 'Creator Studio', path: '/dashboard' },
    { icon: PlaySquare, label: 'My Content', path: '/content' },
    { icon: FolderOpen, label: 'File Manager', path: '/files' },
    { icon: DollarSign, label: 'Monetization', path: '/monetization' },
    { icon: Target, label: 'Ads Manager', path: '/ads' },
    { icon: Sparkles, label: 'Suggestions', path: '/suggestions' },
    { icon: SettingsIcon, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-64 bg-background border-r border-border hidden lg:flex flex-col p-4 gap-2">
      {menuItems.map((item, i) => (
        <Link
          key={i}
          to={item.path}
          className="flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-muted transition-colors group"
        >
          <item.icon size={20} className="text-muted-foreground group-hover:text-accent transition-colors" />
          <span className="font-medium">{item.label}</span>
        </Link>
      ))}
      <div className="mt-auto p-4 bg-muted/50 rounded-2xl">
        <p className="text-xs text-muted-foreground leading-relaxed">
          © 2024 VibeStream. Built for the next generation of creators.
        </p>
      </div>
    </aside>
  );
};
