import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  MessageSquare, 
  ThumbsUp, 
  Calendar, 
  Globe, 
  Lock, 
  EyeOff,
  Languages,
  Sparkles,
  Edit3,
  Trash2,
  BarChart2,
  ChevronDown,
  CheckSquare,
  Square,
  Play,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db, collection, query, where, orderBy, onSnapshot, handleFirestoreError, OperationType, deleteDoc, doc } from '../firebase';

export const VideoGallery = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);
  const [filterVisibility, setFilterVisibility] = useState<string>('all');
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;

    const vRef = collection(db, 'videos');
    const q = query(vRef, where('authorUid', '==', user.uid), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const vData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVideos(vData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'videos');
    });

    return () => unsubscribe();
  }, [user]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDoc(doc(db, 'videos', deleteId));
      setDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `videos/${deleteId}`);
    }
  };

  const handleEdit = (id: string) => {
    navigate(`/upload?edit=${id}`);
  };

  const toggleSelect = (id: string) => {
    setSelectedVideos(prev => 
      prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedVideos.length === videos.length) {
      setSelectedVideos([]);
    } else {
      setSelectedVideos(videos.map(v => v.id));
    }
  };

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVisibility = filterVisibility === 'all' || video.visibility === filterVisibility;
    return matchesSearch && matchesVisibility;
  });

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Unknown';
    const date = timestamp.toDate();
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">Content Gallery</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage your vibes and AI enhancements</p>
        </div>
        <button 
          onClick={() => navigate('/upload')}
          className="bg-accent text-white px-8 py-3 rounded-full font-bold hover:scale-105 transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
        >
          <Play size={18} fill="white" />
          Create New Vibe
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-muted/30 border border-border rounded-[2rem] p-4 sm:p-6 flex flex-col lg:flex-row gap-4 items-center justify-between sticky top-20 z-30 backdrop-blur-md">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text"
              placeholder="Search your content..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background/50 border border-border rounded-2xl py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            />
          </div>
          <button className="p-2.5 bg-background/50 border border-border rounded-xl hover:bg-muted transition-colors">
            <Filter size={20} />
          </button>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0">
          <select 
            value={filterVisibility}
            onChange={(e) => setFilterVisibility(e.target.value)}
            className="bg-background/50 border border-border rounded-xl px-4 py-2.5 text-sm font-bold focus:outline-none cursor-pointer"
          >
            <option value="all">All Visibility</option>
            <option value="public">Public</option>
            <option value="unlisted">Unlisted</option>
            <option value="private">Private</option>
          </select>
          
          <div className="h-8 w-px bg-border mx-2 hidden lg:block" />
          
          <AnimatePresence>
            {selectedVideos.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-2"
              >
                <button className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-border rounded-xl text-xs font-bold transition-all border border-border">
                  <Edit3 size={14} />
                  Edit
                </button>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl text-xs font-bold transition-all border border-red-500/20">
                  <Trash2 size={14} />
                  Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Table Header */}
      <div className="bg-muted/30 border border-border rounded-[2rem] overflow-hidden">
        <div className="hidden lg:grid grid-cols-12 gap-4 px-8 py-4 border-b border-border text-xs font-bold text-muted-foreground uppercase tracking-widest">
          <div className="col-span-1 flex items-center">
            <button onClick={toggleSelectAll} className="p-1 hover:bg-muted rounded-md transition-colors">
              {selectedVideos.length === videos.length && videos.length > 0 ? <CheckSquare size={18} className="text-accent" /> : <Square size={18} />}
            </button>
          </div>
          <div className="col-span-5">Video</div>
          <div className="col-span-2">Visibility</div>
          <div className="col-span-2">AI Status</div>
          <div className="col-span-1">Views</div>
          <div className="col-span-1">Date</div>
        </div>

        {/* Video List */}
        <div className="divide-y divide-border">
          {filteredVideos.map((video) => (
            <motion.div 
              key={video.id}
              layout
              className={cn(
                "grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 sm:px-8 py-6 items-center hover:bg-muted/20 transition-colors group",
                selectedVideos.includes(video.id) && "bg-accent/5"
              )}
            >
              <div className="col-span-1 flex items-center lg:block hidden">
                <button onClick={() => toggleSelect(video.id)} className="p-1 hover:bg-muted rounded-md transition-colors">
                  {selectedVideos.includes(video.id) ? <CheckSquare size={18} className="text-accent" /> : <Square size={18} />}
                </button>
              </div>

              <div className="col-span-11 lg:col-span-5 flex gap-4">
                <div className="relative flex-shrink-0 group/thumb">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-32 h-18 sm:w-40 sm:h-24 rounded-xl object-cover border border-border group-hover:opacity-80 transition-opacity"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-1 right-1 bg-black/80 text-[10px] font-bold px-1.5 py-0.5 rounded text-white">
                    {video.duration}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                    <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center text-white scale-75 group-hover/thumb:scale-100 transition-transform">
                      <Play size={14} fill="white" />
                    </div>
                  </div>
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="font-bold text-sm sm:text-base line-clamp-2 group-hover:text-accent transition-colors cursor-pointer">
                    {video.title}
                  </h3>
                  <div className="flex items-center gap-3 lg:hidden">
                    <span className="text-xs text-muted-foreground font-medium">{video.views.toLocaleString()} views</span>
                    <span className="text-xs text-muted-foreground font-medium">•</span>
                    <span className="text-xs text-muted-foreground font-medium">{formatDate(video.createdAt)}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button 
                      onClick={() => handleEdit(video.id)}
                      className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-accent transition-colors" 
                      title="Edit video"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button 
                      onClick={() => navigate(`/upload?edit=${video.id}&replace=true`)}
                      className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-accent transition-colors" 
                      title="Replace video file"
                    >
                      <RefreshCw size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-accent transition-colors" title="View analytics">
                      <BarChart2 size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-accent transition-colors" title="View comments">
                      <MessageSquare size={14} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="col-span-2 hidden lg:block">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    {video.status === 'draft' ? (
                      <div className="flex items-center gap-2 px-2 py-1 bg-muted rounded-lg border border-border">
                        <Save size={14} className="text-muted-foreground" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Draft</span>
                      </div>
                    ) : (
                      <>
                        {video.visibility === 'public' && <Globe size={16} className="text-green-500" />}
                        {video.visibility === 'unlisted' && <EyeOff size={16} className="text-blue-500" />}
                        {video.visibility === 'private' && <Lock size={16} className="text-muted-foreground" />}
                        <span className="text-sm font-bold capitalize">{video.visibility}</span>
                      </>
                    )}
                  </div>
                  {video.status !== 'draft' && (
                    <div className="flex items-center gap-2 px-2 py-0.5 bg-accent/10 rounded-lg w-fit">
                      <CheckCircle2 size={10} className="text-accent" />
                      <span className="text-[8px] font-bold uppercase tracking-widest text-accent">Published</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-2 hidden lg:block">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <Languages size={14} className={cn(video.aiStatus.dubbing === 'ready' ? "text-accent" : "text-muted-foreground")} />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      video.aiStatus.dubbing === 'ready' ? "text-accent" : "text-muted-foreground"
                    )}>
                      Dubbing: {video.aiStatus.dubbing}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageSquare size={14} className={cn(video.aiStatus.subtitles === 'ready' ? "text-accent" : "text-muted-foreground")} />
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider",
                      video.aiStatus.subtitles === 'ready' ? "text-accent" : "text-muted-foreground"
                    )}>
                      Subs: {video.aiStatus.subtitles}
                    </span>
                  </div>
                </div>
              </div>

              <div className="col-span-1 hidden lg:block">
                <span className="text-sm font-bold">{video.views.toLocaleString()}</span>
              </div>

              <div className="col-span-1 hidden lg:flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">{formatDate(video.createdAt)}</span>
                <button 
                  onClick={() => handleEdit(video.id)}
                  className="p-2 hover:bg-accent/10 text-accent rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  onClick={() => setDeleteId(video.id)}
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-full transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {deleteId && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDeleteId(null)}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="relative bg-background border border-border p-8 rounded-[2.5rem] shadow-2xl max-w-md w-full text-center space-y-6"
              >
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                  <AlertCircle size={40} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">Delete Vibe?</h3>
                  <p className="text-muted-foreground mt-2">
                    This action cannot be undone. All AI enhancements and metadata will be permanently removed.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button 
                    onClick={() => setDeleteId(null)}
                    className="flex-1 px-6 py-3 bg-muted hover:bg-border rounded-full font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleDelete}
                    className="flex-1 px-6 py-3 bg-red-500 text-white rounded-full font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
                  >
                    Delete Permanently
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {filteredVideos.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
              <Search size={40} />
            </div>
            <div>
              <h3 className="text-xl font-bold">No vibes found</h3>
              <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                Try adjusting your search or filters to find what you're looking for.
              </p>
            </div>
            <button 
              onClick={() => {setSearchQuery(''); setFilterVisibility('all');}}
              className="text-accent font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
