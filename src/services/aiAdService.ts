import { GoogleGenAI, Type } from "@google/genai";
import { db, collection, query, where, getDocs, limit, orderBy } from "../firebase";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface UserAdProfile {
  clickRate: number;
  avgWatchTime: number;
  topCategories: string[];
  propensityScore: number; // 0-1, likelihood to click
  recommendedModel: 'CPM' | 'CPC' | 'CPA';
}

export const aiAdService = {
  async analyzeUserBehavior(viewerUid: string): Promise<UserAdProfile> {
    if (!viewerUid || viewerUid === 'anonymous') {
      return this.getDefaultProfile();
    }

    try {
      // 1. Fetch recent ad history for this user
      const impressionsRef = collection(db, 'adImpressions');
      const q = query(
        impressionsRef, 
        where('viewerUid', '==', viewerUid),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      
      const snapshot = await getDocs(q);
      const history = snapshot.docs.map(doc => doc.data());

      if (history.length === 0) {
        return this.getDefaultProfile();
      }

      // 2. Prepare data for Gemini
      const stats = {
        totalImpressions: history.filter(h => h.type === 'impression').length,
        totalClicks: history.filter(h => h.type === 'click').length,
        totalConversions: history.filter(h => h.type === 'conversion').length,
        avgWatchTime: history.reduce((acc, h) => acc + (h.watchTimePercent || 0), 0) / history.length,
        recentCategories: history.map(h => h.category).filter(Boolean)
      };

      // 3. Use Gemini to predict behavior
      const prompt = `
        Analyze this user's ad interaction history and predict their behavior:
        - Total Impressions: ${stats.totalImpressions}
        - Total Clicks: ${stats.totalClicks}
        - Total Conversions: ${stats.totalConversions}
        - Average Watch Time: ${stats.avgWatchTime}%
        - Recent Video Categories: ${stats.recentCategories.join(', ')}

        Predict:
        1. Propensity Score (0-1): How likely are they to click an ad?
        2. Recommended Ad Model: Should we show them CPM (brand awareness), CPC (performance), or CPA (conversion) ads?
        3. Top 3 Categories: Which content categories are they most engaged with?
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              propensityScore: { type: Type.NUMBER },
              recommendedModel: { type: Type.STRING, enum: ['CPM', 'CPC', 'CPA'] },
              topCategories: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ['propensityScore', 'recommendedModel', 'topCategories']
          }
        }
      });

      const result = JSON.parse(response.text || '{}');

      return {
        clickRate: stats.totalImpressions > 0 ? stats.totalClicks / stats.totalImpressions : 0,
        avgWatchTime: stats.avgWatchTime,
        topCategories: result.topCategories || [],
        propensityScore: result.propensityScore || 0.5,
        recommendedModel: result.recommendedModel || 'CPM'
      };

    } catch (error) {
      console.error('AI Ad Analysis Error:', error);
      return this.getDefaultProfile();
    }
  },

  getDefaultProfile(): UserAdProfile {
    return {
      clickRate: 0,
      avgWatchTime: 0,
      topCategories: [],
      propensityScore: 0.1,
      recommendedModel: 'CPM'
    };
  }
};
