import Groq from "groq-sdk";

let groq = null;
let cachedWorkingModel = null;

const DEFAULT_MODEL_CANDIDATES = [
  "openai/gpt-oss-20b",
  "openai/gpt-oss-120b",
  "qwen/qwen3.8-27b",
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];

const getGroqClient = () => {
  if (!groq) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY environment variable is required");
    }
    groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }
  return groq;
};

const isModelNotFoundError = (err) => {
  const status = err?.status ?? err?.statusCode;
  const code = err?.error?.code || err?.code;
  const msg = String(err?.message || "");
  return status === 404 || code === "model_not_found" || msg.includes("model_not_found");
};

export const createChatCompletionWithFallback = async (
  messages,
  options = {}
) => {
  const client = getGroqClient();
  const candidates = [
    ...new Set(
      [
        options.model,
        process.env.GROQ_MODEL,
        cachedWorkingModel,
        ...DEFAULT_MODEL_CANDIDATES,
      ].filter(Boolean)
    ),
  ];

  let lastError;
  for (const model of candidates) {
    try {
      const completion = await client.chat.completions.create({
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 1,
        stream: false,
        ...options,
        model,
        messages,
      });
      cachedWorkingModel = model;
      return completion;
    } catch (err) {
      lastError = err;
      if (isModelNotFoundError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw lastError;
};

export const AIChatSession = {
  sendMessage: async (message) => {
    const chatCompletion = await createChatCompletionWithFallback([
      { role: "user", content: message },
    ]);
    return {
      response: {
        text: () => chatCompletion.choices[0]?.message?.content || "",
      },
    };
  },
  chatWithContext: async (systemPrompt, userMessage) => {
    const chatCompletion = await createChatCompletionWithFallback([
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ]);
    return chatCompletion.choices[0]?.message?.content || "";
  },
};
