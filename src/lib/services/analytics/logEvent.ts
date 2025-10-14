import type { SupabaseClient } from "../../../db/supabase.client.ts";
import type { AnalyticsEventCommand } from "../../../types";

export interface LogEventDependencies {
  supabase: SupabaseClient;
  supabaseAdmin?: SupabaseClient;
  logger?: Pick<Console, "error" | "warn">;
}

export async function logEvent(command: AnalyticsEventCommand, dependencies: LogEventDependencies): Promise<void> {
  const { supabaseAdmin, supabase, logger } = dependencies;
  const client = supabaseAdmin ?? supabase;

  if (!client) {
    logger?.warn?.("logEvent: Missing Supabase client; skipping telemetry");
    return;
  }

  const { error } = await client.from("analytics_events").insert({
    event_type: command.event_type,
    generation_id: command.generation_id,
    counts: command.counts,
    metadata: command.metadata,
  });

  if (error) {
    logger?.error?.("logEvent: Failed to persist analytics event", error);
  }
}
