import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { MOCK_VIDEOS, Video } from '../types';
import { VideoCard } from '../components/VideoCard';
import { Settings, Share2, Edit3, Plus, PlayCircle, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Playlist {
  id: string;
  title: string;
  thumbnail: string;
  videoCount: number;
}

const MOCK_PLAYLISTS: Playlist[] = [
  { id: 'p1', title: 'Favorite Tech Reviews', thumbnail: 'https://picsum.photos/seed/tech-p/400/225', videoCount: 12 },
  { id: 'p2', title: 'Travel Inspiration', thumbnail: 'https://picsum.photos/seed/travel-p/400/225', videoCount: 8 },
  { id: 'p3', title: 'Cooking Masterclass', thumbnail: 'https://picsum.photos/seed/cook-p/400/225', videoCount: 15 },
];

export const Profile = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Videos');
  
  const author = MOCK_VIDEOS.find(v => v.author.id === id)?.author || MOCK_VIDEOS[0].author;
  const userVideos = MOCK_VIDEOS.filter(v => v.author.id === id);
  const likedVideos = MOCK_VIDEOS.slice(0, 3); // Mock liked videos

  const tabs = [
    { name: 'Videos', icon: PlayCircle },
    { name: 'Playlists', icon: Plus },
    { name: 'Liked', icon: Heart },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Cover Image */}
      <div className="relative h-48 sm:h-80 rounded-[2rem] overflow-hidden bg-muted group">
        <img
          src={`https://picsum.photos/seed/${id}/1920/600`}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
          alt="Cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Profile Header */}
      <div className="px-4 sm:px-8">
        <div className="flex flex-col md:flex-row items-center md:items-end gap-6 -mt-16 sm:-mt-24 relative z-10">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-32 h-32 sm:w-48 sm:h-48 rounded-full border-[6px] border-background overflow-hidden bg-muted shadow-2xl ring-1 ring-white/10"
          >
            <img
              src={author.avatar}
              alt={author.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </motion.div>
          
          <div className="flex-1 text-center md:text-left pb-4">
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2">
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight">{author.name}</h1>
              <div className="flex justify-center md:justify-start gap-2">
                <button className="bg-muted hover:bg-border p-2 rounded-full transition-all">
                  <Share2 size={18} />
                </button>
                <button className="bg-muted hover:bg-border p-2 rounded-full transition-all">
                  <Settings size={18} />
                </button>
              </div>
            </div>
            <p className="text-lg font-semibold text-muted-foreground mb-3">
              {author.subscribers} subscribers <span className="mx-2 opacity-30">•</span> {userVideos.length} videos
            </p>
            <p className="max-w-2xl text-muted-foreground leading-relaxed text-sm sm:text-base">
              Digital creator and storyteller. Exploring the intersection of technology, design, and human experience. Join me on this journey as we build the future together. 🚀
            </p>
          </div>

          <div className="flex gap-3 pb-4">
            <button className="flex items-center gap-2 bg-foreground text-background px-8 py-3 rounded-full font-bold hover:opacity-90 transition-all shadow-lg shadow-white/5">
              <Edit3 size={18} />
              <span>Edit Profile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-border/50 px-4 sm:px-8">
        <div className="flex gap-8 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`pb-4 px-2 font-bold text-sm sm:text-base transition-all relative flex items-center gap-2 ${
                activeTab === tab.name ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.name ? 'text-accent' : ''} />
              {tab.name}
              {activeTab === tab.name && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-accent rounded-t-full" 
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="px-4 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'Videos' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10">
                {userVideos.map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            )}

            {activeTab === 'Playlists' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {MOCK_PLAYLISTS.map((playlist) => (
                  <motion.div 
                    key={playlist.id}
                    whileHover={{ y: -4 }}
                    className="group cursor-pointer space-y-3"
                  >
                    <div className="relative aspect-video rounded-3xl overflow-hidden bg-muted">
                      <img src={playlist.thumbnail} alt={playlist.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <PlayCircle size={48} className="text-white" />
                        <span className="text-white font-bold mt-2">Play All</span>
                      </div>
                      <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-bold">
                        <Plus size={14} />
                        {playlist.videoCount} videos
                      </div>
                    </div>
                    <h3 className="font-bold text-lg leading-tight group-hover:text-accent transition-colors">{playlist.title}</h3>
                  </motion.div>
                ))}
              </div>
            )}

            {activeTab === 'Liked' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-10">
                {likedVideos.map((video) => (
                  <VideoCard key={`liked-${video.id}`} video={video} />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
