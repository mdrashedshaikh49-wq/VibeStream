import React, { useState } from 'react';
import { 
  FileVideo, 
  FileImage, 
  FileText, 
  MoreVertical, 
  Download, 
  Trash2, 
  Search, 
  HardDrive, 
  Clock, 
  ChevronRight,
  ExternalLink,
  FolderOpen,
  Filter,
  CheckSquare,
  Square,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

interface ManagedFile {
  id: string;
  name: string;
  type: 'video' | 'image' | 'subtitle';
  size: string;
  date: string;
  status: 'ready' | 'processing' | 'error';
  url: string;
}

const MOCK_FILES: ManagedFile[] = [
  { id: 'f1', name: 'workspace_tour_final.mp4', type: 'video', size: '1.2 GB', date: '2024-10-12 14:30', status: 'ready', url: '#' },
  { id: 'f2', name: 'thumbnail_v1.jpg', type: 'image', size: '2.4 MB', date: '2024-10-12 14:35', status: 'ready', url: '#' },
  { id: 'f3', name: 'spanish_subs.srt', type: 'subtitle', size: '45 KB', date: '2024-10-12 15:00', status: 'ready', url: '#' },
  { id: 'f4', name: 'ai_future_raw.mov', type: 'video', size: '4.8 GB', date: '2024-10-10 09:15', status: 'ready', url: '#' },
  { id: 'f5', name: 'tokyo_vlog_proxy.mp4', type: 'video', size: '850 MB', date: '2024-10-05 18:20', status: 'processing', url: '#' },
  { id: 'f6', name: 'bengali_dub_audio.wav', type: 'subtitle', size: '12 MB', date: '2024-10-15 11:00', status: 'ready', url: '#' },
];

export const FileManager = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const navigate = useNavigate();

  const toggleSelect = (id: string) => {
    setSelectedFiles(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedFiles.length === MOCK_FILES.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(MOCK_FILES.map(f => f.id));
    }
  };

  const filteredFiles = MOCK_FILES.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'video': return <FileVideo size={20} className="text-blue-500" />;
      case 'image': return <FileImage size={20} className="text-purple-500" />;
      case 'subtitle': return <FileText size={20} className="text-orange-500" />;
      default: return <FileText size={20} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">File Manager</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage your raw assets and AI-generated files</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-muted/30 border border-border rounded-2xl px-4 py-2 flex items-center gap-3">
            <HardDrive size={18} className="text-accent" />
            <div className="text-xs">
              <p className="font-bold">Storage: 12.4 GB / 50 GB</p>
              <div className="w-32 h-1.5 bg-muted rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-accent w-[25%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-muted/30 border border-border rounded-[2rem] p-4 sm:p-6 flex flex-col lg:flex-row gap-4 items-center justify-between sticky top-20 z-30 backdrop-blur-md">
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text"
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background/50 border border-border rounded-2xl py-2.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
            />
          </div>
          <button className="p-2.5 bg-background/50 border border-border rounded-xl hover:bg-muted transition-colors">
            <Filter size={20} />
          </button>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <AnimatePresence>
            {selectedFiles.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex items-center gap-2"
              >
                <button className="flex items-center gap-2 px-4 py-2.5 bg-muted hover:bg-border rounded-xl text-xs font-bold transition-all border border-border">
                  <Download size={14} />
                  Download
                </button>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl text-xs font-bold transition-all border border-red-500/20">
                  <Trash2 size={14} />
                  Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => navigate('/upload')}
            className="bg-accent text-white px-6 py-2.5 rounded-xl font-bold hover:opacity-90 transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
          >
            <FolderOpen size={18} />
            Upload New
          </button>
        </div>
      </div>

      {/* File List */}
      <div className="bg-muted/30 border border-border rounded-[2rem] overflow-hidden">
        <div className="hidden lg:grid grid-cols-12 gap-4 px-8 py-4 border-b border-border text-xs font-bold text-muted-foreground uppercase tracking-widest">
          <div className="col-span-1 flex items-center">
            <button onClick={toggleSelectAll} className="p-1 hover:bg-muted rounded-md transition-colors">
              {selectedFiles.length === MOCK_FILES.length ? <CheckSquare size={18} className="text-accent" /> : <Square size={18} />}
            </button>
          </div>
          <div className="col-span-5">Name</div>
          <div className="col-span-2">Size</div>
          <div className="col-span-2">Date Modified</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1"></div>
        </div>

        <div className="divide-y divide-border">
          {filteredFiles.map((file) => (
            <motion.div 
              key={file.id}
              layout
              className={cn(
                "grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 sm:px-8 py-4 items-center hover:bg-muted/20 transition-colors group",
                selectedFiles.includes(file.id) && "bg-accent/5"
              )}
            >
              <div className="col-span-1 flex items-center lg:block hidden">
                <button onClick={() => toggleSelect(file.id)} className="p-1 hover:bg-muted rounded-md transition-colors">
                  {selectedFiles.includes(file.id) ? <CheckSquare size={18} className="text-accent" /> : <Square size={18} />}
                </button>
              </div>

              <div className="col-span-11 lg:col-span-5 flex items-center gap-4">
                <div className="p-3 bg-muted rounded-xl">
                  {getFileIcon(file.type)}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm truncate group-hover:text-accent transition-colors cursor-pointer">
                    {file.name}
                  </h3>
                  <div className="flex items-center gap-2 lg:hidden">
                    <span className="text-[10px] text-muted-foreground font-bold uppercase">{file.size}</span>
                    <span className="text-[10px] text-muted-foreground">•</span>
                    <span className="text-[10px] text-muted-foreground font-bold uppercase">{file.date}</span>
                  </div>
                </div>
              </div>

              <div className="col-span-2 hidden lg:block">
                <span className="text-sm font-medium text-muted-foreground">{file.size}</span>
              </div>

              <div className="col-span-2 hidden lg:block">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock size={14} />
                  <span className="text-sm font-medium">{file.date}</span>
                </div>
              </div>

              <div className="col-span-1 hidden lg:block">
                <span className={cn(
                  "px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider",
                  file.status === 'ready' ? "bg-green-500/10 text-green-500" : 
                  file.status === 'processing' ? "bg-accent/10 text-accent animate-pulse" : 
                  "bg-red-500/10 text-red-500"
                )}>
                  {file.status}
                </span>
              </div>

              <div className="col-span-1 flex items-center justify-end gap-2">
                <button className="p-2 hover:bg-muted rounded-full transition-colors opacity-0 group-hover:opacity-100">
                  <ExternalLink size={16} className="text-muted-foreground" />
                </button>
                <button className="p-2 hover:bg-muted rounded-full transition-colors">
                  <MoreVertical size={18} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {filteredFiles.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
              <FolderOpen size={40} />
            </div>
            <div>
              <h3 className="text-xl font-bold">No files found</h3>
              <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                Try a different search term or upload new assets.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-muted/30 border border-border rounded-3xl p-6 flex items-start gap-4">
          <div className="p-3 bg-blue-500/10 rounded-2xl">
            <FileVideo size={24} className="text-blue-500" />
          </div>
          <div>
            <h4 className="font-bold">Video Assets</h4>
            <p className="text-2xl font-display font-bold mt-1">10.2 GB</p>
            <p className="text-xs text-muted-foreground mt-1">3 active files</p>
          </div>
        </div>
        <div className="bg-muted/30 border border-border rounded-3xl p-6 flex items-start gap-4">
          <div className="p-3 bg-purple-500/10 rounded-2xl">
            <FileImage size={24} className="text-purple-500" />
          </div>
          <div>
            <h4 className="font-bold">Image Assets</h4>
            <p className="text-2xl font-display font-bold mt-1">2.1 GB</p>
            <p className="text-xs text-muted-foreground mt-1">12 active files</p>
          </div>
        </div>
        <div className="bg-muted/30 border border-border rounded-3xl p-6 flex items-start gap-4">
          <div className="p-3 bg-orange-500/10 rounded-2xl">
            <FileText size={24} className="text-orange-500" />
          </div>
          <div>
            <h4 className="font-bold">AI Assets</h4>
            <p className="text-2xl font-display font-bold mt-1">120 MB</p>
            <p className="text-xs text-muted-foreground mt-1">45 generated files</p>
          </div>
        </div>
      </div>
    </div>
  );
};
