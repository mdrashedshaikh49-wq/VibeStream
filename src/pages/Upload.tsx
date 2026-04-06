import React, { useState, useEffect } from 'react';
import { Upload as UploadIcon, X, Film, Image as ImageIcon, CheckCircle2, Globe, Lock, EyeOff, Hash, Scissors, Languages, Sparkles, Play, Loader2, MessageSquare, RefreshCw, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { translateMetadata, generateDubbingPreview, generateSubtitles, generateMetadataSuggestions } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { db, collection, addDoc, Timestamp, handleFirestoreError, OperationType, doc, getDoc, updateDoc } from '../firebase';

export const Upload = () => {
  const [step, setStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [visibility, setVisibility] = useState('public');
  const [isDubbingEnabled, setIsDubbingEnabled] = useState(false);
  const [isSubtitlesEnabled, setIsSubtitlesEnabled] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(['Spanish', 'French']);
  const [selectedSubtitleLanguages, setSelectedSubtitleLanguages] = useState<string[]>(['English', 'Spanish']);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [dubbingProgress, setDubbingProgress] = useState<Record<string, number>>({});
  const [subtitleProgress, setSubtitleProgress] = useState<Record<string, number>>({});
  const [previewingLang, setPreviewingLang] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [suggestedDescriptions, setSuggestedDescriptions] = useState<string[]>([]);
  const [showTitleSuggestions, setShowTitleSuggestions] = useState(false);
  const [showDescSuggestions, setShowDescSuggestions] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const replaceParam = searchParams.get('replace') === 'true';

  useEffect(() => {
    if (editId && user) {
      const fetchVideo = async () => {
        try {
          const videoDoc = await getDoc(doc(db, 'videos', editId));
          if (videoDoc.exists()) {
            const data = videoDoc.data();
            if (data.authorUid !== user.uid) {
              navigate('/content');
              return;
            }
            setTitle(data.title);
            setDescription(data.description);
            setThumbnailPreview(data.thumbnail);
            setUploadedVideoUrl(data.videoUrl);
            setVisibility(data.visibility || 'public');
            setIsEditing(true);
            if (replaceParam) {
              setIsReplacing(true);
              setStep(1);
            } else {
              setStep(2);
            }
          }
        } catch (error) {
          console.error("Error fetching video for edit:", error);
        }
      };
      fetchVideo();
    }
  }, [editId, user, navigate, replaceParam]);

  const dubbingLanguages = [
    'Spanish', 'French', 'German', 'Japanese', 'Hindi', 'Korean', 'Portuguese', 'Italian', 'Bengali'
  ];

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages(prev => 
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const toggleSubtitleLanguage = (lang: string) => {
    setSelectedSubtitleLanguages(prev => 
      prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang]
    );
  };

  const handlePreviewDubbing = async (lang: string) => {
    if (previewingLang) return;
    setPreviewingLang(lang);
    try {
      const text = title || "Welcome to VibeStream, where your vibes go global!";
      const base64Audio = await generateDubbingPreview(text, lang);
      if (base64Audio) {
        const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
        audio.play();
      }
    } catch (error) {
      console.error("Dubbing preview failed", error);
    } finally {
      setPreviewingLang(null);
    }
  };

  const handlePublish = async () => {
    if (!user) {
      alert("Please sign in to publish videos.");
      return;
    }
    setIsPublishing(true);
    
    // Process Dubbing
    if (isDubbingEnabled && selectedLanguages.length > 0) {
      for (const lang of selectedLanguages) {
        setDubbingProgress(prev => ({ ...prev, [lang]: 0 }));
        for (let i = 0; i <= 100; i += 20) {
          setDubbingProgress(prev => ({ ...prev, [lang]: i }));
          await new Promise(r => setTimeout(r, 400));
        }
      }
    }

    // Process Subtitles
    if (isSubtitlesEnabled && selectedSubtitleLanguages.length > 0) {
      for (const lang of selectedSubtitleLanguages) {
        setSubtitleProgress(prev => ({ ...prev, [lang]: 0 }));
        for (let i = 0; i <= 100; i += 25) {
          setSubtitleProgress(prev => ({ ...prev, [lang]: i }));
          await new Promise(r => setTimeout(r, 300));
        }
      }
      
      try {
        const text = title + " " + description;
        const subtitles = await generateSubtitles(text, selectedSubtitleLanguages);
        console.log("AI Subtitles:", subtitles);
      } catch (error) {
        console.error("AI Subtitle generation failed", error);
      }
    }
    
    if (isDubbingEnabled || isSubtitlesEnabled) {
      try {
        const translations = await translateMetadata(title, description, [...new Set([...selectedLanguages, ...selectedSubtitleLanguages])]);
        console.log("AI Translations:", translations);
      } catch (error) {
        console.error("AI Translation failed", error);
      }
    } else {
      await new Promise(r => setTimeout(r, 1500));
    }

    // Save to Firestore
    try {
      const videoData: any = {
        title: title || 'Untitled Video',
        description,
        thumbnail: thumbnailPreview || `https://picsum.photos/seed/${title || 'video'}/1920/1080`,
        videoUrl: uploadedVideoUrl || "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        authorUid: user.uid,
        authorName: profile?.name || user.displayName || 'Anonymous',
        authorAvatar: profile?.avatar || user.photoURL || '',
        visibility,
        status: 'published',
        updatedAt: Timestamp.now(),
        aiStatus: {
          dubbing: isDubbingEnabled ? 'ready' : 'none',
          subtitles: isSubtitlesEnabled ? 'ready' : 'none'
        }
      };

      if (isEditing) {
        await updateDoc(doc(db, 'videos', editId!), videoData);
      } else {
        videoData.views = 0;
        videoData.likes = 0;
        videoData.duration = "10:00"; // Mock duration
        videoData.category = "Entertainment";
        videoData.createdAt = Timestamp.now();
        await addDoc(collection(db, 'videos'), videoData);
      }
      navigate('/content');
    } catch (error) {
      console.error("Failed to save video", error);
      handleFirestoreError(error, isEditing ? OperationType.UPDATE : OperationType.WRITE, isEditing ? `videos/${editId}` : 'videos');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!user) return;
    setIsSavingDraft(true);
    try {
      const videoData: any = {
        title: title || 'Untitled Draft',
        description,
        thumbnail: thumbnailPreview || `https://picsum.photos/seed/${title || 'draft'}/1920/1080`,
        videoUrl: uploadedVideoUrl || "",
        authorUid: user.uid,
        authorName: profile?.name || user.displayName || 'Anonymous',
        authorAvatar: profile?.avatar || user.photoURL || '',
        visibility: 'private',
        status: 'draft',
        updatedAt: Timestamp.now(),
        aiStatus: {
          dubbing: 'none',
          subtitles: 'none'
        }
      };

      if (isEditing) {
        await updateDoc(doc(db, 'videos', editId!), videoData);
      } else {
        videoData.views = 0;
        videoData.likes = 0;
        videoData.duration = "10:00"; // Mock duration
        videoData.category = "Entertainment";
        videoData.createdAt = Timestamp.now();
        await addDoc(collection(db, 'videos'), videoData);
      }
      navigate('/content');
    } catch (error) {
      console.error("Failed to save draft", error);
    } finally {
      setIsSavingDraft(false);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setVideoFile(file);
    setTitle(file.name.split('.').slice(0, -1).join('.'));
    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('video', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      const contentType = xhr.getResponseHeader('content-type');
      console.log('Upload response status:', xhr.status);
      console.log('Upload response content-type:', contentType);
      console.log('Upload response text:', xhr.responseText);
      
      if (xhr.status === 200 && contentType && contentType.includes('application/json')) {
        try {
          const response = JSON.parse(xhr.responseText);
          setUploadedVideoUrl(response.videoUrl);
          setIsUploading(false);
          setStep(2);
        } catch (e) {
          console.error('Failed to parse upload response:', e);
          setIsUploading(false);
          alert('Upload failed: Invalid server response.');
        }
      } else {
        console.error('Upload failed:', xhr.status, xhr.statusText);
        setIsUploading(false);
        let errorMessage = 'Upload failed. Please try again.';
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorResponse = JSON.parse(xhr.responseText);
            if (errorResponse.error) {
              errorMessage = errorResponse.error;
            }
          } catch (e) {
            // Ignore parse error for error response
          }
        }
        alert(errorMessage);
      }
    };

    xhr.onerror = () => {
      console.error('Upload error');
      setIsUploading(false);
      alert('An error occurred during upload.');
    };

    xhr.onabort = () => {
      console.error('Upload aborted');
      setIsUploading(false);
      alert('Upload was aborted.');
    };

    xhr.send(formData);
  };

  const handleThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setThumbnailFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1280;
        const MAX_HEIGHT = 720;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
          setThumbnailPreview(compressedDataUrl);
        } else {
          setThumbnailPreview(reader.result as string);
        }
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleGetSuggestions = async () => {
    if (isSuggesting) return;
    setIsSuggesting(true);
    try {
      const suggestions = await generateMetadataSuggestions(videoFile?.name || '', title, description);
      setSuggestedTitles(suggestions.titles);
      setSuggestedDescriptions(suggestions.descriptions);
      setShowTitleSuggestions(true);
      setShowDescSuggestions(true);
    } catch (error) {
      console.error("Failed to get suggestions", error);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleReplaceVideo = () => {
    setIsReplacing(true);
    setVideoFile(null);
    setUploadedVideoUrl(null);
    setUploadProgress(0);
    setStep(0);
    setIsReplacing(false);
  };

  const visibilityOptions = [
    { id: 'public', label: 'Public', description: 'Everyone can watch your video', icon: Globe },
    { id: 'unlisted', label: 'Unlisted', description: 'Anyone with the link can watch', icon: EyeOff },
    { id: 'private', label: 'Private', description: 'Only you can watch your video', icon: Lock },
  ];

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="bg-muted/20 border border-border rounded-[2.5rem] overflow-hidden backdrop-blur-sm">
        <div className="p-6 sm:p-8 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/10 text-accent rounded-2xl flex items-center justify-center">
              <Film size={20} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight">Studio Upload</h1>
          </div>
          <button className="p-2 hover:bg-muted rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 sm:p-10">
          <AnimatePresence mode="wait">
            {step === 1 ? (
                <label className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-border/50 rounded-[2rem] bg-muted/10 hover:bg-muted/20 transition-colors group cursor-pointer w-full">
                  <input 
                    type="file" 
                    accept="video/*" 
                    className="hidden" 
                    onChange={handleUpload}
                    disabled={isUploading}
                  />
                  <motion.div 
                    animate={isUploading ? { y: [0, -10, 0] } : {}}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="w-24 h-24 bg-accent text-white rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-accent/20 group-hover:scale-110 transition-transform"
                  >
                    <UploadIcon size={40} />
                  </motion.div>
                  <h2 className="text-2xl sm:text-3xl font-bold mb-3 font-display">Drop your vibe here</h2>
                  <p className="text-muted-foreground mb-10 text-center max-w-xs">
                    Drag and drop video files to upload. Your videos will be private until you publish them.
                  </p>
                  
                  <div className="bg-foreground text-background px-12 py-4 rounded-full font-bold hover:opacity-90 transition-all disabled:opacity-50 flex flex-col items-center gap-3 shadow-xl min-w-[240px]">
                    {isUploading ? (
                      <div className="w-full space-y-3">
                        <div className="flex items-center justify-center gap-3">
                          <div className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin"></div>
                          <span>Uploading {uploadProgress}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-background/20 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${uploadProgress}%` }}
                            className="h-full bg-background"
                          />
                        </div>
                      </div>
                    ) : (
                      'Select Files'
                    )}
                  </div>
                  
                  <div className="mt-12 flex gap-8 text-xs text-muted-foreground font-medium uppercase tracking-widest">
                    <span>MP4, MOV, AVI</span>
                    <span>Up to 4K</span>
                    <span>Max 2GB</span>
                  </div>
                </label>
            ) : (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-10"
              >
                <div className="flex items-center gap-4 p-5 bg-accent/5 text-accent rounded-[1.5rem] border border-accent/10">
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-white">
                    <CheckCircle2 size={20} />
                  </div>
                  <div>
                    <p className="font-bold">Upload complete!</p>
                    <p className="text-sm opacity-80">Your video is ready to be customized and published.</p>
                    <button 
                      onClick={() => navigate('/content')}
                      className="mt-2 text-xs font-bold underline hover:opacity-80 transition-opacity"
                    >
                      View in Gallery
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  <div className="lg:col-span-2 space-y-8">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between ml-1">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Title</label>
                        <button 
                          onClick={handleGetSuggestions}
                          disabled={isSuggesting}
                          className="flex items-center gap-1.5 text-[10px] font-bold text-accent hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          {isSuggesting ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                          <span>AI SUGGEST</span>
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => setTitle(e.target.value)}
                          placeholder="Give your video a catchy title"
                          className="w-full bg-muted/50 border border-border rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all text-lg font-medium"
                        />
                        <AnimatePresence>
                          {showTitleSuggestions && suggestedTitles.length > 0 && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-xl z-50 p-2 space-y-1"
                            >
                              <div className="flex items-center justify-between px-2 py-1">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">AI Suggestions</span>
                                <button onClick={() => setShowTitleSuggestions(false)} className="text-muted-foreground hover:text-foreground"><X size={12} /></button>
                              </div>
                              {suggestedTitles.map((t, i) => (
                                <button
                                  key={i}
                                  onClick={() => {
                                    setTitle(t);
                                    setShowTitleSuggestions(false);
                                  }}
                                  className="w-full text-left px-3 py-2 text-xs hover:bg-muted rounded-lg transition-colors line-clamp-1"
                                >
                                  {t}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between ml-1">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Description</label>
                        <button 
                          onClick={handleGetSuggestions}
                          disabled={isSuggesting}
                          className="flex items-center gap-1.5 text-[10px] font-bold text-accent hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          {isSuggesting ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                          <span>AI SUGGEST</span>
                        </button>
                      </div>
                      <div className="relative">
                        <textarea
                          rows={5}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="What's this vibe about?"
                          className="w-full bg-muted/50 border border-border rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all resize-none"
                        />
                        <AnimatePresence>
                          {showDescSuggestions && suggestedDescriptions.length > 0 && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute top-full left-0 right-0 mt-2 bg-background border border-border rounded-xl shadow-xl z-50 p-2 space-y-1"
                            >
                              <div className="flex items-center justify-between px-2 py-1">
                                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">AI Suggestions</span>
                                <button onClick={() => setShowDescSuggestions(false)} className="text-muted-foreground hover:text-foreground"><X size={12} /></button>
                              </div>
                              {suggestedDescriptions.map((d, i) => (
                                <button
                                  key={i}
                                  onClick={() => {
                                    setDescription(d);
                                    setShowDescSuggestions(false);
                                  }}
                                  className="w-full text-left px-3 py-2 text-xs hover:bg-muted rounded-lg transition-colors line-clamp-2"
                                >
                                  {d}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1">Category</label>
                        <select className="w-full bg-muted/50 border border-border rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-accent/50 appearance-none cursor-pointer font-medium">
                          <option>Entertainment</option>
                          <option>Technology</option>
                          <option>Gaming</option>
                          <option>Lifestyle</option>
                          <option>Music</option>
                        </select>
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1">Tags</label>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Add tags (comma separated)"
                            className="w-full bg-muted/50 border border-border rounded-2xl pl-12 pr-5 py-4 focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
                          />
                          <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div className="space-y-3">
                      <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1">Video Preview</label>
                      <div className="aspect-video bg-black rounded-2xl overflow-hidden border border-border relative group">
                        <div className="absolute top-3 left-3 z-10">
                          <span className="bg-accent text-white px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider shadow-lg">Original Video</span>
                        </div>
                        {uploadedVideoUrl ? (
                          <>
                            <video 
                              src={uploadedVideoUrl} 
                              className="w-full h-full object-contain"
                              controls
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button 
                                onClick={handleReplaceVideo}
                                className="bg-white text-black px-4 py-2 rounded-xl text-xs font-bold hover:scale-105 transition-all flex items-center gap-2"
                              >
                                <RefreshCw size={14} />
                                Change Video
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <div className="text-center space-y-3">
                              <Loader2 className="w-8 h-8 text-accent animate-spin mx-auto" />
                              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Uploading Original...</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1">Thumbnail</label>
                      <label className="aspect-video bg-muted/50 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-muted transition-all group overflow-hidden relative">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={handleThumbnailUpload}
                        />
                        {thumbnailPreview ? (
                          <img 
                            src={thumbnailPreview} 
                            alt="Thumbnail preview" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="flex flex-col items-center group-hover:scale-110 transition-transform">
                            <ImageIcon size={32} className="text-muted-foreground mb-2" />
                            <span className="text-sm font-bold">Auto-generated</span>
                            <span className="text-xs text-muted-foreground">or click to upload</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-accent/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </label>
                    </div>

                    <div className="space-y-4">
                      <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest ml-1">Visibility</label>
                      <div className="space-y-2">
                        {visibilityOptions.map((option) => (
                          <button
                            key={option.id}
                            onClick={() => setVisibility(option.id)}
                            className={cn(
                              "w-full flex items-center gap-4 p-4 rounded-2xl border transition-all text-left group",
                              visibility === option.id 
                                ? "bg-accent/10 border-accent text-accent" 
                                : "bg-muted/30 border-border hover:border-muted-foreground"
                            )}
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                              visibility === option.id ? "bg-accent text-white" : "bg-muted text-muted-foreground group-hover:bg-border"
                            )}>
                              <option.icon size={20} />
                            </div>
                            <div className="flex-1">
                              <p className="font-bold text-sm">{option.label}</p>
                              <p className="text-xs opacity-70">{option.description}</p>
                            </div>
                            <div className={cn(
                              "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                              visibility === option.id ? "border-accent bg-accent" : "border-muted-foreground/30"
                            )}>
                              {visibility === option.id && <div className="w-2 h-2 bg-white rounded-full" />}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* AI Dubbing Section */}
                    <div className="space-y-4 pt-4 border-t border-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Languages size={18} className="text-accent" />
                          <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">AI Dubbing</label>
                        </div>
                        <button 
                          onClick={() => setIsDubbingEnabled(!isDubbingEnabled)}
                          className={cn(
                            "w-12 h-6 rounded-full transition-all relative",
                            isDubbingEnabled ? "bg-accent" : "bg-muted"
                          )}
                        >
                          <motion.div 
                            animate={{ x: isDubbingEnabled ? 24 : 4 }}
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                          />
                        </button>
                      </div>
                      
                      <AnimatePresence>
                        {isDubbingEnabled && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 overflow-hidden"
                          >
                            <p className="text-xs text-muted-foreground font-medium">
                              Automatically translate and dub your video into multiple languages using AI.
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {dubbingLanguages.map(lang => (
                                <div key={lang} className="flex items-center gap-1">
                                  <button
                                    onClick={() => toggleLanguage(lang)}
                                    className={cn(
                                      "px-3 py-1.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-2",
                                      selectedLanguages.includes(lang)
                                        ? "bg-accent/10 border-accent text-accent"
                                        : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                                    )}
                                  >
                                    {lang}
                                    {isPublishing && selectedLanguages.includes(lang) && (
                                      <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                                    )}
                                  </button>
                                  {selectedLanguages.includes(lang) && (
                                    <button 
                                      onClick={() => handlePreviewDubbing(lang)}
                                      disabled={previewingLang !== null}
                                      className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-accent transition-colors"
                                      title={`Preview ${lang} dubbing`}
                                    >
                                      {previewingLang === lang ? (
                                        <Loader2 size={14} className="animate-spin" />
                                      ) : (
                                        <Play size={14} />
                                      )}
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                            
                            {isPublishing && isDubbingEnabled && (
                              <div className="space-y-2 mt-4">
                                {selectedLanguages.map(lang => (
                                  <div key={lang} className="space-y-1">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                                      <span>{lang} Dubbing</span>
                                      <span>{dubbingProgress[lang] || 0}%</span>
                                    </div>
                                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                                      <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${dubbingProgress[lang] || 0}%` }}
                                        className="h-full bg-accent"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                            <div className="p-3 bg-accent/5 border border-accent/10 rounded-xl flex items-center gap-2">
                              <Sparkles size={14} className="text-accent" />
                              <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Powered by VibeAI Dubbing</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* AI Subtitles Section */}
                    <div className="space-y-4 pt-4 border-t border-border">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MessageSquare size={18} className="text-accent" />
                          <label className="text-sm font-bold text-muted-foreground uppercase tracking-widest">AI Subtitles</label>
                        </div>
                        <button 
                          onClick={() => setIsSubtitlesEnabled(!isSubtitlesEnabled)}
                          className={cn(
                            "w-12 h-6 rounded-full transition-all relative",
                            isSubtitlesEnabled ? "bg-accent" : "bg-muted"
                          )}
                        >
                          <motion.div 
                            animate={{ x: isSubtitlesEnabled ? 24 : 4 }}
                            className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                          />
                        </button>
                      </div>
                      
                      <AnimatePresence>
                        {isSubtitlesEnabled && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="space-y-4 overflow-hidden"
                          >
                            <p className="text-xs text-muted-foreground font-medium">
                              Generate high-accuracy subtitles in multiple languages automatically.
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {dubbingLanguages.map(lang => (
                                <button
                                  key={lang}
                                  onClick={() => toggleSubtitleLanguage(lang)}
                                  className={cn(
                                    "px-3 py-1.5 rounded-xl text-xs font-bold transition-all border",
                                    selectedSubtitleLanguages.includes(lang)
                                      ? "bg-accent/10 border-accent text-accent"
                                      : "bg-muted border-border text-muted-foreground hover:border-muted-foreground"
                                  )}
                                >
                                  {lang}
                                </button>
                              ))}
                            </div>
                            
                            {isPublishing && isSubtitlesEnabled && (
                              <div className="space-y-2 mt-4">
                                {selectedSubtitleLanguages.map(lang => (
                                  <div key={lang} className="space-y-1">
                                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                                      <span>{lang} Subtitles</span>
                                      <span>{subtitleProgress[lang] || 0}%</span>
                                    </div>
                                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                                      <motion.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${subtitleProgress[lang] || 0}%` }}
                                        className="h-full bg-accent"
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                  <div className="flex flex-col sm:flex-row justify-end gap-4 pt-8 border-t border-border">
                    <button 
                      onClick={handleSaveDraft}
                      disabled={isSavingDraft || isPublishing}
                      className="flex items-center justify-center gap-2 px-8 py-3 bg-muted hover:bg-border rounded-full font-bold transition-all border border-border order-4 sm:order-1"
                    >
                      {isSavingDraft ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                      <span>Save Draft</span>
                    </button>
                    <button 
                      onClick={() => navigate('/editor')}
                      className="flex items-center justify-center gap-2 px-8 py-3 bg-muted hover:bg-border rounded-full font-bold transition-all border border-border order-3 sm:order-2"
                    >
                      <Scissors size={18} />
                      <span>Edit Video</span>
                    </button>
                    <button 
                      onClick={() => navigate('/content')} 
                      className="px-8 py-3 rounded-full font-bold hover:bg-muted transition-colors order-2 sm:order-3"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handlePublish}
                      disabled={isPublishing || isSavingDraft}
                      className="bg-accent text-white px-12 py-3 rounded-full font-bold hover:scale-105 hover:shadow-xl hover:shadow-accent/20 active:scale-95 transition-all order-1 sm:order-4 flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
                    >
                      {isPublishing ? (
                        <>
                          <Loader2 size={18} className="animate-spin" />
                          <span>{isDubbingEnabled || isSubtitlesEnabled ? 'AI Processing & Publishing...' : 'Publishing...'}</span>
                        </>
                      ) : (
                        isEditing ? 'Update Vibe' : 'Publish Vibe'
                      )}
                    </button>
                  </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
