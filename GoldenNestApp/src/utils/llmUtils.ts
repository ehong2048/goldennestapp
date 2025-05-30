const TOGETHER_API_KEY = "f615c28d5e5815a65cc19cb99a1aed08af28ea76fe2f264eb270f00f41f0658f"

const TOGETHER_API_URL = "https://api.together.xyz/v1/chat/completions";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}
export async function callLLM(
  messages: ChatMessage[],
  model = "mistralai/Mixtral-8x7B-Instruct-v0.1",
  max_tokens = 256,
  temperature = 0.7  // Default temperature added
): Promise<string | null> {
  try {
    const res = await fetch(TOGETHER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${TOGETHER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens,
        temperature, // Include temperature in the request
      }),
    });

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.error("Error calling Together API:", error);
    return null;
  }
}

export async function simpleLLMCall(
  systemPrompt: string,
  message: string,
  model = "mistralai/Mixtral-8x7B-Instruct-v0.1",
  max_tokens = 256,
  temperature = 0.7  // Allow optional temperature param
): Promise<string | null> {
  return callLLM(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: message },
    ],
    model,
    max_tokens,
    temperature // Pass it through
  );
}