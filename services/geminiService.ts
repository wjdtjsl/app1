import { GoogleGenAI, Type } from "@google/genai";
import { ThemeType } from "../types";

const apiKey = process.env.API_KEY || '';

// Safely initialize the client only if the key exists, though the prompt says assume it's valid.
// We will handle the actual call inside the function.
const ai = new GoogleGenAI({ apiKey });

export const generateGroupNames = async (count: number, theme: ThemeType): Promise<string[]> => {
  if (theme === ThemeType.DEFAULT) {
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠`);
  }

  try {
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

    // Fallback if AI returns fewer names for some reason
    if (Array.isArray(names) && names.length >= count) {
      return names.slice(0, count);
    }
    
    // If parsing fails or length mismatch, fall back to default logic partly
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠 (${theme})`);

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback on error
    return Array.from({ length: count }, (_, i) => `${i + 1}모둠`);
  }
};