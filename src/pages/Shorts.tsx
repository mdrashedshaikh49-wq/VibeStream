import React, { useState, useRef, useEffect } from 'react';
import { MOCK_SHORTS } from '../types';
import { ThumbsUp, MessageSquare, Share2, Bookmark, Music, MoreVertical, Play, Pause } from 'lucide-react';
import { motion, AnimatePresence, useAnimation } from 'motion/react';
import { cn } from '../lib/utils';

const ShortItem = ({ short, isActive }: { short: any, isActive: boolean }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isActive) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        setIsPlaying(false);
      }
    }
  }, [isActive]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="relative h-full w-full bg-black flex items-center justify-center overflow-hidden">
      <video
        ref={videoRef}
        src={short.videoUrl}
        loop
        playsInline
        className="h-full w-full object-cover"
        onClick={togglePlay}
      />

      <AnimatePresence>
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-16 h-16 bg-black/40 rounded-full flex items-center justify-center backdrop-blur-sm">
              <Play size={32} fill="white" className="text-white ml-1" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay UI */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

      {/* Side Actions */}
      <div className="absolute right-4 bottom-24 flex flex-col gap-6 items-center z-10">
        <div className="flex flex-col items-center gap-1">
          <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors pointer-events-auto">
            <ThumbsUp size={24} />
          </button>
          <span className="text-xs font-bold">{short.likes}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors pointer-events-auto">
            <MessageSquare size={24} />
          </button>
          <span className="text-xs font-bold">{short.comments}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors pointer-events-auto">
            <Bookmark size={24} />
          </button>
          <span className="text-xs font-bold">Save</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors pointer-events-auto">
            <Share2 size={24} />
          </button>
          <span className="text-xs font-bold">{short.shares}</span>
        </div>
        <button className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-white/20 transition-colors pointer-events-auto">
          <MoreVertical size={24} />
        </button>
        <div className="w-10 h-10 rounded-lg border-2 border-white overflow-hidden animate-spin-slow pointer-events-auto">
          <img src={short.author.avatar} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </div>
      </div>

      {/* Bottom Info */}
      <div className="absolute left-4 right-16 bottom-6 flex flex-col gap-3 z-10 pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto cursor-pointer group">
          <img src={short.author.avatar} className="w-10 h-10 rounded-full border border-white/20" referrerPolicy="no-referrer" />
          <span className="font-bold text-lg group-hover:underline">@{short.author.name}</span>
          <button className="bg-white text-black px-4 py-1 rounded-full text-sm font-bold ml-2">Follow</button>
        </div>
        <p className="text-sm leading-relaxed line-clamp-2">{short.caption}</p>
        <div className="flex items-center gap-2 text-sm font-medium">
          <Music size={14} className="animate-pulse" />
          <div className="overflow-hidden whitespace-nowrap">
            <div className="animate-marquee inline-block pr-4">
              {short.music}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Shorts = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollPos = e.currentTarget.scrollTop;
    const height = e.currentTarget.clientHeight;
    const index = Math.round(scrollPos / height);
    if (index !== currentIndex) {
      setCurrentIndex(index);
    }
  };

  return (
    <div className="fixed inset-0 bg-black z-[60] lg:inset-y-4 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-[450px] lg:rounded-[3rem] lg:overflow-hidden lg:border-8 lg:border-muted shadow-2xl">
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full w-full overflow-y-scroll snap-y snap-mandatory no-scrollbar"
      >
        {MOCK_SHORTS.map((short, i) => (
          <div key={short.id} className="h-full w-full snap-start snap-always">
            <ShortItem short={short} isActive={i === currentIndex} />
          </div>
        ))}
      </div>

      {/* Mobile Top Nav */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-20 pointer-events-none">
        <div className="flex gap-4 pointer-events-auto">
          <span className="font-bold text-lg opacity-60">Following</span>
          <span className="font-bold text-lg border-b-2 border-white pb-1">For You</span>
        </div>
        <button className="p-2 bg-black/20 backdrop-blur-md rounded-full pointer-events-auto">
          <Play size={20} fill="white" />
        </button>
      </div>
    </div>
  );
};
