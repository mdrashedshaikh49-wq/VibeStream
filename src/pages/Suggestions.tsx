import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, History, User } from 'lucide-react';
import { motion } from 'motion/react';
import { VideoCard } from '../components/VideoCard';
import { db, collection, query, where, orderBy, limit, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';

export const Suggestions = () => {
  const [suggestedVideos, setSuggestedVideos] = useState<any[]>([]);
  const [trendingVideos, setTrendingVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const vRef = collection(db, 'videos');
    
    // For "Suggested", we'll just fetch some public videos for now
    // In a real app, this would be based on user history/preferences
    const qSuggested = query(vRef, where('visibility', '==', 'public'), limit(12));
    const qTrending = query(vRef, where('visibility', '==', 'public'), orderBy('views', 'desc'), limit(8));

    const unsubSuggested = onSnapshot(qSuggested, (snapshot) => {
      const vData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setSuggestedVideos(vData);
      if (loading) setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
    });

    const unsubTrending = onSnapshot(qTrending, (snapshot) => {
      const vData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTrendingVideos(vData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
    });

    return () => {
      unsubSuggested();
      unsubTrending();
    };
  }, []);

  return (
    <div className="space-y-12 pb-20">
      <header className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-accent/10 text-accent rounded-2xl flex items-center justify-center">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Suggestions</h1>
            <p className="text-muted-foreground font-medium">Vibes picked just for you</p>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-accent/30 border-t-accent rounded-full animate-spin"></div>
        </div>
      ) : (
        <>
          {/* Personal Suggestions */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <User size={20} className="text-accent" />
              <h2 className="text-xl font-bold tracking-tight">Based on your interests</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
              {suggestedVideos.map((video) => (
                <VideoCard key={`suggested-${video.id}`} video={video} />
              ))}
            </div>
            {suggestedVideos.length === 0 && (
              <div className="text-center py-20 bg-muted/20 rounded-[2rem] border border-dashed border-border">
                <p className="text-muted-foreground font-medium">Start watching to get personalized suggestions!</p>
              </div>
            )}
          </section>

          {/* Trending Suggestions */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <TrendingUp size={20} className="text-orange-500" />
              <h2 className="text-xl font-bold tracking-tight">Trending Suggestions</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
              {trendingVideos.map((video) => (
                <VideoCard key={`trending-${video.id}`} video={video} />
              ))}
            </div>
          </section>

          {/* History Based */}
          <section className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <History size={20} className="text-blue-500" />
              <h2 className="text-xl font-bold tracking-tight">Because you watched...</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
              {suggestedVideos.slice(0, 4).map((video) => (
                <VideoCard key={`history-${video.id}`} video={video} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
