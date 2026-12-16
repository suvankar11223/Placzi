import { GROQ_API_KEY } from "../config/config";
import { apiClient, formatApiError } from "./apiClient";
import Groq from "groq-sdk";

let groqClient = null;

const getClientGroq = () => {
  if (!GROQ_API_KEY) {
    return null;
  }
  if (!groqClient) {
    groqClient = new Groq({
      apiKey: GROQ_API_KEY,
      dangerouslyAllowBrowser: true,
    });
  }
  return groqClient;
};

export const AIChatSession = {
  sendMessage: async (message) => {
    const client = getClientGroq();
    if (client) {
      const chatCompletion = await client.chat.completions.create({
        messages: [{ role: "user", content: message }],
        model: import.meta.env.VITE_GROQ_MODEL || "openai/gpt-oss-20b",
        temperature: 1,
        max_tokens: 1024,
        top_p: 1,
        stream: false,
        stop: null,
      });
      return {
        response: {
          text: () => chatCompletion.choices[0]?.message?.content || "",
        },
      };
    }

    try {
      const response = await apiClient.post("ai/generate", { prompt: message });
      const text = response?.data?.text || "";
      return {
        response: {
          text: () => text,
        },
      };
    } catch (error) {
      throw new Error(formatApiError(error));
    }
  },
};
