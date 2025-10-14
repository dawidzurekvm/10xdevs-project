import type { Enums, Json, Tables, TablesInsert, TablesUpdate } from "./db/database.types";

// Flashcard derivations ----------------------------------------------------

type FlashcardRow = Tables<"flashcards">;
type FlashcardInsert = TablesInsert<"flashcards">;
type FlashcardUpdate = TablesUpdate<"flashcards">;

/**
 * Canonical flashcard projection returned by read endpoints.
 * Fields stay in sync with the underlying table to keep API responses aligned
 * with persisted records.
 */
export type FlashcardDto = Pick<
  FlashcardRow,
  "id" | "front_text" | "back_text" | "source" | "created_at" | "updated_at"
>;

/**
 * Common flashcard identifier shortcut derived directly from the entity.
 */
export type FlashcardId = FlashcardRow["id"];

/**
 * Valid sources originate from the database enum to avoid drift.
 */
export type FlashcardSource = FlashcardRow["source"];

/**
 * Query parameters accepted by `GET /api/flashcards`.
 * String and timestamp fields reuse entity property types for consistency.
 */
export interface FlashcardListQueryParams {
  limit?: number;
  cursor?: string;
  q?: string;
  source?: FlashcardSource;
  since?: FlashcardRow["created_at"];
  until?: FlashcardRow["created_at"];
}

/**
 * Response envelope for flashcard list endpoint.
 */
export interface FlashcardListResponseDto {
  items: FlashcardDto[];
  next_cursor: string | null;
  has_more: boolean;
}

/**
 * Payload for manual flashcard creation.
 * The fields are pulled from the insert shape so validation stays aligned with
 * database constraints.
 */
export interface CreateFlashcardCommand {
  front_text: FlashcardInsert["front_text"];
  back_text: FlashcardInsert["back_text"];
}

/**
 * Minimal response emitted after manual flashcard creation.
 */
export interface CreateFlashcardResponseDto {
  id: FlashcardId;
}

type MutableFlashcardFields = Pick<FlashcardUpdate, "front_text" | "back_text">;

/**
 * Patch payload limited to editable flashcard fields.
 * Represents the union of valid mutations where at least one property is
 * provided.
 */
export type UpdateFlashcardCommand =
  | {
      front_text: MutableFlashcardFields["front_text"];
      back_text?: MutableFlashcardFields["back_text"];
    }
  | {
      front_text?: MutableFlashcardFields["front_text"];
      back_text: MutableFlashcardFields["back_text"];
    };

/**
 * Confirmation payload returned by delete endpoint.
 */
export interface DeleteFlashcardResponseDto {
  id: FlashcardId;
  deleted: true;
}

// Bulk save RPC ------------------------------------------------------------

export type BulkSaveMode = "selected" | "all";

export interface BulkSaveCandidatePayload {
  front_text: FlashcardInsert["front_text"];
  back_text: FlashcardInsert["back_text"];
  accepted: boolean;
  edited: boolean;
}

/**
 * Command model passed to `/api/flashcards/bulk-save`.
 */
export interface BulkSaveCandidatesCommand {
  mode: BulkSaveMode;
  generation_id: string | null;
  candidates: BulkSaveCandidatePayload[];
}

/**
 * RPC response summarising persisted candidates.
 */
export interface BulkSaveCandidatesResponseDto {
  saved_count: number;
}

// AI candidate generation --------------------------------------------------

export interface GenerateCandidatesCommand {
  source_text: string;
  language?: string;
  temperature: number;
}

export interface GeneratedCandidateDto {
  candidate_id: string;
  front_text: FlashcardInsert["front_text"];
  back_text: FlashcardInsert["back_text"];
}

export interface GenerateCandidatesResponseDto {
  generation_id: string;
  candidates: GeneratedCandidateDto[];
}

// Analytics events ---------------------------------------------------------

type AnalyticsEventRow = Tables<"analytics_events">;
type AnalyticsEventInsert = TablesInsert<"analytics_events">;

/**
 * Enum derived from the database definition to ensure parity with server-side
 * event collection logic.
 */
export type AnalyticsEventType = Enums<"analytics_event_type">;

/**
 * Command model for `/api/analytics/events` writes.
 */
export interface AnalyticsEventCommand {
  event_type: AnalyticsEventType;
  generation_id: AnalyticsEventInsert["generation_id"];
  counts: AnalyticsEventRow["counts"];
  metadata: AnalyticsEventInsert["metadata"] extends Json ? AnalyticsEventInsert["metadata"] : Json;
}
