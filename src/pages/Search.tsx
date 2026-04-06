import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MOCK_VIDEOS, Video } from '../types';
import { VideoCard } from '../components/VideoCard';
import { SlidersHorizontal, Calendar, Eye, Clock, Search as SearchIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [results, setResults] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Relevance');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const loaderRef = useRef<HTMLDivElement>(null);

  const filters = [
    { name: 'Upload Date', icon: Calendar },
    { name: 'Views', icon: Eye },
    { name: 'Duration', icon: Clock },
  ];

  const suggestions = [
    'Modern workspace design',
    'AI future trends 2024',
    'Tokyo hidden gems',
    'Perfect ramen recipe',
    'Cyberpunk 2077 phantom liberty',
    'Software engineer routine'
  ];

  useEffect(() => {
    setIsLoading(true);
    setPage(1);
    // Simulate API call
    setTimeout(() => {
      const filtered = MOCK_VIDEOS.filter(v => 
        v.title.toLowerCase().includes(query.toLowerCase()) ||
        v.author.name.toLowerCase().includes(query.toLowerCase()) ||
        v.category.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setIsLoading(false);
      setHasMore(filtered.length > 0);
    }, 800);
  }, [query]);

  // Mock infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && hasMore) {
          loadMore();
        }
      },
      { threshold: 1.0 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => observer.disconnect();
  }, [isLoading, hasMore]);

  const loadMore = () => {
    if (page >= 3) {
      setHasMore(false);
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setResults(prev => [...prev, ...MOCK_VIDEOS.slice(0, 4)]);
      setPage(p => p + 1);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">
            {query ? `Results for "${query}"` : 'Explore Vibes'}
          </h1>
          <p className="text-muted-foreground text-sm font-medium mt-1">
            Found {results.length * page} videos matching your search
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full border transition-all font-bold text-sm",
              showFilters ? "bg-accent border-accent text-white" : "bg-muted border-border hover:border-muted-foreground"
            )}
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
          </button>
          
          <div className="hidden sm:flex items-center bg-muted rounded-full p-1 border border-border">
            {['Relevance', 'Latest', 'Top'].map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold transition-all",
                  activeFilter === f ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-6 bg-muted/30 border border-border rounded-3xl">
              {filters.map((filter) => (
                <div key={filter.name} className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                    <filter.icon size={14} />
                    <span>{filter.name}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {['Last hour', 'Today', 'This week', 'This month'].map((opt) => (
                      <button key={opt} className="text-sm text-left py-1.5 px-3 rounded-lg hover:bg-muted transition-colors font-medium">
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10">
        {results.map((video, i) => (
          <VideoCard key={`${video.id}-${i}`} video={video} />
        ))}
      </div>

      {/* Suggestions for empty or end of results */}
      {!isLoading && results.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
            <SearchIcon size={32} className="text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">No vibes found</h2>
          <p className="text-muted-foreground mb-8">Try different keywords or explore our suggestions</p>
          <div className="flex flex-wrap justify-center gap-2 max-w-2xl">
            {suggestions.map((s) => (
              <Link 
                key={s} 
                to={`/search?q=${encodeURIComponent(s)}`}
                className="px-4 py-2 bg-muted hover:bg-border rounded-full text-sm font-medium transition-colors"
              >
                {s}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Loading State / Infinite Scroll Trigger */}
      <div ref={loaderRef} className="py-10 flex justify-center">
        {isLoading && (
          <div className="flex items-center gap-3 text-accent font-bold">
            <Loader2 className="animate-spin" size={24} />
            <span>Loading more vibes...</span>
          </div>
        )}
        {!hasMore && results.length > 0 && (
          <p className="text-muted-foreground font-medium">You've reached the end of the vibes ✨</p>
        )}
      </div>
    </div>
  );
};
