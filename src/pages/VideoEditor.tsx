import React, { useState, useRef, useEffect } from 'react';
import { 
  Scissors, 
  Trash2, 
  Plus, 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Download, 
  Save, 
  Undo, 
  Redo, 
  Layers,
  Settings as SettingsIcon,
  Volume2,
  Maximize2,
  ChevronLeft,
  Languages,
  Mic,
  Loader2,
  VolumeX
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { dubbingService } from '../services/dubbingService';

interface Clip {
  id: string;
  startTime: number;
  endTime: number;
  duration: number;
  thumbnail: string;
}

export const VideoEditor = () => {
  const navigate = useNavigate();
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(120); // 2 minutes mock
  const [clips, setClips] = useState<Clip[]>([
    { id: 'c1', startTime: 0, endTime: 45, duration: 45, thumbnail: 'https://picsum.photos/seed/edit1/160/90' },
    { id: 'c2', startTime: 45, endTime: 90, duration: 45, thumbnail: 'https://picsum.photos/seed/edit2/160/90' },
    { id: 'c3', startTime: 90, endTime: 120, duration: 30, thumbnail: 'https://picsum.photos/seed/edit3/160/90' },
  ]);
  const [selectedClipId, setSelectedClipId] = useState<string | null>('c1');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [activePanel, setActivePanel] = useState<'layers' | 'dubbing' | 'settings'>('layers');
  
  // AI Dubbing State
  const [dubbingText, setDubbingText] = useState("Hello, welcome to this video tutorial!");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [selectedVoice, setSelectedVoice] = useState<'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'>('Kore');
  const [isGeneratingDub, setIsGeneratingDub] = useState(false);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  const timelineRef = useRef<HTMLDivElement>(null);

  const languages = ["English", "Spanish", "French", "German", "Hindi", "Japanese", "Korean", "Chinese"];
  const voices: { name: string; id: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' }[] = [
    { name: "Puck (Male)", id: 'Puck' },
    { name: "Charon (Male)", id: 'Charon' },
    { name: "Kore (Female)", id: 'Kore' },
    { name: "Fenrir (Male)", id: 'Fenrir' },
    { name: "Zephyr (Female)", id: 'Zephyr' }
  ];

  const handleGenerateDub = async () => {
    setIsGeneratingDub(true);
    try {
      const base64Audio = await dubbingService.generatePreview({
        text: dubbingText,
        language: selectedLanguage,
        voice: selectedVoice
      });

      // Play the audio using Web Audio API (since it's raw PCM 24kHz)
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert PCM to AudioBuffer
      // Assuming 16-bit PCM mono 24kHz
      const buffer = audioContextRef.current.createBuffer(1, len / 2, 24000);
      const channelData = buffer.getChannelData(0);
      const view = new DataView(bytes.buffer);
      
      for (let i = 0; i < len / 2; i++) {
        // Read 16-bit signed integer
        const sample = view.getInt16(i * 2, true);
        // Normalize to [-1, 1]
        channelData[i] = sample / 32768;
      }

      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.start();
      
      setAudioPreviewUrl("playing"); // Just to indicate success
    } catch (error) {
      console.error("Dubbing failed:", error);
    } finally {
      setIsGeneratingDub(false);
    }
  };

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, totalDuration]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms}`;
  };

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    setCurrentTime(percentage * totalDuration);
  };

  const splitClip = () => {
    if (!selectedClipId) return;
    const clipIndex = clips.findIndex(c => c.id === selectedClipId);
    const clip = clips[clipIndex];
    
    // Simple split logic simulation
    const splitPoint = currentTime;
    if (splitPoint <= clip.startTime || splitPoint >= clip.endTime) return;

    const newClips = [...clips];
    const firstHalf = { ...clip, endTime: splitPoint, duration: splitPoint - clip.startTime };
    const secondHalf = { 
      id: `c${Date.now()}`, 
      startTime: splitPoint, 
      endTime: clip.endTime, 
      duration: clip.endTime - splitPoint,
      thumbnail: clip.thumbnail 
    };
    
    newClips.splice(clipIndex, 1, firstHalf, secondHalf);
    setClips(newClips);
  };

  const deleteClip = (id: string) => {
    setClips(prev => prev.filter(c => c.id !== id));
    if (selectedClipId === id) setSelectedClipId(null);
  };

  return (
    <div className="fixed inset-0 bg-background z-[100] flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 border-b border-border px-6 flex items-center justify-between bg-muted/20 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-muted rounded-full transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
              <Scissors size={18} className="text-white" />
            </div>
            <h1 className="font-display font-bold text-lg tracking-tight">Studio Editor</h1>
            <span className="text-xs font-bold px-2 py-0.5 bg-accent/10 text-accent rounded-full">BETA</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-xl text-sm font-bold transition-all border border-border">
            <Undo size={16} />
          </button>
          <button className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-xl text-sm font-bold transition-all border border-border">
            <Redo size={16} />
          </button>
          <div className="w-px h-6 bg-border mx-2" />
          <button className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border">
            <Save size={16} />
            <span>Save Draft</span>
          </button>
          <button className="flex items-center gap-2 px-6 py-2 bg-accent text-white rounded-xl font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20">
            <Download size={16} />
            <span>Export</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Toolbar */}
        <aside className="w-16 border-r border-border flex flex-col items-center py-6 gap-6 bg-muted/10">
          <button 
            onClick={() => setActivePanel('layers')}
            className={cn("p-3 rounded-2xl transition-all", activePanel === 'layers' ? "bg-accent/10 text-accent" : "hover:bg-muted text-muted-foreground")}
          >
            <Layers size={24} />
          </button>
          <button 
            onClick={() => setActivePanel('dubbing')}
            className={cn("p-3 rounded-2xl transition-all", activePanel === 'dubbing' ? "bg-accent/10 text-accent" : "hover:bg-muted text-muted-foreground")}
          >
            <Mic size={24} />
          </button>
          <button className="p-3 hover:bg-muted text-muted-foreground rounded-2xl transition-all">
            <Plus size={24} />
          </button>
          <button className="p-3 hover:bg-muted text-muted-foreground rounded-2xl transition-all">
            <Volume2 size={24} />
          </button>
          <div className="mt-auto">
            <button 
              onClick={() => setActivePanel('settings')}
              className={cn("p-3 rounded-2xl transition-all", activePanel === 'settings' ? "bg-accent/10 text-accent" : "hover:bg-muted text-muted-foreground")}
            >
              <SettingsIcon size={24} />
            </button>
          </div>
        </aside>

        {/* Side Panel */}
        <AnimatePresence mode="wait">
          {activePanel === 'dubbing' && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-r border-border bg-muted/5 overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h2 className="font-bold flex items-center gap-2">
                  <Mic size={18} className="text-accent" />
                  AI Dubbing
                </h2>
                <button onClick={() => setActivePanel('layers')} className="p-1 hover:bg-muted rounded-lg">
                  <ChevronLeft size={16} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Script Text</label>
                  <textarea 
                    value={dubbingText}
                    onChange={(e) => setDubbingText(e.target.value)}
                    className="w-full h-32 bg-background border border-border rounded-xl p-4 text-sm focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all resize-none"
                    placeholder="Enter text to dub..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Language</label>
                  <div className="grid grid-cols-2 gap-2">
                    {languages.map(lang => (
                      <button
                        key={lang}
                        onClick={() => setSelectedLanguage(lang)}
                        className={cn(
                          "px-3 py-2 rounded-lg text-xs font-bold border transition-all",
                          selectedLanguage === lang ? "bg-accent border-accent text-white" : "bg-background border-border hover:border-muted-foreground"
                        )}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Voice Artist</label>
                  <div className="space-y-2">
                    {voices.map(voice => (
                      <button
                        key={voice.id}
                        onClick={() => setSelectedVoice(voice.id)}
                        className={cn(
                          "w-full px-4 py-3 rounded-xl text-sm font-bold border flex items-center justify-between transition-all",
                          selectedVoice === voice.id ? "bg-accent/5 border-accent text-accent" : "bg-background border-border hover:border-muted-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("w-2 h-2 rounded-full", selectedVoice === voice.id ? "bg-accent" : "bg-muted-foreground/30")} />
                          {voice.name}
                        </div>
                        {selectedVoice === voice.id && <Volume2 size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-border bg-background/50">
                <button 
                  onClick={handleGenerateDub}
                  disabled={isGeneratingDub || !dubbingText}
                  className="w-full py-4 bg-accent text-white rounded-2xl font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isGeneratingDub ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Play size={20} />
                      <span>Preview Dubbing</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-center text-muted-foreground mt-4 leading-relaxed">
                  AI will generate a 24kHz high-fidelity preview using the selected voice and language.
                </p>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col bg-black/20">
          {/* Preview Window */}
          <div className="flex-1 flex items-center justify-center p-8 relative">
            <div className="aspect-video w-full max-w-4xl bg-black rounded-3xl overflow-hidden shadow-2xl border border-border relative group">
              <img 
                src="https://picsum.photos/seed/preview/1280/720" 
                alt="Preview" 
                className="w-full h-full object-cover opacity-80"
              />
              
              {/* Overlay Controls */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-20 h-20 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center hover:scale-110 transition-transform"
                >
                  {isPlaying ? <Pause size={40} fill="white" /> : <Play size={40} fill="white" className="ml-2" />}
                </button>
              </div>

              {/* Bottom Bar */}
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button className="text-white hover:text-accent transition-colors"><SkipBack size={20} /></button>
                  <button 
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="text-white hover:text-accent transition-colors"
                  >
                    {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                  </button>
                  <button className="text-white hover:text-accent transition-colors"><SkipForward size={20} /></button>
                  <span className="text-white font-mono text-sm ml-2">{formatTime(currentTime)} / {formatTime(totalDuration)}</span>
                </div>
                <div className="flex items-center gap-4">
                  <Volume2 size={20} className="text-white" />
                  <Maximize2 size={20} className="text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="h-80 border-t border-border bg-background flex flex-col">
            {/* Timeline Toolbar */}
            <div className="h-12 border-b border-border px-6 flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-4">
                <button 
                  onClick={splitClip}
                  className="flex items-center gap-2 px-3 py-1 hover:bg-muted rounded-lg text-xs font-bold transition-all border border-border"
                >
                  <Scissors size={14} />
                  <span>Split</span>
                </button>
                <button 
                  onClick={() => selectedClipId && deleteClip(selectedClipId)}
                  className="flex items-center gap-2 px-3 py-1 hover:bg-red-500/10 text-red-500 rounded-lg text-xs font-bold transition-all border border-red-500/20"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Zoom</span>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="2" 
                    step="0.1" 
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(parseFloat(e.target.value))}
                    className="w-24 accent-accent"
                  />
                </div>
              </div>
            </div>

            {/* Timeline Tracks */}
            <div className="flex-1 overflow-x-auto overflow-y-hidden no-scrollbar relative">
              <div 
                ref={timelineRef}
                onClick={handleTimelineClick}
                className="min-w-full h-full p-8 relative cursor-crosshair"
                style={{ width: `${100 * zoomLevel}%` }}
              >
                {/* Time Markers */}
                <div className="absolute top-0 left-0 right-0 h-6 flex border-b border-border/50">
                  {Array.from({ length: 13 }).map((_, i) => (
                    <div key={i} className="flex-1 border-l border-border/50 text-[10px] font-bold text-muted-foreground pl-1">
                      {formatTime(i * 10)}
                    </div>
                  ))}
                </div>

                {/* Clips Track */}
                <div className="mt-8 flex gap-1 h-32 relative">
                  <AnimatePresence mode="popLayout">
                    {clips.map((clip) => (
                      <motion.div
                        key={clip.id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClipId(clip.id);
                        }}
                        className={cn(
                          "relative rounded-xl border-2 transition-all cursor-pointer overflow-hidden group",
                          selectedClipId === clip.id ? "border-accent ring-4 ring-accent/20" : "border-border hover:border-muted-foreground"
                        )}
                        style={{ width: `${(clip.duration / totalDuration) * 100}%` }}
                      >
                        <img 
                          src={clip.thumbnail} 
                          alt="Clip" 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                          <span className="text-[10px] font-bold text-white">{clip.duration.toFixed(1)}s</span>
                        </div>
                        
                        {/* Trim Handles */}
                        <div className="absolute inset-y-0 left-0 w-2 bg-accent opacity-0 group-hover:opacity-100 cursor-ew-resize" />
                        <div className="absolute inset-y-0 right-0 w-2 bg-accent opacity-0 group-hover:opacity-100 cursor-ew-resize" />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Playhead */}
                <motion.div 
                  className="absolute top-0 bottom-0 w-0.5 bg-accent z-10 pointer-events-none"
                  style={{ left: `${(currentTime / totalDuration) * 100}%` }}
                >
                  <div className="absolute -top-1 -left-1.5 w-4 h-4 bg-accent rounded-full border-2 border-background shadow-lg" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
