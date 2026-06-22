import { GoogleGenerativeAI } from '@google/generative-ai';
import { IDayPlan, IEstimatedBudget, IHotel, IPackingItem, IRiskAdvisor, IActivity } from '../types';

// Get API Key and check
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not defined.');
  }
  // Standard initialization for @google/generative-ai
  const ai = new GoogleGenerativeAI(apiKey);
  return ai;
};

interface ITripResponse {
  itinerary: IDayPlan[];
  estimatedBudget: IEstimatedBudget;
  hotels: IHotel[];
  packingList: IPackingItem[];
  riskAdvisor: IRiskAdvisor;
}

export const generateTripData = async (
  destination: string,
  durationDays: number,
  budgetTier: 'Low' | 'Medium' | 'High',
  interests: string[]
): Promise<ITripResponse> => {
  const ai = getGeminiClient();
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const prompt = `
Generate a travel itinerary and details for a trip to:
Destination: ${destination}
Duration: ${durationDays} days
Budget Tier: ${budgetTier}
Interests: ${interests.join(', ')}

Ensure the output is valid JSON matching the schema below.
IMPORTANT: All prices and costs must be numeric values (in USD). Ratings must be between 1.0 and 5.0.

JSON SCHEMA:
{
  "itinerary": [
    {
      "dayNumber": number,
      "activities": [
        {
          "title": "string",
          "description": "string",
          "estimatedCost": number,
          "timeOfDay": "Morning" | "Afternoon" | "Evening"
        }
      ]
    }
  ],
  "estimatedBudget": {
    "transport": number,
    "accommodation": number,
    "food": number,
    "activities": number,
    "total": number
  },
  "hotels": [
    {
      "name": "string",
      "rating": number,
      "pricePerNight": number,
      "category": "Budget" | "Mid-range" | "Luxury"
    }
  ],
  "packingList": [
    {
      "item": "string",
      "category": "string",
      "isPacked": false
    }
  ],
  "riskAdvisor": {
    "safetyTips": ["string"],
    "scamAwareness": ["string"],
    "weatherWarnings": ["string"],
    "healthPrecautions": ["string"],
    "localEtiquette": ["string"]
  }
}

Guidelines:
- Provide a day-by-day plan with one activity for Morning, one for Afternoon, and one for Evening.
- Suggest 3 distinct hotels: one Budget, one Mid-range, and one Luxury option matching the destination.
- In the packing list, include clothing suited to the destination's current season/weather patterns, important documents, and necessary gear/electronics. Include a field "isPacked" which is always false.
- Under riskAdvisor, provide detailed, actual local safety guidelines, common scams in ${destination}, climate/weather notices, health warnings, and local cultural etiquette tips.
`;

  try {
    const result = await model.generateContent(prompt);

    const text = result.response.text();
    if (!text) {
      throw new Error('Gemini API returned an empty response.');
    }

    const data: ITripResponse = JSON.parse(text);
    return data;
  } catch (error) {
    console.error('Error generating trip data from Gemini:', error);
    throw new Error('Failed to generate trip plan using Gemini AI. Please try again.');
  }
};

export const regenerateDayPlanData = async (
  destination: string,
  budgetTier: 'Low' | 'Medium' | 'High',
  interests: string[],
  dayNumber: number,
  currentActivities: IActivity[],
  userPrompt: string
): Promise<IActivity[]> => {
  const ai = getGeminiClient();
  const model = ai.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
    },
  });

  const prompt = `
You are an expert travel planner. We need to regenerate Day ${dayNumber} of a trip to ${destination}.
Budget Tier: ${budgetTier}
Interests: ${interests.join(', ')}

Current Day ${dayNumber} activities:
${JSON.stringify(currentActivities, null, 2)}

User request for changes: "${userPrompt}"

Generate a fresh set of activities for Day ${dayNumber} addressing the user request.
Ensure you return ONLY valid JSON matching this schema:
[
  {
    "title": "string",
    "description": "string",
    "estimatedCost": number,
    "timeOfDay": "Morning" | "Afternoon" | "Evening"
  }
]

Provide exactly 3 activities (Morning, Afternoon, Evening).
All costs must be numbers in USD.
`;

  try {
    const result = await model.generateContent(prompt);

    const text = result.response.text();
    if (!text) {
      throw new Error('Gemini API returned an empty response.');
    }

    const data: IActivity[] = JSON.parse(text);
    return data;
  } catch (error) {
    console.error('Error regenerating day plan from Gemini:', error);
    throw new Error('Failed to regenerate day plan using Gemini AI. Please try again.');
  }
};
