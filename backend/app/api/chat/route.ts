import OpenAI from "openai";
import { parseChatRequest, ChatInputError } from "@/lib/chat";
import {
  CHAT_MAX_BODY_BYTES,
  CHAT_MAX_OUTPUT_TOKENS,
  OPENAI_MODEL,
} from "@/lib/config";
import { ChatRateLimitExceeded, consumeChatRequest } from "@/lib/chatRateLimit";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > CHAT_MAX_BODY_BYTES) {
    return fail(413, "Chat request is too large");
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch (e) {
    console.error("chat request body read failed:", e);
    return fail(400, "Could not read the chat request");
  }
  if (new TextEncoder().encode(rawBody).byteLength > CHAT_MAX_BODY_BYTES) {
    return fail(413, "Chat request is too large");
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return fail(400, "Send a valid JSON chat request");
  }

  let chat: ReturnType<typeof parseChatRequest>;
  try {
    chat = parseChatRequest(body);
  } catch (e) {
    if (e instanceof ChatInputError) return fail(400, e.message);
    console.error("chat request validation failed:", e);
    return fail(500, "Could not prepare your gardening question");
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("chat unavailable: OPENAI_API_KEY is not set");
    return fail(503, "The AI gardening assistant is not configured");
  }

  try {
    await consumeChatRequest(chat.sessionId);
  } catch (e) {
    if (e instanceof ChatRateLimitExceeded) {
      return Response.json(
        { error: "You’ve reached the chat limit. Please try again later." },
        { status: 429, headers: { "Retry-After": String(e.retryAfterSeconds) } },
      );
    }
    console.error("chat rate limit check failed:", e);
    return fail(503, "Chat is temporarily unavailable");
  }

  try {
    const openai = new OpenAI({ apiKey, timeout: 30000, maxRetries: 1 });
    const response = await openai.responses.create({
      model: OPENAI_MODEL,
      instructions: chat.system,
      input: chat.messages,
      max_output_tokens: CHAT_MAX_OUTPUT_TOKENS,
      reasoning: { effort: "none" },
      store: false,
    });
    const answer = response.output_text.trim();

    if (!answer) {
      console.error("OpenAI returned no text content");
      return fail(502, "The AI assistant could not produce an answer");
    }
    return Response.json({ answer });
  } catch (e) {
    console.error("OpenAI chat request failed:", e);
    return fail(502, "The AI gardening assistant is temporarily unavailable");
  }
}
