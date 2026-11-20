import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const getOpenAIAPIResponse = async (messages, preferredModel = null) => {
  const defaultModels = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
  ];

  const models =
    preferredModel && defaultModels.includes(preferredModel)
      ? [preferredModel, ...defaultModels.filter((m) => m !== preferredModel)]
      : defaultModels;

  const formattedContents = Array.isArray(messages)
    ? messages.slice(-12).map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }))
    : messages;

  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Querying Gemini with model: ${model}...`);

      // Official SDK method: ai.models.generateContent
      const response = await ai.models.generateContent({
        model: model,
        contents: formattedContents,
      });

      if (response && response.text) {
        console.log(`Success with ${model}`);
        return { text: response.text, modelUsed: model };
      }
    } catch (err) {
      console.warn(`Model ${model} failed (${err.message}). Trying next model...`);
      lastError = err;
    }
  }

  throw lastError || new Error("All Gemini models failed to respond.");
};

export default getOpenAIAPIResponse;