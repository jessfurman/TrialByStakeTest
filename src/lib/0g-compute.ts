/**
 * 0G Compute integration for Trial by Stake AI verification of submitted proofs.
 * Uses the OpenAI SDK–compatible API for 0G's decentralized GPU inference.
 * See https://docs.0g.ai/ai-context and 0G Compute inference docs.
 *
 * Endpoint format: <service_url>/v1/proxy with Authorization: Bearer app-sk-<YOUR_SECRET>
 * Get the secret via: 0g-compute-cli inference get-secret --provider <PROVIDER_ADDRESS>
 * List providers: 0g-compute-cli inference list-providers
 */

import OpenAI from "openai";

export interface OgComputeVerificationOptions {
  /** OpenAI-compatible base URL, e.g. https://<provider>/v1/proxy */
  baseUrl: string;
  /** API key from 0G Compute (app-sk-...) */
  apiKey: string;
  /** Model name (e.g. from list-providers) */
  model?: string;
}

export interface VerificationResult {
  verified: boolean;
  reason?: string;
  rawResponse?: string;
}

const DEFAULT_MODEL = "gpt-4o-mini";

/**
 * Create an OpenAI-compatible client configured for 0G Compute.
 * Use this client for chat completions (drop-in replacement).
 */
export function createOgComputeClient(options: OgComputeVerificationOptions): OpenAI {
  return new OpenAI({
    apiKey: options.apiKey,
    baseURL: options.baseUrl.endsWith("/v1/proxy") ? options.baseUrl : `${options.baseUrl.replace(/\/$/, "")}/v1/proxy`,
  });
}

/**
 * Verify proof content against a goal description using 0G Compute (AI).
 * Sends the proof and goal context to the model and parses a structured verification.
 */
export async function verifyProofWithAI(
  options: OgComputeVerificationOptions & { goalDescription: string; proofContent: string; proofRootHash?: string }
): Promise<VerificationResult> {
  const client = createOgComputeClient(options);
  const model = options.model ?? DEFAULT_MODEL;

  const systemPrompt = `You are a verification agent for Trial by Stake. Given a goal description and evidence (proof) of task completion, respond with a JSON object only: {"verified": true or false, "reason": "brief explanation"}. No other text.`;

  const userContent = `Goal: ${options.goalDescription}\n\nProof / evidence submitted:\n${options.proofContent}${options.proofRootHash ? `\n\nProof file root hash (0G Storage): ${options.proofRootHash}` : ""}`;

  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.1,
    });

    const content = completion.choices[0]?.message?.content?.trim() ?? "";
    const rawResponse = content;

    let verified = false;
    let reason: string | undefined;

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]) as { verified?: boolean; reason?: string };
        verified = parsed.verified === true;
        reason = parsed.reason;
      } catch {
        reason = "Could not parse model response.";
      }
    } else {
      reason = content || "No structured response.";
    }

    return { verified, reason, rawResponse };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { verified: false, reason: `Verification request failed: ${message}` };
  }
}

/**
 * Call 0G Compute chat completions with custom messages (e.g. for other AI flows).
 */
export async function chatCompletion(
  options: OgComputeVerificationOptions & {
    messages: OpenAI.Chat.ChatCompletionMessageParam[];
    model?: string;
  }
): Promise<OpenAI.Chat.ChatCompletion> {
  const client = createOgComputeClient(options);
  return client.chat.completions.create({
    model: options.model ?? DEFAULT_MODEL,
    messages: options.messages,
  });
}
