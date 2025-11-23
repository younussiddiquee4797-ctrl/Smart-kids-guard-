import { GoogleGenAI } from "@google/genai";
import { AppUsage, SafetyAlert } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment.");
    // In a real app, handle this gracefully. For now, we proceed to allow error catching downstream.
  }
  return new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });
};

/**
 * Chatbot for the child interface giving safety advice.
 */
export const getSafetyBotResponse = async (history: string[], userMessage: string): Promise<string> => {
  try {
    const ai = getClient();
    const systemInstruction = `You are "Buddy", a friendly, safe, and protective AI assistant for children aged 6-12. 
    Use simple language. Never give dangerous advice. If a child mentions being bullied, scared, or approached by strangers, 
    tell them to talk to their parents immediately. Keep answers short (under 50 words).`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        { role: 'user', parts: [{ text: `Conversation history:\n${history.join('\n')}\n\nChild says: ${userMessage}` }] }
      ],
      config: {
        systemInstruction,
      }
    });

    return response.text || "I'm having trouble thinking right now. Please tell your parent.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "I can't connect to my brain right now! ask your parent.";
  }
};

/**
 * Generates a daily activity report for the parent based on usage and alerts.
 */
export const generateDailyReport = async (usage: AppUsage[], alerts: SafetyAlert[]): Promise<string> => {
  try {
    const ai = getClient();
    
    const usageSummary = usage.map(u => `${u.name}: ${u.usedMinutes}/${u.dailyLimitMinutes} mins (${u.isBlocked ? 'Blocked' : 'Active'})`).join('\n');
    const alertSummary = alerts.map(a => `${a.type.toUpperCase()}: ${a.message}`).join('\n');

    const prompt = `
      Analyze the following child activity data for the day and generate a concise report for the parent.
      
      App Usage:
      ${usageSummary}
      
      Safety Alerts:
      ${alertSummary}
      
      Format the response in Markdown. Include:
      1. A sentiment summary (e.g., "Good day", "Needs attention").
      2. Key observations (screen time balance, specific safety risks).
      3. One parenting tip based on this data.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || "Could not generate report.";
  } catch (error) {
    console.error("Gemini Report Error:", error);
    return "AI Reporting is currently unavailable.";
  }
};

/**
 * Simulates analyzing a text message for threats.
 */
export const analyzeContentForThreat = async (text: string): Promise<{ safe: boolean; reason: string }> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze this text message sent to a child for bullying, grooming, or inappropriate content: "${text}". 
      Return JSON: { "safe": boolean, "reason": "short explanation" }`,
      config: { responseMimeType: "application/json" }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      safe: result.safe ?? true,
      reason: result.reason || "No analysis available"
    };
  } catch (error) {
    return { safe: true, reason: "Analysis failed" };
  }
};