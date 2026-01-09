import { GoogleGenAI, Type } from "@google/genai";
import { ThemeType } from "../types";

// Helper to create a client instance with a specific key
const createClient = (apiKey: string) => {
  return new GoogleGenAI({ apiKey });
};

export const testConnection = async (apiKey: string): Promise<boolean> => {
  try {
    const ai = createClient(apiKey);
    // Simple fast query to check if key is valid
    await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: 'Hello',
    });
    return true;
  } catch (error) {
    console.error("Connection test failed:", error);
    return false;
  }
};

export const generateGroupNames = async (count: number, theme: ThemeType, apiKey: string | null): Promise<string[]> => {
  if (theme === ThemeType.DEFAULT) {
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠`);
  }

  if (!apiKey) {
    // If no key is provided but a theme is selected, fallback gracefully or throw.
    // Here we fallback with a suffix so the app doesn't break.
    console.warn("No API Key provided for AI generation");
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠 (${theme})`);
  }

  try {
    const ai = createClient(apiKey);
    const prompt = `
      Create ${count} unique, creative, and fun group names in Korean based on the theme: "${theme}".
      The names should be suitable for a classroom setting.
      Return strictly a JSON object with a "names" property containing the array of strings.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            names: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: `A list of ${count} group names.`
            }
          },
          required: ["names"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) {
      throw new Error("Empty response from AI");
    }

    const parsed = JSON.parse(jsonText);
    const names = parsed.names;

    // Fallback if AI returns fewer names
    if (Array.isArray(names) && names.length >= count) {
      return names.slice(0, count);
    }
    
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠 (${theme})`);

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback on error
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠`);
  }
};