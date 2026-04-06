import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, Share2, MoreHorizontal, MoreVertical, MessageSquare, Bookmark, Check, Languages, Globe, Volume2, Maximize2, Subtitles, X, Settings as SettingsIcon, Gauge, Flag, Link as LinkIcon, RotateCcw, ChevronLeft, Trash2, Edit3, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { db, doc, onSnapshot, handleFirestoreError, OperationType, collection, query, where, limit, updateDoc, increment, deleteDoc } from '../firebase';
import { adService, Ad } from '../services/adService';
import { useAuth } from '../context/AuthContext';

const MOCK_COMMENTS = [
  {
    id: 1,
    user: 'Sarah Chen',
    avatar: 'https://picsum.photos/seed/sarah/100/100',
    text: 'This is exactly what I needed for my new setup! The minimalist approach is so refreshing.',
    likes: '1.2K',
    time: '2 hours ago'
  },
  {
    id: 2,
    user: 'Marcus Wright',
    avatar: 'https://picsum.photos/seed/marcus/100/100',
    text: 'Great production quality. What camera are you using for these top-down shots?',
    likes: '856',
    time: '5 hours ago'
  },
  {
    id: 3,
    user: 'Elena Rodriguez',
    avatar: 'https://picsum.photos/seed/elena/100/100',
    text: 'The future of AI is definitely exciting but a bit scary at the same time. Great video!',
    likes: '2.4K',
    time: '1 day ago'
  }
];

export const Watch = () => {
  const { id } = useParams();
  const [video, setVideo] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [watchTimeLogged, setWatchTimeLogged] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState('Original');
  const [currentSubtitleLanguage, setCurrentSubtitleLanguage] = useState('Off');
  const [currentQuality, setCurrentQuality] = useState('1080p');
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isAutoplayEnabled, setIsAutoplayEnabled] = useState(true);
  const [autoplayCountdown, setAutoplayCountdown] = useState<number | null>(null);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [activeSubMenu, setActiveSubMenu] = useState<'main' | 'audio' | 'subs' | 'quality' | 'speed'>('main');
  const [isLooping, setIsLooping] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // Ad States
  const [currentAd, setCurrentAd] = useState<Ad | null>(null);
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [adCountdown, setAdCountdown] = useState(0);
  const [bannerAd, setBannerAd] = useState<Ad | null>(null);
  const [hasShownPreRoll, setHasShownPreRoll] = useState(false);
  const [midRollTimes, setMidRollTimes] = useState<number[]>([]);
  const [lastMidRollTime, setLastMidRollTime] = useState(0);

  const handleDelete = async () => {
    if (!id || !user) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'videos', id));
      navigate('/');
    } catch (error) {
      console.error("Error deleting video:", error);
      handleFirestoreError(error, OperationType.DELETE, `videos/${id}`);
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  useEffect(() => {
    if (!id) return;

    const vRef = doc(db, 'videos', id);
    const unsubscribe = onSnapshot(vRef, (doc) => {
      if (doc.exists()) {
        setVideo({ id: doc.id, ...doc.data() });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `videos/${id}`);
    });

    // Fetch recommendations
    const recQuery = query(collection(db, 'videos'), where('visibility', '==', 'public'), limit(10));
    const unsubscribeRecs = onSnapshot(recQuery, (snapshot) => {
      const recData = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(v => v.id !== id);
      setRecommendations(recData);
    });

    return () => {
      unsubscribe();
      unsubscribeRecs();
    };
  }, [id]);

  // Ad Logic
  useEffect(() => {
    const fetchAds = async () => {
      if (!video) return;
      const duration = video.duration || 0; // Duration in seconds

      // Frequency control check
      const preRolls = await adService.getAds('pre-roll', user?.uid);
      if (preRolls.length > 0 && !hasShownPreRoll) {
        const ad = preRolls[Math.floor(Math.random() * preRolls.length)];
        setCurrentAd(ad);
        setIsAdPlaying(true);
        setAdCountdown(ad.duration || 5);
        setHasShownPreRoll(true);
        adService.logAdShown(user?.uid);
      }

      // Banner
      const banners = await adService.getAds('banner', user?.uid);
      if (banners.length > 0) {
        const ad = banners[Math.floor(Math.random() * banners.length)];
        setBannerAd(ad);
        if (video?.authorUid) {
          adService.logImpression(ad, id!, video.authorUid, user?.uid, 100);
        }
      }

      // Smart Mid-roll placement based on video length
      // < 5 min (300s) -> 0 mid-rolls
      // 5-15 min (300-900s) -> 1 mid-roll at 50%
      // 15+ min (900s+) -> 2-3 mid-rolls at 25%, 50%, 75%
      let slots: number[] = [];
      if (duration >= 300 && duration < 900) {
        slots = [Math.floor(duration / 2)];
      } else if (duration >= 900) {
        slots = [Math.floor(duration * 0.25), Math.floor(duration * 0.5), Math.floor(duration * 0.75)];
      }
      setMidRollTimes(slots);
    };

    if (id && video) fetchAds();
  }, [id, user, video]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (autoplayCountdown !== null && autoplayCountdown > 0) {
      timer = setInterval(() => setAutoplayCountdown(prev => (prev !== null ? prev - 1 : null)), 1000);
    } else if (autoplayCountdown === 0) {
      handleAutoplayNext();
    }
    return () => clearInterval(timer);
  }, [autoplayCountdown]);

  const handleAutoplayNext = () => {
    if (recommendations.length > 0) {
      const nextVideo = recommendations[0];
      window.location.href = `/watch/${nextVideo.id}`;
    }
    setAutoplayCountdown(null);
  };

  const handleVideoEnded = () => {
    if (isAutoplayEnabled && recommendations.length > 0) {
      setAutoplayCountdown(8); // 8 second countdown
    }
  };

  useEffect(() => {
    const videoEl = document.querySelector('video');
    if (videoEl) {
      videoEl.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed, isAdPlaying]); // Re-apply speed after ad ends

  const handleSubscribe = async () => {
    if (!video?.authorUid) return;
    const newSubscribedState = !isSubscribed;
    setIsSubscribed(newSubscribedState);
    
    try {
      await updateDoc(doc(db, 'users', video.authorUid), {
        subscribers: increment(newSubscribedState ? 1 : -1)
      });
    } catch (error) {
      console.error('Error updating subscribers:', error);
    }
  };

  const handleTimeUpdate = async (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const videoEl = e.currentTarget;
    const currentTime = Math.floor(videoEl.currentTime);

    // Increment watch hours (simplified for demo: log 1 minute every 60s)
    if (currentTime > 0 && currentTime % 60 === 0 && !watchTimeLogged && video?.authorUid) {
      setWatchTimeLogged(true);
      try {
        await updateDoc(doc(db, 'users', video.authorUid), {
          watchHours: increment(1/60)
        });
      } catch (error) {
        console.error('Error updating watch hours:', error);
      }
      setTimeout(() => setWatchTimeLogged(false), 2000);
    }

    // Mid-roll logic
    if (midRollTimes.includes(currentTime) && currentTime !== lastMidRollTime) {
      setLastMidRollTime(currentTime);
      const midRolls = await adService.getAds('mid-roll', user?.uid);
      if (midRolls.length > 0) {
        const ad = midRolls[Math.floor(Math.random() * midRolls.length)];
        setCurrentAd(ad);
        setIsAdPlaying(true);
        setAdCountdown(ad.duration || 5);
        videoEl.pause();
        adService.logAdShown(user?.uid);
      }
    }
  };

  const skipAd = () => {
    if (currentAd && video?.authorUid) {
      // Calculate watch time percentage
      const totalDuration = currentAd.duration || 5;
      const watchedTime = totalDuration - adCountdown;
      const watchTimePercent = (watchedTime / totalDuration) * 100;
      
      adService.logImpression(currentAd, id!, video.authorUid, user?.uid, watchTimePercent);
    }

    setIsAdPlaying(false);
    setCurrentAd(null);
    const videoEl = document.querySelector('video');
    if (videoEl) videoEl.play();
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAdPlaying && adCountdown > 0) {
      timer = setInterval(() => setAdCountdown(prev => prev - 1), 1000);
    } else if (isAdPlaying && adCountdown === 0) {
      skipAd();
    }
    return () => clearInterval(timer);
  }, [isAdPlaying, adCountdown]);

  const availableLanguages = ['Original', 'Spanish', 'French', 'German', 'Japanese', 'Hindi', 'Bengali'];
  const subtitleLanguages = ['Off', 'English', 'Spanish', 'French', 'German', 'Japanese', 'Hindi', 'Bengali'];
  const qualityOptions = ['1080p', '720p', '480p', 'Auto'];
  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setShowMoreMenu(false);
  };

  const handleReport = () => {
    alert("Video reported. Thank you for keeping VibeStream safe!");
    setShowMoreMenu(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-4">
        <h2 className="text-2xl font-bold">Vibe not found</h2>
        <Link to="/" className="text-accent hover:underline">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col xl:flex-row gap-8">
      <div className="flex-1 min-w-0">
        {/* Video Player Container */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl ring-1 ring-white/10 relative group/player"
        >
          {isAdPlaying && currentAd ? (
            <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center">
              <video
                src={currentAd.mediaUrl}
                autoPlay
                className="w-full h-full object-contain"
              />
              <div className="absolute bottom-10 right-10 flex flex-col items-end gap-2">
                <div className="bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-white text-sm font-bold">
                  Ad ends in {adCountdown}s
                </div>
                {adCountdown === 0 && (
                  <button 
                    onClick={skipAd}
                    className="bg-accent text-white px-6 py-2 rounded-xl font-bold hover:scale-105 transition-all"
                  >
                    Skip Ad
                  </button>
                )}
              </div>
              <div className="absolute top-10 left-10">
                <span className="bg-yellow-500 text-black px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider">Ad</span>
              </div>
            </div>
          ) : (
            <>
              <video
                src={video.videoUrl}
                controls
                autoPlay={!isAdPlaying}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleVideoEnded}
                loop={isLooping}
                className="w-full h-full"
              />
              
              {/* Autoplay Overlay */}
              <AnimatePresence>
                {autoplayCountdown !== null && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-6"
                  >
                    <div className="space-y-6 max-w-sm">
                      <p className="text-sm font-bold text-accent uppercase tracking-widest">Up Next</p>
                      <div className="relative w-64 aspect-video rounded-2xl overflow-hidden mx-auto shadow-2xl ring-1 ring-white/20">
                        <img 
                          src={recommendations[0]?.thumbnail} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-16 h-16 rounded-full border-4 border-white/20 border-t-white animate-spin" />
                          <span className="absolute text-xl font-bold text-white">{autoplayCountdown}</span>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-white line-clamp-2">{recommendations[0]?.title}</h3>
                      <p className="text-sm text-white/60">{recommendations[0]?.authorName}</p>
                      
                      <div className="flex items-center justify-center gap-4 pt-4">
                        <button 
                          onClick={() => setAutoplayCountdown(null)}
                          className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-bold transition-all"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={handleAutoplayNext}
                          className="px-6 py-2.5 bg-accent text-white rounded-xl font-bold hover:scale-105 transition-all"
                        >
                          Play Now
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {/* Banner Ad Overlay */}
              {bannerAd && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 w-full max-w-md"
                >
                  <div className="bg-black/80 backdrop-blur-md border border-white/10 rounded-2xl p-3 flex gap-4 items-center relative group">
                    <button 
                      onClick={() => setBannerAd(null)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-muted border border-border rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <X size={14} />
                    </button>
                    <img src={bannerAd.mediaUrl} className="w-20 h-20 rounded-xl object-cover" referrerPolicy="no-referrer" />
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-bold line-clamp-1">Sponsored Content</p>
                      <p className="text-white/60 text-xs line-clamp-2 mt-1">Check out this amazing offer from our sponsors!</p>
                      <a 
                        href={bannerAd.linkUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (bannerAd && video?.authorUid) {
                            adService.logClick(bannerAd, id!, video.authorUid, user?.uid);
                          }
                        }}
                        className="inline-block mt-2 text-accent text-xs font-bold hover:underline"
                      >
                        Learn More
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </>
          )}
          
          {/* More Options Overlay */}
          <div className="absolute top-4 right-4 z-10">
            <div className="relative">
              <button 
                onClick={() => {
                  setShowMoreMenu(!showMoreMenu);
                  setActiveSubMenu('main');
                }}
                className="p-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-white hover:bg-black/80 transition-all"
              >
                <SettingsIcon size={18} />
              </button>

              <AnimatePresence>
                {showMoreMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-56 bg-muted border border-border rounded-2xl overflow-hidden shadow-2xl z-50"
                  >
                    {activeSubMenu === 'main' && (
                      <div className="py-1">
                        <button
                          onClick={() => setActiveSubMenu('audio')}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center justify-between hover:bg-accent/10"
                        >
                          <div className="flex items-center gap-3">
                            <Languages size={14} />
                            <span>Audio</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{currentLanguage}</span>
                        </button>
                        <button
                          onClick={() => setActiveSubMenu('subs')}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center justify-between hover:bg-accent/10"
                        >
                          <div className="flex items-center gap-3">
                            <MessageSquare size={14} />
                            <span>Subtitles</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{currentSubtitleLanguage}</span>
                        </button>
                        <button
                          onClick={() => setActiveSubMenu('quality')}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center justify-between hover:bg-accent/10"
                        >
                          <div className="flex items-center gap-3">
                            <SettingsIcon size={14} />
                            <span>Quality</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{currentQuality}</span>
                        </button>
                        <button
                          onClick={() => setActiveSubMenu('speed')}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center justify-between hover:bg-accent/10"
                        >
                          <div className="flex items-center gap-3">
                            <Gauge size={14} />
                            <span>Speed</span>
                          </div>
                          <span className="text-[10px] text-muted-foreground">{playbackSpeed}x</span>
                        </button>
                        <div className="h-px bg-border my-1" />
                        <button
                          onClick={() => {
                            setIsLooping(!isLooping);
                          }}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center justify-between hover:bg-accent/10"
                        >
                          <div className="flex items-center gap-3">
                            <RotateCcw size={14} className={cn(isLooping && "text-accent")} />
                            <span>Loop Video</span>
                          </div>
                          <span className={cn("text-[10px]", isLooping ? "text-accent" : "text-muted-foreground")}>{isLooping ? 'ON' : 'OFF'}</span>
                        </button>
                        <button
                          onClick={handleCopyLink}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center gap-3 hover:bg-accent/10"
                        >
                          <LinkIcon size={14} />
                          <span>Copy Link</span>
                        </button>
                        <button
                          onClick={handleReport}
                          className="w-full px-4 py-3 text-left text-xs font-bold transition-colors flex items-center gap-3 hover:bg-accent/10 text-red-500"
                        >
                          <Flag size={14} />
                          <span>Report Video</span>
                        </button>
                      </div>
                    )}

                    {activeSubMenu === 'audio' && (
                      <div className="py-1">
                        <button 
                          onClick={() => setActiveSubMenu('main')}
                          className="w-full px-4 py-2 border-b border-border flex items-center gap-2 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ChevronLeft size={12} />
                          <span>BACK TO MENU</span>
                        </button>
                        {availableLanguages.map((lang) => (
                          <button
                            key={lang}
                            onClick={() => {
                              setCurrentLanguage(lang);
                              setShowMoreMenu(false);
                            }}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-xs font-bold transition-colors flex items-center justify-between",
                              currentLanguage === lang ? "bg-accent text-white" : "hover:bg-accent/10"
                            )}
                          >
                            {lang}
                            {currentLanguage === lang && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeSubMenu === 'subs' && (
                      <div className="py-1">
                        <button 
                          onClick={() => setActiveSubMenu('main')}
                          className="w-full px-4 py-2 border-b border-border flex items-center gap-2 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ChevronLeft size={12} />
                          <span>BACK TO MENU</span>
                        </button>
                        {subtitleLanguages.map((lang) => (
                          <button
                            key={lang}
                            onClick={() => {
                              setCurrentSubtitleLanguage(lang);
                              setShowMoreMenu(false);
                            }}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-xs font-bold transition-colors flex items-center justify-between",
                              currentSubtitleLanguage === lang ? "bg-accent text-white" : "hover:bg-accent/10"
                            )}
                          >
                            {lang}
                            {currentSubtitleLanguage === lang && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeSubMenu === 'quality' && (
                      <div className="py-1">
                        <button 
                          onClick={() => setActiveSubMenu('main')}
                          className="w-full px-4 py-2 border-b border-border flex items-center gap-2 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ChevronLeft size={12} />
                          <span>BACK TO MENU</span>
                        </button>
                        {qualityOptions.map((quality) => (
                          <button
                            key={quality}
                            onClick={() => {
                              setCurrentQuality(quality);
                              setShowMoreMenu(false);
                            }}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-xs font-bold transition-colors flex items-center justify-between",
                              currentQuality === quality ? "bg-accent text-white" : "hover:bg-accent/10"
                            )}
                          >
                            {quality}
                            {currentQuality === quality && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}

                    {activeSubMenu === 'speed' && (
                      <div className="py-1">
                        <button 
                          onClick={() => setActiveSubMenu('main')}
                          className="w-full px-4 py-2 border-b border-border flex items-center gap-2 text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <ChevronLeft size={12} />
                          <span>BACK TO MENU</span>
                        </button>
                        {speedOptions.map((speed) => (
                          <button
                            key={speed}
                            onClick={() => {
                              setPlaybackSpeed(speed);
                              setShowMoreMenu(false);
                            }}
                            className={cn(
                              "w-full px-4 py-2.5 text-left text-xs font-bold transition-colors flex items-center justify-between",
                              playbackSpeed === speed ? "bg-accent text-white" : "hover:bg-accent/10"
                            )}
                          >
                            {speed}x
                            {playbackSpeed === speed && <Check size={12} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Subtitle Display Overlay */}
          {currentSubtitleLanguage !== 'Off' && (
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 w-full max-w-2xl px-4 text-center">
              <div className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-xl inline-block">
                <p className="text-white text-lg font-bold drop-shadow-lg">
                  {currentSubtitleLanguage === 'Bengali' ? 'ভিবেস্ট্রিমে স্বাগতম, যেখানে আপনার অনুভূতি বিশ্বব্যাপী ছড়িয়ে পড়ে!' : 
                   currentSubtitleLanguage === 'Spanish' ? '¡Bienvenido a VibeStream, donde tus vibras se vuelven globales!' :
                   currentSubtitleLanguage === 'French' ? 'Bienvenue sur VibeStream, où vos ondes deviennent mondiales !' :
                   'Welcome to VibeStream, where your vibes go global!'}
                </p>
              </div>
            </div>
          )}

          {/* Dubbed Badge */}
          {currentLanguage !== 'Original' && (
            <div className="absolute bottom-20 left-6 z-10 flex items-center gap-2 px-3 py-1 bg-accent rounded-full text-[10px] font-bold text-white shadow-lg animate-pulse">
              <Globe size={10} />
              AI DUBBED: {currentLanguage.toUpperCase()}
            </div>
          )}
        </motion.div>

        <div className="mt-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight leading-tight">
              {video.title}
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
              <span>{video.views.toLocaleString()} views</span>
              <span className="w-1 h-1 bg-muted-foreground rounded-full"></span>
              <span>{video.createdAt?.toDate ? video.createdAt.toDate().toLocaleDateString() : 'Recently'}</span>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-between gap-6 py-2">
            <div className="flex items-center gap-4">
              <Link to={`/profile/${video.authorUid}`} className="flex items-center gap-3 group">
                <div className="relative">
                  <img
                    src={video.authorAvatar || `https://picsum.photos/seed/${video.authorUid}/100/100`}
                    alt={video.authorName}
                    className="w-12 h-12 rounded-full border border-border group-hover:border-accent transition-colors"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full border-2 border-background flex items-center justify-center">
                    <Check size={8} className="text-white" />
                  </div>
                </div>
                <div>
                  <h3 className="font-bold group-hover:text-accent transition-colors">{video.authorName}</h3>
                  <p className="text-xs text-muted-foreground">1.2M subscribers</p>
                </div>
              </Link>
              <button 
                onClick={handleSubscribe}
                className={cn(
                  "px-6 py-2.5 rounded-full font-bold transition-all ml-2",
                  isSubscribed 
                    ? "bg-muted text-foreground hover:bg-border" 
                    : "bg-foreground text-background hover:opacity-90"
                )}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-muted rounded-full overflow-hidden p-1">
                <button 
                  onClick={() => setIsLiked(!isLiked)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-full transition-all",
                    isLiked ? "bg-accent/10 text-accent" : "hover:bg-border"
                  )}
                >
                  <ThumbsUp size={18} fill={isLiked ? "currentColor" : "none"} />
                  <span className="font-bold">12K</span>
                </button>
                <div className="w-px h-4 bg-border mx-1"></div>
                <button className="px-4 py-2 hover:bg-border rounded-full transition-all">
                  <ThumbsDown size={18} />
                </button>
              </div>
              
              <button className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-full transition-all font-bold">
                <Share2 size={18} />
                <span className="hidden sm:inline">Share</span>
              </button>
              
              <button 
                onClick={() => setIsSaved(!isSaved)}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-full transition-all font-bold",
                  isSaved && "text-accent"
                )}
              >
                <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} />
                <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              
              {user?.uid === video.authorUid && (
                <>
                  <button 
                    onClick={() => navigate(`/upload?edit=${video.id}`)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-full transition-all font-bold"
                  >
                    <Edit3 size={18} />
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  <button 
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-full transition-all font-bold"
                  >
                    <Trash2 size={18} />
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                </>
              )}
              
              <button className="p-2.5 bg-muted hover:bg-border rounded-full transition-all">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>

          <div className="bg-muted/50 p-6 rounded-3xl text-sm leading-relaxed border border-border/50">
            <p className="whitespace-pre-wrap font-medium text-foreground/90">{video.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {['#minimal', '#tech', '#lifestyle', '#vibes'].map(tag => (
                <span key={tag} className="text-accent font-bold cursor-pointer hover:underline">{tag}</span>
              ))}
            </div>
          </div>

          <div className="pt-8 space-y-8">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold font-display">452 Comments</h2>
              <button className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                <MessageSquare size={18} />
                Sort by
              </button>
            </div>
            
            <div className="flex gap-4">
              <img src="https://picsum.photos/seed/user/100/100" className="w-10 h-10 rounded-full border border-border" referrerPolicy="no-referrer" />
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="w-full bg-transparent border-b border-border py-2 focus:outline-none focus:border-accent transition-all placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="space-y-8">
              {MOCK_COMMENTS.map((comment) => (
                <motion.div 
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex gap-4"
                >
                  <img src={comment.avatar} className="w-10 h-10 rounded-full border border-border" referrerPolicy="no-referrer" />
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{comment.user}</span>
                      <span className="text-xs text-muted-foreground">{comment.time}</span>
                    </div>
                    <p className="text-sm leading-relaxed">{comment.text}</p>
                    <div className="flex items-center gap-4 pt-2">
                      <button className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">
                        <ThumbsUp size={14} />
                        {comment.likes}
                      </button>
                      <button className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors">
                        Reply
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Sidebar */}
      <div className="w-full xl:w-[400px] space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-lg font-display tracking-tight">Up next</h2>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Autoplay</span>
            <button 
              onClick={() => setIsAutoplayEnabled(!isAutoplayEnabled)}
              className={cn(
                "w-10 h-5 rounded-full relative transition-all",
                isAutoplayEnabled ? "bg-accent" : "bg-muted border border-border"
              )}
            >
              <motion.div 
                animate={{ x: isAutoplayEnabled ? 20 : 2 }}
                className={cn(
                  "absolute top-1 w-3 h-3 rounded-full",
                  isAutoplayEnabled ? "bg-white" : "bg-muted-foreground"
                )}
              />
            </button>
          </div>
        </div>
        <div className="space-y-4">
          {recommendations.map((rec) => (
            <Link key={rec.id} to={`/watch/${rec.id}`} className="flex gap-4 group">
              <div className="relative w-44 h-28 flex-shrink-0 rounded-2xl overflow-hidden bg-muted ring-1 ring-white/5">
                <img
                  src={rec.thumbnail}
                  alt={rec.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute bottom-2 right-2 bg-black/80 text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
                  {rec.duration}
                </div>
              </div>
              <div className="flex-1 min-w-0 py-1">
                <h4 className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-accent transition-colors">
                  {rec.title}
                </h4>
                <p className="text-xs text-muted-foreground mt-1.5 font-medium">{rec.authorName}</p>
                <p className="text-xs text-muted-foreground font-medium">{rec.views.toLocaleString()} views • {rec.createdAt?.toDate ? rec.createdAt.toDate().toLocaleDateString() : 'Recently'}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      
      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-background border border-border rounded-3xl p-6 shadow-2xl"
            >
              <div className="flex items-center gap-4 mb-4 text-red-500">
                <div className="p-3 bg-red-500/10 rounded-full">
                  <AlertCircle size={24} />
                </div>
                <h3 className="text-xl font-bold">Delete Video?</h3>
              </div>
              <p className="text-muted-foreground mb-6">
                Are you sure you want to delete <span className="font-bold text-foreground">"{video.title}"</span>? This action cannot be undone and the video will be permanently removed.
              </p>
              <div className="flex items-center justify-end gap-3">
                <button 
                  onClick={() => setShowDeleteModal(false)}
                  disabled={isDeleting}
                  className="px-5 py-2.5 rounded-xl font-bold hover:bg-muted transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="px-5 py-2.5 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isDeleting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Delete Video'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
