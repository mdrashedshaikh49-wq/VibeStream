import React, { useState, useEffect } from 'react';
import { TrendingUp, Sparkles, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { VideoCard } from '../components/VideoCard';
import { db, collection, query, where, orderBy, onSnapshot, handleFirestoreError, OperationType } from '../firebase';

export const Home = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const vRef = collection(db, 'videos');
    let q = query(vRef, where('visibility', '==', 'public'), orderBy('createdAt', 'desc'));

    if (activeCategory !== 'All') {
      q = query(vRef, where('visibility', '==', 'public'), where('category', '==', activeCategory), orderBy('createdAt', 'desc'));
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const vData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVideos(vData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
    });

    return () => unsubscribe();
  }, [activeCategory]);

  const categories = ['All', 'Technology', 'Design', 'Travel', 'Cooking', 'Gaming', 'Lifestyle', 'Music', 'Education'];
  
  const trendingVideos = videos.slice(0, 4);
  const recommendedVideos = videos.slice(4, 12);
  const freshVideos = videos;

  return (
    <div className="space-y-10">
      {/* Categories Bar */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 sticky top-16 bg-background/95 backdrop-blur-sm z-10 -mx-4 px-4 sm:-mx-6 sm:px-6">
        {categories.map((cat, i) => (
          <button
            key={i}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat ? 'bg-accent text-white' : 'bg-muted hover:bg-border text-muted-foreground'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-accent/30 border-t-accent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Trending Section */}
          {trendingVideos.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-500/10 text-orange-500 rounded-lg flex items-center justify-center">
                    <TrendingUp size={20} />
                  </div>
                  <h2 className="text-xl font-display font-bold tracking-tight">Trending Now</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                {trendingVideos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </section>
          )}

          {/* Recommended Section */}
          {recommendedVideos.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-500/10 text-purple-500 rounded-lg flex items-center justify-center">
                    <Sparkles size={20} />
                  </div>
                  <h2 className="text-xl font-display font-bold tracking-tight">Recommended for you</h2>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                {recommendedVideos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </section>
          )}

          {/* General Feed */}
          <section className="space-y-4">
            <h2 className="text-xl font-display font-bold tracking-tight px-1">Fresh Vibes</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
              {freshVideos.map((video) => (
                <VideoCard key={`fresh-${video.id}`} video={video} />
              ))}
            </div>
            {freshVideos.length === 0 && (
              <div className="text-center py-20 bg-muted/20 rounded-[2rem] border border-dashed border-border">
                <p className="text-muted-foreground font-medium">No vibes found in this category yet.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
