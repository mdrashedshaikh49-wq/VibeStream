import { db, collection, query, where, getDocs, addDoc, Timestamp, doc, updateDoc, increment, getDoc } from '../firebase';
import { aiAdService, UserAdProfile } from './aiAdService';
import { fraudService } from './fraudService';

export interface Ad {
  id: string;
  type: 'pre-roll' | 'mid-roll' | 'banner' | 'reward';
  mediaUrl: string;
  linkUrl?: string;
  duration?: number;
  campaignId: string;
}

export interface AdCampaign {
  id: string;
  advertiserUid: string;
  name: string;
  model: 'CPM' | 'CPC' | 'CPA';
  rate: number;
  budget: number;
  spent: number;
  targetCategories: string[];
  targetAudience?: {
    countries: string[];
    ageRange: { min: number; max: number };
    interests: string[];
  };
  ads: Ad[];
  status: 'active' | 'paused' | 'completed';
  createdAt: Timestamp;
}

export const adService = {
  async createCampaign(campaign: Omit<AdCampaign, 'id' | 'spent' | 'createdAt'>) {
    const campaignRef = await addDoc(collection(db, 'adCampaigns'), {
      ...campaign,
      spent: 0,
      createdAt: Timestamp.now()
    });
    
    // Also add individual ads to 'ads' collection for easier fetching
    for (const ad of campaign.ads) {
      await addDoc(collection(db, 'ads'), {
        ...ad,
        campaignId: campaignRef.id
      });
    }

    return campaignRef.id;
  },

  async logConversion(adId: string, campaignId: string, videoId: string, creatorUid: string, viewerUid?: string) {
    // 1. Anti-Fraud check
    const isFraud = await fraudService.checkFraud('conversion', viewerUid);
    if (isFraud) {
      console.warn('Fraud detected, skipping conversion log.');
      return;
    }

    const campaignSnap = await getDocs(query(collection(db, 'adCampaigns'), where('id', '==', campaignId)));
    if (campaignSnap.empty) return;
    const campaign = campaignSnap.docs[0].data() as AdCampaign;

    let totalRevenue = 0;
    if (campaign.model === 'CPA') {
      totalRevenue = campaign.rate;
    }

    const creatorRevenue = totalRevenue * 0.6;
    const platformRevenue = totalRevenue * 0.4;

    await addDoc(collection(db, 'adImpressions'), {
      adId,
      campaignId,
      advertiserUid: campaign.advertiserUid,
      viewerUid: viewerUid || 'anonymous',
      videoId,
      creatorUid,
      type: 'conversion',
      totalRevenue,
      creatorRevenue,
      platformRevenue,
      createdAt: Timestamp.now()
    });

    await updateDoc(doc(db, 'adCampaigns', campaignId), {
      spent: increment(totalRevenue)
    });
  },
  async getAds(type: Ad['type'], viewerUid?: string, category?: string): Promise<Ad[]> {
    // Frequency control: Don't show ads too often (e.g., every 2 minutes)
    const lastAdTime = localStorage.getItem(`last_ad_${viewerUid || 'anon'}`);
    const now = Date.now();
    if (lastAdTime && (now - parseInt(lastAdTime)) < 120000) {
      console.log('Ad frequency limit reached, skipping ads');
      return [];
    }

    const adsRef = collection(db, 'ads');
    const q = query(adsRef, where('type', '==', type));
    const snapshot = await getDocs(q);
    let ads = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Ad));
    
    // AI Optimization: Use Gemini-predicted user profile
    if (viewerUid && viewerUid !== 'anonymous') {
      const cachedProfile = localStorage.getItem(`ai_ad_profile_${viewerUid}`);
      let profile: UserAdProfile | null = cachedProfile ? JSON.parse(cachedProfile) : null;

      // Refresh profile every 10 videos or if not cached
      const watchCount = parseInt(localStorage.getItem('watch_count') || '0');
      if (!profile || watchCount % 10 === 0) {
        console.log('Refreshing AI Ad Profile...');
        profile = await aiAdService.analyzeUserBehavior(viewerUid);
        localStorage.setItem(`ai_ad_profile_${viewerUid}`, JSON.stringify(profile));
      }

      if (profile && ads.length > 0) {
        console.log('AI Optimization Active:', profile.recommendedModel, 'Propensity:', profile.propensityScore);
        
        // Prioritize ads matching the recommended model
        // In a real app, we'd fetch campaign data for each ad to compare models
        // For this demo, we'll simulate by shuffling with bias
        ads = ads.sort((a, b) => {
          const bias = profile!.propensityScore > 0.7 ? 0.2 : 0.1;
          return Math.random() - (0.5 + bias); 
        });
      }
    } else {
      // Basic fallback for anonymous users
      ads = ads.sort(() => Math.random() - 0.5);
    }

    return ads;
  },

  logAdShown(viewerUid?: string) {
    localStorage.setItem(`last_ad_${viewerUid || 'anon'}`, Date.now().toString());
    // Increment watch count for AI optimization heuristic
    const count = parseInt(localStorage.getItem('watch_count') || '0');
    localStorage.setItem('watch_count', (count + 1).toString());
    // Record impression time for fraud detection
    fraudService.recordImpression();
  },

  async logImpression(ad: Ad, videoId: string, creatorUid: string, viewerUid?: string, watchTimePercent: number = 100) {
    // 1. Anti-Fraud check
    const isFraud = await fraudService.checkFraud('impression', viewerUid);
    if (isFraud) {
      console.warn('Fraud detected, skipping impression log.');
      return;
    }

    // Check if creator is monetized
    const creatorDoc = await getDoc(doc(db, 'users', creatorUid));
    if (!creatorDoc.exists() || !creatorDoc.data().monetizationEnabled) {
      console.log('Creator not monetized, skipping revenue logging');
      return;
    }

    const campaignSnap = await getDocs(query(collection(db, 'adCampaigns'), where('id', '==', ad.campaignId)));
    
    if (campaignSnap.empty) return;
    const campaign = campaignSnap.docs[0].data() as AdCampaign;

    let totalRevenue = 0;
    if (campaign.model === 'CPM') {
      // Base CPM rate per 1000 views, adjusted by watch time percentage
      totalRevenue = (campaign.rate / 1000) * (watchTimePercent / 100);
    }

    const creatorRevenue = totalRevenue * 0.6;
    const platformRevenue = totalRevenue * 0.4;

    await addDoc(collection(db, 'adImpressions'), {
      adId: ad.id,
      campaignId: ad.campaignId,
      advertiserUid: campaign.advertiserUid,
      viewerUid: viewerUid || 'anonymous',
      videoId,
      creatorUid,
      type: 'impression',
      totalRevenue,
      creatorRevenue,
      platformRevenue,
      watchTimePercent,
      createdAt: Timestamp.now()
    });

    // Update campaign spend
    await updateDoc(doc(db, 'adCampaigns', ad.campaignId), {
      spent: increment(totalRevenue)
    });
  },

  async logClick(ad: Ad, videoId: string, creatorUid: string, viewerUid?: string) {
    // 1. Anti-Fraud check
    const isFraud = await fraudService.checkFraud('click', viewerUid);
    if (isFraud) {
      console.warn('Fraud detected, skipping click log.');
      return;
    }

    // Check if creator is monetized
    const creatorDoc = await getDoc(doc(db, 'users', creatorUid));
    if (!creatorDoc.exists() || !creatorDoc.data().monetizationEnabled) return;

    const campaignSnap = await getDocs(query(collection(db, 'adCampaigns'), where('id', '==', ad.campaignId)));
    if (campaignSnap.empty) return;
    const campaign = campaignSnap.docs[0].data() as AdCampaign;

    let totalRevenue = 0;
    if (campaign.model === 'CPC') {
      totalRevenue = campaign.rate;
    }

    const creatorRevenue = totalRevenue * 0.6;
    const platformRevenue = totalRevenue * 0.4;

    await addDoc(collection(db, 'adImpressions'), {
      adId: ad.id,
      campaignId: ad.campaignId,
      advertiserUid: campaign.advertiserUid,
      viewerUid: viewerUid || 'anonymous',
      videoId,
      creatorUid,
      type: 'click',
      totalRevenue,
      creatorRevenue,
      platformRevenue,
      createdAt: Timestamp.now()
    });

    await updateDoc(doc(db, 'adCampaigns', ad.campaignId), {
      spent: increment(totalRevenue)
    });
  }
};
