import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  TrendingUp, 
  Eye, 
  MousePointer2, 
  Target, 
  BarChart3, 
  DollarSign,
  Calendar,
  Filter,
  Upload,
  Globe,
  Users,
  ChevronRight,
  X,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { db, collection, query, where, onSnapshot, handleFirestoreError, OperationType, doc, updateDoc, deleteDoc, Timestamp } from '../firebase';
import { adService, Ad, AdCampaign } from '../services/adService';

export const AdvertiserDashboard = () => {
  const { user } = useAuth();
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([]);
  const [stats, setStats] = useState({
    totalSpent: 0,
    totalImpressions: 0,
    totalClicks: 0,
    totalConversions: 0,
    avgCtr: 0
  });
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCampaign, setNewCampaign] = useState<Partial<AdCampaign>>({
    name: '',
    model: 'CPM',
    rate: 2.0,
    budget: 100,
    targetCategories: [],
    targetAudience: {
      countries: ['Global'],
      ageRange: { min: 18, max: 65 },
      interests: []
    },
    ads: [],
    status: 'active'
  });

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'adCampaigns'), where('advertiserUid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const campaignData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AdCampaign));
      setCampaigns(campaignData);

      // Aggregate stats
      let spent = 0;
      campaignData.forEach(c => spent += c.spent || 0);

      // Fetch impressions for these campaigns
      const impressionsRef = collection(db, 'adImpressions');
      const impQuery = query(impressionsRef, where('advertiserUid', '==', user.uid));
      
      onSnapshot(impQuery, (impSnapshot) => {
        let imps = 0;
        let clicks = 0;
        let convs = 0;
        impSnapshot.docs.forEach(doc => {
          const data = doc.data();
          if (data.type === 'impression') imps++;
          if (data.type === 'click') clicks++;
          if (data.type === 'conversion') convs++;
        });

        setStats({
          totalSpent: spent,
          totalImpressions: imps,
          totalClicks: clicks,
          totalConversions: convs,
          avgCtr: imps > 0 ? (clicks / imps) * 100 : 0
        });
      });

      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'adCampaigns');
    });

    return () => unsubscribe();
  }, [user]);

  const handleCreateCampaign = async () => {
    if (!user || !newCampaign.name) return;
    
    try {
      await adService.createCampaign({
        ...newCampaign as any,
        advertiserUid: user.uid
      });
      setShowCreateModal(false);
      setNewCampaign({
        name: '',
        model: 'CPM',
        rate: 2.0,
        budget: 100,
        targetCategories: [],
        targetAudience: {
          countries: ['Global'],
          ageRange: { min: 18, max: 65 },
          interests: []
        },
        ads: [],
        status: 'active'
      });
    } catch (error) {
      console.error('Error creating campaign:', error);
    }
  };

  const toggleCampaignStatus = async (campaign: AdCampaign) => {
    const newStatus = campaign.status === 'active' ? 'paused' : 'active';
    await updateDoc(doc(db, 'adCampaigns', campaign.id), { status: newStatus });
  };

  const deleteCampaign = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this campaign?')) {
      await deleteDoc(doc(db, 'adCampaigns', id));
    }
  };

  const statCards = [
    { label: 'Total Spend', value: `$${stats.totalSpent.toFixed(2)}`, icon: DollarSign, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Impressions', value: stats.totalImpressions.toLocaleString(), icon: Eye, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { label: 'Clicks', value: stats.totalClicks.toLocaleString(), icon: MousePointer2, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Conversions', value: stats.totalConversions.toLocaleString(), icon: Target, color: 'text-green-500', bg: 'bg-green-500/10' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">Advertiser Dashboard</h1>
          <p className="text-muted-foreground font-medium mt-1">Manage your ad campaigns and track performance</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-accent text-white px-6 py-2.5 rounded-xl font-bold hover:scale-105 transition-all shadow-lg shadow-accent/20 flex items-center gap-2"
        >
          <Plus size={18} />
          Create Campaign
        </button>
      </div>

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
            <div className={cn("p-3 rounded-2xl w-fit", stat.bg)}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Insights Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-accent/5 border border-accent/20 rounded-[2rem] p-8 relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <TrendingUp size={120} className="text-accent" />
        </div>
        
        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accent rounded-lg">
              <TrendingUp className="text-white" size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Campaign Insights</h2>
              <p className="text-sm text-muted-foreground">Predictive analysis for your active campaigns</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-background/40 backdrop-blur-sm border border-accent/10 rounded-2xl p-6 space-y-2">
              <p className="text-[10px] uppercase tracking-wider font-bold text-accent">Click Propensity</p>
              <h4 className="text-2xl font-bold">High (84%)</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Users in your target demographic are 2.4x more likely to click CPC ads during evening hours.
              </p>
            </div>
            <div className="bg-background/40 backdrop-blur-sm border border-accent/10 rounded-2xl p-6 space-y-2">
              <p className="text-[10px] uppercase tracking-wider font-bold text-accent">Optimal Model</p>
              <h4 className="text-2xl font-bold">CPC Optimization</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                AI suggests switching to CPC for "Tech" category to increase ROI by an estimated 15%.
              </p>
            </div>
            <div className="bg-background/40 backdrop-blur-sm border border-accent/10 rounded-2xl p-6 space-y-2">
              <p className="text-[10px] uppercase tracking-wider font-bold text-accent">Engagement Prediction</p>
              <h4 className="text-2xl font-bold">+12% Conversion</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Predicted increase in conversion rate if using mid-roll placements for videos over 10 mins.
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Campaigns List */}
      <div className="bg-muted/30 border border-border rounded-[2rem] p-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="text-accent" size={24} />
            Active Campaigns
          </h2>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-border rounded-lg transition-colors"><Filter size={18} /></button>
            <button className="p-2 hover:bg-border rounded-lg transition-colors"><Calendar size={18} /></button>
          </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 border-4 border-accent/30 border-t-accent rounded-full animate-spin"></div>
            </div>
          ) : campaigns.length > 0 ? (
            campaigns.map((campaign) => (
              <div key={campaign.id} className="bg-background/50 border border-border rounded-2xl p-6 hover:border-accent/50 transition-all group">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-lg">{campaign.name}</h3>
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        campaign.status === 'active' ? "bg-green-500/10 text-green-500" : "bg-orange-500/10 text-orange-500"
                      )}>
                        {campaign.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground font-medium">
                      <span className="flex items-center gap-1"><DollarSign size={12} /> {campaign.model}</span>
                      <span className="flex items-center gap-1"><Target size={12} /> {campaign.targetCategories.join(', ')}</span>
                      <span className="flex items-center gap-1"><Globe size={12} /> {campaign.targetAudience?.countries.join(', ')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Budget</p>
                      <p className="font-bold">${campaign.budget}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Spent</p>
                      <p className="font-bold text-accent">${campaign.spent.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground">Progress</p>
                      <div className="w-24 h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
                        <div 
                          className="h-full bg-accent" 
                          style={{ width: `${Math.min((campaign.spent / campaign.budget) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => toggleCampaignStatus(campaign)}
                        className="p-2 hover:bg-muted rounded-xl transition-colors text-muted-foreground hover:text-foreground"
                      >
                        {campaign.status === 'active' ? <Pause size={18} /> : <Play size={18} />}
                      </button>
                      <button 
                        onClick={() => deleteCampaign(campaign.id)}
                        className="p-2 hover:bg-red-500/10 rounded-xl transition-colors text-muted-foreground hover:text-red-500"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-background/50 border border-dashed border-border rounded-2xl">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="text-muted-foreground" size={32} />
              </div>
              <h3 className="font-bold text-lg">No Campaigns Yet</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto mt-2">
                Create your first ad campaign to start reaching millions of viewers.
              </p>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="mt-6 text-accent font-bold hover:underline"
              >
                Get Started
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Create Campaign Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCreateModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-muted border border-border rounded-[2.5rem] p-8 shadow-2xl overflow-y-auto max-h-[90vh]"
            >
              <button 
                onClick={() => setShowCreateModal(false)}
                className="absolute top-6 right-6 p-2 hover:bg-border rounded-full transition-colors"
              >
                <X size={20} />
              </button>

              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold">Create New Campaign</h2>
                  <p className="text-sm text-muted-foreground mt-1">Configure your campaign settings and audience</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Campaign Name</label>
                      <input 
                        type="text"
                        value={newCampaign.name}
                        onChange={(e) => setNewCampaign({...newCampaign, name: e.target.value})}
                        placeholder="Summer Sale 2024"
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Ad Model</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['CPM', 'CPC', 'CPA'].map((m) => (
                          <button
                            key={m}
                            onClick={() => setNewCampaign({...newCampaign, model: m as any})}
                            className={cn(
                              "py-2 rounded-xl border text-sm font-bold transition-all",
                              newCampaign.model === m ? "bg-accent text-white border-accent" : "bg-background border-border hover:border-accent/50"
                            )}
                          >
                            {m}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Rate ($)</label>
                        <input 
                          type="number"
                          value={newCampaign.rate}
                          onChange={(e) => setNewCampaign({...newCampaign, rate: parseFloat(e.target.value)})}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Budget ($)</label>
                        <input 
                          type="number"
                          value={newCampaign.budget}
                          onChange={(e) => setNewCampaign({...newCampaign, budget: parseFloat(e.target.value)})}
                          className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Audience Targeting</label>
                      <div className="space-y-3 p-4 bg-background/50 border border-border rounded-2xl">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-muted-foreground"><Globe size={14} /> Countries</span>
                          <span className="font-bold">Global</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-muted-foreground"><Users size={14} /> Age Range</span>
                          <span className="font-bold">18 - 65+</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2 text-muted-foreground"><Target size={14} /> Interests</span>
                          <span className="font-bold">All Categories</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Upload Ad Creative</label>
                      <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center hover:border-accent transition-all cursor-pointer group">
                        <Upload className="mx-auto text-muted-foreground group-hover:text-accent mb-2" size={24} />
                        <p className="text-xs font-bold">Click to upload video or banner</p>
                        <p className="text-[10px] text-muted-foreground mt-1">MP4, JPG, PNG (Max 50MB)</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="text-accent shrink-0" size={20} />
                  <p className="text-xs text-accent/80 leading-relaxed">
                    By creating this campaign, you agree to our advertising terms. Your budget will be automatically charged as the campaign progresses.
                  </p>
                </div>

                <button
                  onClick={handleCreateCampaign}
                  className="w-full bg-accent text-white py-4 rounded-2xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  Launch Campaign
                  <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
