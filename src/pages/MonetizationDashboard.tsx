import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Eye, 
  MousePointer2, 
  Target, 
  BarChart3, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  Calendar,
  Filter,
  CheckCircle2,
  AlertCircle,
  Wallet,
  Building2,
  Smartphone,
  CreditCard,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { db, collection, query, where, onSnapshot, handleFirestoreError, OperationType, doc, updateDoc, addDoc, Timestamp } from '../firebase';

export const MonetizationDashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    creatorEarnings: 0,
    platformShare: 0,
    impressions: 0,
    clicks: 0,
    dailyRevenue: 0,
    monthlyRevenue: 0,
    cpm: 2.45,
    cpc: 0.15
  });
  const [topVideos, setTopVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawMethod, setWithdrawMethod] = useState<'bkash' | 'bank' | 'payoneer' | null>(null);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  useEffect(() => {
    if (!user) return;

    const impressionsRef = collection(db, 'adImpressions');
    const q = query(impressionsRef, where('creatorUid', '==', user.uid));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      let totalRev = 0;
      let creatorEarn = 0;
      let platformShare = 0;
      let imps = 0;
      let clicks = 0;
      let dailyRev = 0;
      let monthlyRev = 0;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

      const videoEarnings: { [key: string]: number } = {};

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const rev = data.totalRevenue || 0;
        const cEarn = data.creatorRevenue || 0;
        const pShare = data.platformRevenue || 0;
        const createdAt = data.createdAt?.toDate ? data.createdAt.toDate().getTime() : 0;

        totalRev += rev;
        creatorEarn += cEarn;
        platformShare += pShare;

        if (data.type === 'impression') imps++;
        if (data.type === 'click') clicks++;

        if (createdAt >= today) dailyRev += cEarn;
        if (createdAt >= thisMonth) monthlyRev += cEarn;

        if (data.videoId) {
          videoEarnings[data.videoId] = (videoEarnings[data.videoId] || 0) + cEarn;
        }
      });

      const sortedVideos = Object.entries(videoEarnings)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([id, earnings]) => ({ id, earnings }));

      setTopVideos(sortedVideos);
      setStats(prev => ({
        ...prev,
        totalRevenue: totalRev,
        creatorEarnings: creatorEarn,
        platformShare: platformShare,
        impressions: imps,
        clicks: clicks,
        dailyRevenue: dailyRev,
        monthlyRevenue: monthlyRev
      }));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'adImpressions');
    });

    return () => unsubscribe();
  }, [user]);

  const toggleMonetization = async () => {
    if (!user || !profile) return;
    const isEligible = profile.subscribers >= 1000 && profile.watchHours >= 4000;
    if (!isEligible && !profile.monetizationEnabled) return;

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        monetizationEnabled: !profile.monetizationEnabled
      });
    } catch (error) {
      console.error('Error toggling monetization:', error);
    }
  };

  const handleWithdraw = async () => {
    if (!user || !withdrawMethod || !withdrawAmount) return;
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0 || amount > stats.creatorEarnings) return;

    setIsWithdrawing(true);
    try {
      await addDoc(collection(db, 'withdrawals'), {
        uid: user.uid,
        amount,
        method: withdrawMethod,
        status: 'pending',
        createdAt: Timestamp.now()
      });
      setShowWithdrawModal(false);
      setWithdrawAmount('');
      setWithdrawMethod(null);
      alert('Withdrawal request submitted successfully!');
    } catch (error) {
      console.error('Error submitting withdrawal:', error);
    } finally {
      setIsWithdrawing(false);
    }
  };

  const eligibilityProgress = {
    subscribers: Math.min((profile?.subscribers || 0) / 1000 * 100, 100),
    watchHours: Math.min((profile?.watchHours || 0) / 4000 * 100, 100)
  };

  const isEligible = (profile?.subscribers || 0) >= 1000 && (profile?.watchHours || 0) >= 4000;

  const statCards = [
    { label: 'Total Earnings', value: `$${stats.creatorEarnings.toFixed(2)}`, icon: DollarSign, color: 'text-green-500', bg: 'bg-green-500/10', trend: '+12.5%' },
    { label: 'Estimated Revenue', value: `$${stats.monthlyRevenue.toFixed(2)}`, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-500/10', trend: '+8.2%' },
    { label: 'Daily Income', value: `$${stats.dailyRevenue.toFixed(2)}`, icon: BarChart3, color: 'text-purple-500', bg: 'bg-purple-500/10', trend: '+5.1%' },
    { label: 'Ad Impressions', value: stats.impressions.toLocaleString(), icon: Eye, color: 'text-orange-500', bg: 'bg-orange-500/10', trend: '+2.4%' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">Monetization</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage your earnings and eligibility</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowWithdrawModal(true)}
            className="bg-accent text-white px-6 py-2.5 rounded-xl font-bold hover:scale-105 transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
          >
            <Wallet size={18} />
            Withdraw
          </button>
        </div>
      </div>

      {/* Eligibility Section */}
      {!profile?.monetizationEnabled && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-muted/30 border border-border rounded-[2rem] p-8 space-y-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Target className="text-accent" size={24} />
                Monetization Eligibility
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Complete these requirements to start earning</p>
            </div>
            {isEligible && (
              <button 
                onClick={toggleMonetization}
                className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-green-600 transition-colors"
              >
                Apply Now
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex justify-between text-sm font-bold">
                <span className="flex items-center gap-2">
                  <Users size={16} className="text-accent" />
                  Subscribers
                </span>
                <span>{profile?.subscribers || 0} / 1000</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${eligibilityProgress.subscribers}%` }}
                  className="h-full bg-accent"
                />
              </div>
              <p className="text-xs text-muted-foreground">Minimum 1,000 subscribers required</p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm font-bold">
                <span className="flex items-center gap-2">
                  <Eye size={16} className="text-accent" />
                  Watch Hours
                </span>
                <span>{profile?.watchHours || 0} / 4000</span>
              </div>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${eligibilityProgress.watchHours}%` }}
                  className="h-full bg-accent"
                />
              </div>
              <p className="text-xs text-muted-foreground">Minimum 4,000 watch hours required</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Monetization Toggle for Approved Creators */}
      {profile?.monetizationEnabled && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-[2rem] p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center text-white">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 className="font-bold text-green-500">Monetization is Active</h3>
              <p className="text-sm text-green-500/70">You are currently earning from your content</p>
            </div>
          </div>
          <button 
            onClick={toggleMonetization}
            className="px-6 py-2 bg-background border border-border rounded-xl text-sm font-bold hover:bg-muted transition-colors"
          >
            Disable Monetization
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-muted/30 border border-border rounded-[2rem] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className={cn("p-3 rounded-2xl", stat.bg)}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                <TrendingUp size={12} />
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Models & Ad Performance */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-muted/30 border border-border rounded-[2rem] p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BarChart3 className="text-accent" size={24} />
                  Ad Performance Report
                </h2>
                <p className="text-xs text-muted-foreground mt-1 font-medium">Standard 60/40 Revenue Split (60% Creator / 40% Platform)</p>
              </div>
            </div>
            <div className="space-y-6">
              {[
                { name: 'CPM (Cost Per Mille)', desc: 'Revenue per 1,000 impressions', rate: `$${stats.cpm.toFixed(2)}`, icon: Eye, color: 'bg-blue-500' },
                { name: 'CPC (Cost Per Click)', desc: 'Revenue per ad click', rate: `$${stats.cpc.toFixed(2)}`, icon: MousePointer2, color: 'bg-purple-500' },
              ].map((model) => (
                <div key={model.name} className="flex items-center justify-between p-4 bg-background/50 border border-border rounded-2xl group hover:border-accent/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={cn("p-3 rounded-xl text-white", model.color)}>
                      <model.icon size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-sm">{model.name}</p>
                      <p className="text-xs text-muted-foreground">{model.desc}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{model.rate}</p>
                    <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Current Rate</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Earning Videos */}
          <div className="bg-muted/30 border border-border rounded-[2rem] p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp className="text-accent" size={24} />
                Top Earning Videos
              </h2>
            </div>
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-10">
                  <div className="w-8 h-8 border-4 border-accent/30 border-t-accent rounded-full animate-spin"></div>
                </div>
              ) : topVideos.length > 0 ? (
                topVideos.map((video, i) => (
                  <div key={video.id} className="flex items-center justify-between p-4 bg-background/50 border border-border rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center font-bold text-accent">
                        #{i + 1}
                      </div>
                      <div>
                        <p className="font-bold text-sm">Video ID: {video.id}</p>
                        <p className="text-xs text-muted-foreground">Performance: High</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-green-500">${video.earnings.toFixed(2)}</p>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Earnings</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-10 text-muted-foreground">
                  <p>No earnings data available yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Audience Insights */}
        <div className="space-y-6">
          <div className="bg-muted/30 border border-border rounded-[2rem] p-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Target className="text-accent" size={24} />
              Audience Insights
            </h2>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span>Top Category</span>
                  <span className="text-accent">Technology</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-accent w-[75%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-bold mb-2">
                  <span>Ad Engagement</span>
                  <span className="text-accent">4.2%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 w-[45%]"></div>
                </div>
              </div>
              <div className="pt-4 space-y-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Top Demographics</p>
                {[
                  { label: '18-24 years', value: '42%' },
                  { label: '25-34 years', value: '31%' },
                  { label: '35-44 years', value: '15%' }
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="font-bold">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-[2rem] p-8 relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-accent/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <h3 className="text-lg font-bold text-accent mb-2">Boost Your Earnings</h3>
            <p className="text-sm text-accent/80 leading-relaxed mb-4">
              Enable mid-roll ads on videos longer than 8 minutes to increase your revenue by up to 40%.
            </p>
            <button className="text-sm font-bold text-accent hover:underline flex items-center gap-1">
              Learn more <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWithdrawModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-muted border border-border rounded-[2.5rem] p-8 shadow-2xl"
            >
              <button 
                onClick={() => setShowWithdrawModal(false)}
                className="absolute top-6 right-6 p-2 hover:bg-border rounded-full transition-colors"
              >
                <X size={20} />
              </button>

              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold">Withdraw Earnings</h2>
                  <p className="text-sm text-muted-foreground mt-1">Available Balance: ${stats.creatorEarnings.toFixed(2)}</p>
                </div>

                <div className="space-y-4">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Select Method</p>
                  <div className="grid grid-cols-1 gap-3">
                    {[
                      { id: 'bkash', label: 'Bkash', icon: Smartphone, color: 'text-pink-500', bg: 'bg-pink-500/10' },
                      { id: 'bank', label: 'Bank Transfer', icon: Building2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                      { id: 'payoneer', label: 'Payoneer', icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-500/10' }
                    ].map((method) => (
                      <button
                        key={method.id}
                        onClick={() => setWithdrawMethod(method.id as any)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-2xl border transition-all",
                          withdrawMethod === method.id 
                            ? "bg-accent/10 border-accent" 
                            : "bg-background/50 border-border hover:border-accent/50"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("p-2 rounded-xl", method.bg)}>
                            <method.icon className={method.color} size={20} />
                          </div>
                          <span className="font-bold">{method.label}</span>
                        </div>
                        {withdrawMethod === method.id && <CheckCircle2 size={18} className="text-accent" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Amount (USD)</label>
                  <div className="relative">
                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                    <input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full bg-background border border-border rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-accent transition-all font-bold"
                    />
                  </div>
                </div>

                <button
                  onClick={handleWithdraw}
                  disabled={isWithdrawing || !withdrawMethod || !withdrawAmount || parseFloat(withdrawAmount) > stats.creatorEarnings}
                  className="w-full bg-accent text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isWithdrawing ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Confirm Withdrawal
                      <ChevronRight size={18} />
                    </>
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
