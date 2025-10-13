import { z } from "zod";

export const SOURCE_TEXT_MIN_LENGTH = 1000;
export const SOURCE_TEXT_MAX_LENGTH = 10_000;
export const LANGUAGE_MAX_LENGTH = 20;

const languageSchema = z.preprocess((value) => {
  if (value === null || value === undefined) {
    return undefined;
  }

  if (typeof value !== "string") {
    return value;
  }

  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return undefined;
  }

  return trimmed;
}, z.string().max(LANGUAGE_MAX_LENGTH).optional());

export const generateCandidatesRequestSchema = z
  .object({
    source_text: z
      .string({ required_error: "source_text is required" })
      .trim()
      .min(
        SOURCE_TEXT_MIN_LENGTH,
        `source_text must be at least ${SOURCE_TEXT_MIN_LENGTH} characters long after trimming`
      )
      .max(SOURCE_TEXT_MAX_LENGTH, `source_text must not exceed ${SOURCE_TEXT_MAX_LENGTH} characters after trimming`),
    language: languageSchema,
    temperature: z
      .number({ invalid_type_error: "temperature must be a number" })
      .min(0, "temperature must be greater than or equal to 0")
      .max(1, "temperature must be less than or equal to 1")
      .default(0.5),
  })
  .strict();

export type GenerateCandidatesRequestSchema = typeof generateCandidatesRequestSchema;
export type GenerateCandidatesRequestInput = z.infer<typeof generateCandidatesRequestSchema>;
