import { AIChatSession } from "../../utils/aiService.js";

export default async function rewrite({ text, targetRole }) {
  const prompt = `Rewrite this resume bullet for a ${targetRole || "relevant"} role so it is concise, metric-driven, and ATS-friendly:\n\n${text}`;
  const result = await AIChatSession.sendMessage(prompt);
  return {
    type: "rewrite",
    before: text,
    after: result.response.text().trim(),
  };
}
