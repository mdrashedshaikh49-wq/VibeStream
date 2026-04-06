import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const translateMetadata = async (title: string, description: string, targetLanguages: string[]) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following video title and description into these languages: ${targetLanguages.join(', ')}.
    
    Title: ${title}
    Description: ${description}
    
    Return the result as a JSON object where keys are language names and values are objects with 'title' and 'description' fields.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: targetLanguages.reduce((acc: any, lang) => {
          acc[lang] = {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ['title', 'description']
          };
          return acc;
        }, {})
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse translation response", e);
    return {};
  }
};

export const generateDubbingPreview = async (text: string, language: string) => {
  // Map language names to voice names or instructions
  const voiceMap: Record<string, string> = {
    'Spanish': 'Puck',
    'French': 'Charon',
    'German': 'Kore',
    'Japanese': 'Fenrir',
    'Hindi': 'Zephyr',
    'Bengali': 'Zephyr', // Fallback
    'English': 'Kore'
  };

  const voiceName = voiceMap[language] || 'Kore';

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say in ${language}: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};

export const generateSubtitles = async (text: string, targetLanguages: string[]) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate SRT format subtitles for the following text in these languages: ${targetLanguages.join(', ')}.
    
    Text: ${text}
    
    Return the result as a JSON object where keys are language names and values are strings in SRT format.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: targetLanguages.reduce((acc: any, lang) => {
          acc[lang] = { type: Type.STRING };
          return acc;
        }, {})
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse subtitles response", e);
    return {};
  }
};

export const generateMetadataSuggestions = async (filename: string, currentTitle: string, currentDescription: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on the video filename "${filename}", current title "${currentTitle}", and current description "${currentDescription}", suggest 3 catchy, SEO-optimized video titles and 3 engaging descriptions.
    
    Return the result as a JSON object with 'titles' (array of strings) and 'descriptions' (array of strings).`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          titles: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          descriptions: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ['titles', 'descriptions']
      }
    }
  });

  try {
    return JSON.parse(response.text || '{"titles": [], "descriptions": []}');
  } catch (e) {
    console.error("Failed to parse metadata suggestions response", e);
    return { titles: [], descriptions: [] };
  }
};
