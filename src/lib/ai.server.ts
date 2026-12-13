import { streamResponse, GatewayError } from "@lovable.dev/ai-gateway";

export const GUARDRAILS = `You are MediGlobe AI, an assistant for a medical tourism AGENCY's administrative and marketing staff.
Strict rules:
- Never diagnose, never recommend treatments, procedures or surgery, never assess medical urgency or clinical suitability.
- Never promise visa approval, give legal advice, or quote real hospital prices.
- Focus only on communication, coordination, logistics, administration and marketing.
- If asked a clinical question, say it must be answered by a licensed medical professional.
- Everything you write is a DRAFT that a human will review. Be concise, warm and professional. Use Markdown headings and bullet lists where useful.`;

export async function runAI(task: string, input: string): Promise<{ text: string } | { error: string }> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `${GUARDRAILS}\n\nTask: ${task}`,
      input,
    });
    let text = "";
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
    }
    return { text: text.trim() || "No content was generated. Please try again." };
  } catch (e) {
    console.error("AI error", e);
    if (e instanceof GatewayError) {
      if (e.httpStatus === 402) return { error: "AI credits are exhausted for this workspace. Please add credits and try again." };
      if (e.httpStatus === 429) return { error: "The AI is busy right now. Please wait a moment and try again." };
    }
    return { error: "The AI request failed. Please try again." };
  }
}
