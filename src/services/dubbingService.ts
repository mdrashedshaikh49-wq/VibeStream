import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface DubbingRequest {
  text: string;
  language: string;
  voice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  emotion?: string;
}

export const dubbingService = {
  async generatePreview(request: DubbingRequest): Promise<string> {
    try {
      const prompt = `Say in ${request.language}${request.emotion ? ` with ${request.emotion} emotion` : ''}: ${request.text}`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: request.voice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      
      if (!base64Audio) {
        throw new Error("No audio data received from Gemini");
      }

      // Convert base64 to blob URL
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'audio/pcm;rate=24000' });
      
      // Note: Browsers can't play raw PCM directly easily without AudioContext
      // But for simplicity in this preview, we'll assume we can handle it or use a helper
      return base64Audio;
    } catch (error) {
      console.error("Dubbing generation failed:", error);
      throw error;
    }
  }
};
