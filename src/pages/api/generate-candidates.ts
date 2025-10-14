import type { APIContext } from "astro";
import { z } from "zod";

import type { AnalyticsEventCommand, GenerateCandidatesCommand } from "../../types";
import { generateCandidatesRequestSchema } from "../../lib/validation/generateCandidates.schema";
import { createOpenRouterClient } from "../../lib/services/ai/openRouterClient";
import { GenerateCandidatesService } from "../../lib/services/ai/generateCandidates";
import { logEvent } from "../../lib/services/analytics/logEvent";
import type { SupabaseClient } from "../../db/supabase.client";

export const prerender = false;

const defaultTemperature = 0.5;

interface ApiError {
  code: "AUTH_REQUIRED" | "VALIDATION_ERROR" | "AI_PROVIDER_ERROR" | "INTERNAL_ERROR";
  message: string;
  details?: Record<string, unknown>;
}

interface ErrorResponse {
  error: ApiError;
}

function buildErrorResponse(status: number, error: ApiError): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

function buildSuccessResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}

export async function POST(context: APIContext): Promise<Response> {
  const { locals, request } = context;
  const supabase = locals?.supabase as SupabaseClient | undefined;
  const supabaseAdmin = locals?.supabaseAdmin as SupabaseClient | undefined;
  const logger = context.locals?.logger ?? console;

  if (!supabase) {
    return buildErrorResponse(401, {
      code: "AUTH_REQUIRED",
      message: "Authentication is required to generate candidates.",
    });
  }

  if (request.body == null) {
    return buildErrorResponse(400, {
      code: "VALIDATION_ERROR",
      message: "Request body is required.",
    });
  }

  let body: unknown;

  try {
    const rawText = await request.text();

    if (rawText.length === 0) {
      return buildErrorResponse(400, {
        code: "VALIDATION_ERROR",
        message: "Request body must not be empty.",
      });
    }

    if (rawText.length > 25_000) {
      return buildErrorResponse(400, {
        code: "VALIDATION_ERROR",
        message: "Request body exceeds the maximum allowed size of 25KB.",
      });
    }

    body = JSON.parse(rawText);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON payload.";
    return buildErrorResponse(400, {
      code: "VALIDATION_ERROR",
      message: "Invalid JSON payload.",
      details: { message },
    });
  }

  let validatedBody: GenerateCandidatesCommand;

  try {
    validatedBody = generateCandidatesRequestSchema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return buildErrorResponse(400, {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        details: error.flatten(),
      });
    }

    logger.error("Unexpected validation error", error);

    return buildErrorResponse(500, {
      code: "INTERNAL_ERROR",
      message: "Unexpected error while validating request.",
    });
  }

  if (validatedBody.temperature === undefined) {
    validatedBody.temperature = defaultTemperature;
  }

  const openRouterClient = createOpenRouterClient();
  const generateCandidatesService = new GenerateCandidatesService({ openRouterClient });

  try {
    const response = await generateCandidatesService.execute(validatedBody);

    const eventCommand: AnalyticsEventCommand = {
      event_type: "candidate_generated",
      generation_id: response.generation_id,
      counts: response.candidates.length,
      metadata: {
        source_text_length: validatedBody.source_text.length,
        language: validatedBody.language ?? "unknown",
        temperature: validatedBody.temperature,
      },
    };

    void logEvent(eventCommand, {
      supabase,
      supabaseAdmin,
      logger,
    });

    return buildSuccessResponse(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    if (typeof errorMessage === "string" && errorMessage.startsWith("AI_PROVIDER_ERROR")) {
      logger.error("AI provider failed to generate candidates", error);
      return buildErrorResponse(500, {
        code: "AI_PROVIDER_ERROR",
        message: "Failed to generate flashcard candidates.",
      });
    }

    logger.error("Unexpected error while generating candidates", error);

    return buildErrorResponse(500, {
      code: "INTERNAL_ERROR",
      message: "Unexpected error encountered while generating candidates.",
    });
  }
}
