import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ToppingType, DeliveryQuest, Quest } from "../types";

const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateQuest = async (): Promise<Quest> => {
  const ai = getAI();
  
  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      customerName: { type: Type.STRING, description: "Name of the customer (e.g. 'Big Foot', 'Alien Ambassador', 'The Pope')." },
      location: { type: Type.STRING, description: "The delivery address (e.g. 'Forest Cave', 'Mars Base 1', 'The Vatican')." },
      request: { type: Type.STRING, description: "The order dialogue. Use clues instead of direct ingredient lists sometimes (e.g. 'I hate plants, give me meat!')." },
      personality: { type: Type.STRING, description: "Brief personality description (e.g. 'Grumpy', 'Mysterious', 'Joyful')." },
      difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"], description: "Difficulty of interpreting the order." },
      hint: { type: Type.STRING, description: "A short, subtle clue to help the player figure out the required ingredients." }
    },
    required: ["customerName", "location", "request", "personality", "difficulty", "hint"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a fun, quirky, short pizza order from a fictional character. They should crave specific flavors or toppings (salty, sweet, meat, veg) or explicitly hate something.",
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "You are a dispatch operator for a pizza game. Create unique, funny, short orders with helpful hints.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    const data = JSON.parse(text);
    return {
      id: Math.random().toString(36).substring(7),
      ...data
    } as Quest;
  } catch (error) {
    console.error("Quest Generation Failed", error);
    throw error;
  }
};

export const startDelivery = async (toppings: ToppingType[], activeQuest?: Quest | null): Promise<DeliveryQuest> => {
  const ai = getAI();

  const uniqueToppings = Array.from(new Set(toppings));
  const toppingList = uniqueToppings.length > 0 ? uniqueToppings.join(", ") : "Just Cheese and Sauce (Plain)";

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      customerName: { type: Type.STRING },
      location: { type: Type.STRING },
      scenario: { type: Type.STRING },
      reaction: { type: Type.STRING },
      tip: { type: Type.NUMBER },
      rating: { type: Type.INTEGER },
      success: { type: Type.BOOLEAN, description: "True if the user fulfilled the specific order requirements, False if they failed." }
    },
    required: ["customerName", "location", "scenario", "reaction", "tip", "rating", "success"],
  };

  // Construct the prompt based on whether it's a targeted Quest or Free Play
  let prompt = "";
  let systemInstruction = "";

  if (activeQuest) {
    prompt = `I am delivering a pizza with: ${toppingList}.
    The customer is ${activeQuest.customerName} (Personality: ${activeQuest.personality}).
    Location: ${activeQuest.location}.
    Their original request was: "${activeQuest.request}".
    
    Did I fulfill their order? 
    1. If I included forbidden items or missed key cravings, I fail (success: false).
    2. If I matched the vibe, I succeed (success: true).
    Generate the delivery outcome accordingly. The location in the response should match ${activeQuest.location}.`;

    systemInstruction = `You are the Game Master of a Pizza Delivery RPG. Judge the player's pizza against the customer's specific request. Be strict but fair based on the clues provided in the request.`;
  } else {
    prompt = `I am delivering a pizza with these toppings: ${toppingList}. Generate a random customer and delivery outcome.`;
    systemInstruction = `You are the Game Master of a Pizza Delivery RPG. Invent a random quirky customer.`;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: systemInstruction,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as DeliveryQuest;
  } catch (error) {
    console.error("Delivery Generation Failed", error);
    throw error;
  }
};