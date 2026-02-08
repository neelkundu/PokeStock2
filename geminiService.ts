
import { GoogleGenAI, Type } from "@google/genai";
import { StockReport, ReleaseInfo, GroundingSource } from "../types";

// Helper to get API key from environment
const getApiKey = () => {
  return process.env.API_KEY || "";
};

const getTodayDateString = () => {
  return new Date().toLocaleDateString('en-US', { 
    month: 'long', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

export const getLatestStockInfo = async (location: string): Promise<{ reports: StockReport[], sources: GroundingSource[] }> => {
  const apiKey = getApiKey();
  const ai = new GoogleGenAI({ apiKey });
  const today = getTodayDateString();
  const prompt = `Today is ${today}. Search for the latest Pokémon TCG card restock news, sightings, and availability specifically for ${location} (Dallas-Fort Worth). 
  Include major retailers: Walmart, Target, GameStop, Best Buy.
  Include wholesale clubs: Costco, Sam's Club.
  Include grocery chains: Kroger, Tom Thumb, H-E-B, Albertsons.
  CRITICAL: Search for "Pokémon Center Vending Machines" status in DFW (e.g., at H-E-B locations or malls).
  Look for community reports from Reddit, Discord, and retailer websites from the LAST 72 HOURS relative to today (${today}). 
  Identify EXACT product names sighted.
  VERY IMPORTANT: Provide the SPECIFIC street address or intersection for each store or vending machine sighting.
  Return the findings as a list of stores/machines with their current status and specific products found.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            storeName: { type: Type.STRING },
            address: { type: Type.STRING },
            status: { type: Type.STRING },
            lastChecked: { type: Type.STRING },
            notes: { type: Type.STRING },
            products: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["storeName", "address", "status", "lastChecked", "notes", "products"]
        }
      }
    },
  });

  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => chunk.web)
    .filter(Boolean) as GroundingSource[] || [];

  try {
    const reports: StockReport[] = JSON.parse(response.text || "[]");
    return { reports, sources };
  } catch (e) {
    console.error("Failed to parse stock reports:", e);
    return { reports: [], sources };
  }
};

export const getRetailerLocations = async (lat?: number, lng?: number): Promise<{ locations: any[], sources: GroundingSource[] }> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const today = getTodayDateString();
  const prompt = `Identify Pokémon card retailers and Pokémon Center Vending Machines in the DFW area with their exact addresses as of ${today}.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
    ?.map((chunk: any) => chunk.web)
    .filter(Boolean) as GroundingSource[] || [];

  return { locations: [], sources };
};

export const getUpcomingReleases = async (): Promise<ReleaseInfo[]> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const today = getTodayDateString();
  const prompt = `Today is ${today}. Provide a roadmap of upcoming Pokémon TCG expansion sets for the remainder of 2026. Include names, release dates, and descriptions.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            setName: { type: Type.STRING },
            releaseDate: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["setName", "releaseDate", "description"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    return [];
  }
};

export const getCurrentMarketPrice = async (itemName: string): Promise<{ price: number, source: string }> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const today = getTodayDateString();
  const prompt = `What is the market price for "${itemName}" as of ${today}? Return only a number.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const text = response.text || "0";
  const match = text.match(/\d+(\.\d{1,2})?/);
  const price = match ? parseFloat(match[0]) : 0;
  const source = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.[0]?.web?.uri || "Market Data";

  return { price, source };
};

export const checkItemStockAvailability = async (itemName: string): Promise<{ status: 'In Stock' | 'Out of Stock' | 'Unknown', foundStore?: string, foundAddress?: string, foundProducts?: string[], source: string }> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });
  const today = getTodayDateString();
  const prompt = `As of ${today}, is "${itemName}" in stock at any DFW retailers or vending machines? 
  Search social media sightings and retailer inventory for Dallas-Fort Worth.
  Provide the status, the name of the store, the exact address, and a list of specific products related to "${itemName}" sighted there.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING },
          foundStore: { type: Type.STRING },
          foundAddress: { type: Type.STRING },
          foundProducts: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["status"]
      }
    },
  });

  let data = { status: 'Unknown', foundStore: '', foundAddress: '', foundProducts: [] };
  try {
    data = JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("JSON parse error in checkItemStockAvailability", e);
  }

  let finalStatus: 'In Stock' | 'Out of Stock' | 'Unknown' = 'Unknown';
  const statusLower = (data.status || "").toLowerCase();
  if (statusLower.includes("in stock")) finalStatus = 'In Stock';
  else if (statusLower.includes("out of stock")) finalStatus = 'Out of Stock';

  const source = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.[0]?.web?.uri || "Local Inventory Search";

  return { status: finalStatus, foundStore: data.foundStore, foundAddress: data.foundAddress, foundProducts: data.foundProducts, source };
};
