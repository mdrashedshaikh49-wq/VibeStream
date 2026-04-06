import React, { useState } from 'react';
import { MOCK_CREATOR_STATS } from '../types';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Play, 
  PlaySquare,
  FolderOpen,
  ArrowUpRight, 
  Download, 
  CreditCard, 
  CheckCircle2, 
  Lightbulb,
  MoreHorizontal,
  ChevronRight,
  BarChart3,
  Scissors,
  Languages,
  Loader2,
  Globe,
  Sparkles,
  MessageSquare
} from 'lucide-react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { cn } from '../lib/utils';

const StatCard = ({ title, value, change, icon: Icon, color }: { title: string, value: string, change?: string, icon: any, color: string }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="bg-muted/30 border border-border rounded-3xl p-6 space-y-4"
  >
    <div className="flex items-center justify-between">
      <div className={cn("p-3 rounded-2xl bg-opacity-10", color.replace('text-', 'bg-'))}>
        <Icon size={24} className={color} />
      </div>
      {change && (
        <div className="flex items-center gap-1 text-green-500 text-sm font-bold">
          <TrendingUp size={14} />
          {change}
        </div>
      )}
    </div>
    <div>
      <p className="text-muted-foreground text-sm font-medium uppercase tracking-wider">{title}</p>
      <h3 className="text-3xl font-display font-bold mt-1">{value}</h3>
    </div>
  </motion.div>
);

const ProgressItem = ({ label, current, target, unit }: { label: string, current: number, target: number, unit: string }) => {
  const percentage = Math.min((current / target) * 100, 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm font-bold">
        <span>{label}</span>
        <span className="text-muted-foreground">{current.toLocaleString()} / {target.toLocaleString()} {unit}</span>
      </div>
      <div className="h-3 bg-muted rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full bg-accent rounded-full shadow-[0_0_12px_rgba(59,130,246,0.5)]"
        />
      </div>
    </div>
  );
};

export const CreatorDashboard = () => {
  const stats = MOCK_CREATOR_STATS;
  const [activeChart, setActiveChart] = useState<'views' | 'revenue'>('revenue');
  const navigate = useNavigate();

  const tips = [
    { title: 'Optimize Thumbnails', desc: 'High-contrast thumbnails can increase CTR by up to 15%.', icon: Lightbulb },
    { title: 'Engage in Comments', desc: 'Replying to comments in the first hour boosts reach.', icon: Users },
    { title: 'Try Vertical Video', desc: 'Shorts are currently getting 3x more discovery.', icon: Play }
  ];

  const dubbingJobs = [
    { id: 1, title: 'The Future of AI', type: 'Dubbing', languages: ['Spanish', 'French', 'Hindi'], status: 'completed' },
    { id: 2, title: 'Minimalist Setup Tour', type: 'Subtitles', languages: ['Japanese', 'German'], status: 'processing', progress: 65 },
    { id: 3, title: 'VibeStream Intro', type: 'Dubbing', languages: ['Bengali'], status: 'completed' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">Creator Studio</h1>
          <p className="text-muted-foreground font-medium mt-1">Track your growth and monetization vibes</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/files')}
            className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border"
          >
            <FolderOpen size={18} />
            <span>File Manager</span>
          </button>
          <button 
            onClick={() => navigate('/content')}
            className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border"
          >
            <PlaySquare size={18} />
            <span>My Content</span>
          </button>
          <button 
            onClick={() => navigate('/editor')}
            className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border"
          >
            <Scissors size={18} />
            <span>Video Editor</span>
          </button>
          <button className="flex items-center gap-2 px-5 py-2.5 bg-muted hover:bg-border rounded-xl text-sm font-bold transition-all border border-border">
            <Download size={18} />
            <span>Export Report</span>
          </button>
          <button className="bg-accent text-white px-6 py-2.5 rounded-xl font-bold hover:bg-accent/90 transition-all shadow-lg shadow-accent/20">
            Go Live
          </button>
        </div>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Monthly Earnings" 
          value={stats.totalEarnings.monthly} 
          change={stats.totalEarnings.change}
          icon={DollarSign}
          color="text-green-500"
        />
        <StatCard 
          title="Avg. CPM" 
          value={stats.adRevenue.cpm} 
          icon={TrendingUp}
          color="text-blue-500"
        />
        <StatCard 
          title="Total Subscribers" 
          value="12.4K" 
          change="+850"
          icon={Users}
          color="text-purple-500"
        />
        <StatCard 
          title="Watch Time (Hrs)" 
          value="45.2K" 
          change="+1.2K"
          icon={Play}
          color="text-orange-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Analytics Chart */}
        <div className="lg:col-span-2 bg-muted/30 border border-border rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold">Revenue Analytics</h2>
              <div className="flex bg-muted rounded-xl p-1">
                <button 
                  onClick={() => setActiveChart('revenue')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", activeChart === 'revenue' ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground")}
                >
                  Revenue
                </button>
                <button 
                  onClick={() => setActiveChart('views')}
                  className={cn("px-4 py-1.5 rounded-lg text-xs font-bold transition-all", activeChart === 'views' ? "bg-accent text-white" : "text-muted-foreground hover:text-foreground")}
                >
                  Views
                </button>
              </div>
            </div>
            <button className="p-2 hover:bg-muted rounded-full transition-colors">
              <MoreHorizontal size={20} className="text-muted-foreground" />
            </button>
          </div>

          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.analyticsData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a1a1aa', fontSize: 12, fontWeight: 600 }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #262626', borderRadius: '16px', fontWeight: 600 }}
                  itemStyle={{ color: '#3b82f6' }}
                />
                <Area 
                  type="monotone" 
                  dataKey={activeChart === 'revenue' ? 'revenue' : 'views'} 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRev)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monetization Eligibility */}
        <div className="bg-muted/30 border border-border rounded-3xl p-8 space-y-8">
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Monetization Status</h2>
            <p className="text-sm text-muted-foreground font-medium">You're almost there! Complete these goals to unlock full features.</p>
          </div>

          <div className="space-y-6">
            <ProgressItem 
              label="Subscribers" 
              current={stats.eligibility.subscribers.current} 
              target={stats.eligibility.subscribers.target} 
              unit="subs"
            />
            <ProgressItem 
              label="Public Watch Hours" 
              current={stats.eligibility.watchHours.current} 
              target={stats.eligibility.watchHours.target} 
              unit="hrs"
            />
          </div>

          <div className="bg-accent/5 border border-accent/20 rounded-2xl p-4 flex items-start gap-3">
            <CheckCircle2 size={20} className="text-accent mt-0.5" />
            <div>
              <p className="text-sm font-bold">Community Guidelines</p>
              <p className="text-xs text-muted-foreground mt-0.5">Your channel has 0 active strikes.</p>
            </div>
          </div>

          <button className="w-full py-3 bg-muted hover:bg-border border border-border rounded-2xl font-bold text-sm transition-all">
            Notify me when I'm eligible
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Video Revenue */}
        <div className="lg:col-span-2 bg-muted/30 border border-border rounded-3xl p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Top Performing Videos</h2>
            <button className="text-accent text-sm font-bold hover:underline flex items-center gap-1">
              View All <ChevronRight size={16} />
            </button>
          </div>

          <div className="space-y-4">
            {stats.recentVideos.map((video) => (
              <div key={video.id} className="flex items-center justify-between p-4 hover:bg-muted/50 rounded-2xl transition-colors group">
                <div className="flex items-center gap-4">
                  <img 
                    src={video.thumbnail} 
                    alt={video.title} 
                    className="w-24 h-14 rounded-xl object-cover border border-border"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h4 className="font-bold text-sm line-clamp-1">{video.title}</h4>
                    <p className="text-xs text-muted-foreground font-medium mt-1">{video.views} views</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-500">{video.revenue}</p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider mt-0.5">Est. Revenue</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Tips */}
        <div className="space-y-8">
          {/* Payment Settings */}
          <div className="bg-muted/30 border border-border rounded-3xl p-8 space-y-6">
            <h2 className="text-xl font-bold">Payment Method</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted rounded-2xl border border-border">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <CreditCard size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold">PayPal Business</p>
                    <p className="text-xs text-muted-foreground">alex****@gmail.com</p>
                  </div>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              </div>
              <button className="w-full py-3 bg-accent/10 hover:bg-accent/20 text-accent border border-accent/20 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2">
                <CreditCard size={18} />
                Add New Method
              </button>
            </div>
          </div>

          {/* Creator Tips */}
          <div className="bg-muted/30 border border-border rounded-3xl p-8 space-y-6">
            <h2 className="text-xl font-bold">Creator Tips</h2>
            <div className="space-y-4">
              {tips.map((tip, i) => (
                <div key={i} className="flex gap-4 p-4 hover:bg-muted/50 rounded-2xl transition-colors cursor-pointer">
                  <div className="p-2 bg-accent/10 rounded-xl h-fit">
                    <tip.icon size={20} className="text-accent" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{tip.title}</h4>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Studio Status */}
          <div className="bg-muted/30 border border-border rounded-3xl p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">AI Studio</h2>
              <Sparkles size={20} className="text-accent" />
            </div>
            <div className="space-y-4">
              {dubbingJobs.map((job) => (
                <div key={job.id} className="p-4 bg-muted/50 rounded-2xl border border-border/50 space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold truncate max-w-[150px]">{job.title}</h4>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">{job.type}</p>
                    </div>
                    {job.status === 'processing' ? (
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-accent uppercase tracking-wider">
                        <Loader2 size={12} className="animate-spin" />
                        {job.progress}%
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-green-500 uppercase tracking-wider">
                        <CheckCircle2 size={12} />
                        Ready
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {job.languages.map(lang => (
                      <span key={lang} className="px-2 py-0.5 bg-accent/10 text-accent rounded-md text-[10px] font-bold">
                        {lang}
                      </span>
                    ))}
                  </div>
                  {job.status === 'processing' && (
                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${job.progress}%` }}
                        className="h-full bg-accent"
                      />
                    </div>
                  )}
                </div>
              ))}
              <button className="w-full py-3 bg-accent text-white rounded-2xl font-bold text-sm hover:opacity-90 transition-all flex items-center justify-center gap-2">
                <Globe size={16} />
                Manage AI Assets
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
