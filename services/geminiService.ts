
import { GoogleGenAI } from "@google/genai";

// AI-powered icebreaker generator for Western University students
export const generateIcebreaker = async (myProfile: any, matchProfile: any): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Suggest a creative, funny, and specific icebreaker for two students at Western University (UWO). 
      User 1: ${myProfile.name}, Major: ${myProfile.major}, Interests: ${myProfile.interests.join(', ')}
      User 2: ${matchProfile.name}, Major: ${matchProfile.major}, Interests: ${matchProfile.interests.join(', ')}
      Context: Western University, London Ontario. Mention things like: The Spoke, UCC, Weldon Library, Concrete Beach, Ivey, Saugeen, or the London weather.
      Keep it short, casual, and flirty.`,
    });
    return response.text?.trim() || "Hey! Nice to meet you. Weldon or Taylor today?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Hey! Want to grab a coffee at The Spoke later?";
  }
};

// AI-powered bio generator for Western students
export const generateBio = async (name: string, major: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Write a witty, short Tinder-style bio for a Western University (UWO) student named ${name} who is majoring in ${major}. Include a joke about Western life, London Ontario, or the @uwo.ca email struggle.`,
    });
    return response.text?.trim() || "Just here to find someone who won't judge my Spoke bagel addiction.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Western life is better with a plus one.";
  }
};
