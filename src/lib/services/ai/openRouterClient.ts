import { setTimeout as delay } from "node:timers/promises";

import type { GenerateCandidatesCommand, GeneratedCandidateDto } from "../../../types";

export interface OpenRouterClient {
  generateCandidates(command: GenerateCandidatesCommand): Promise<GeneratedCandidateDto[]>;
}

export interface OpenRouterClientDependencies {
  latencyMs?: number;
}

export class MockOpenRouterClient implements OpenRouterClient {
  constructor(private readonly dependencies: OpenRouterClientDependencies = {}) {}

  public async generateCandidates(command: GenerateCandidatesCommand): Promise<GeneratedCandidateDto[]> {
    const { latencyMs = 50 } = this.dependencies;

    await delay(latencyMs);

    return Array.from({ length: 15 }).map((_, index) => {
      const candidateIndex = index + 1;
      return {
        candidate_id: `mock-candidate-${candidateIndex}`,
        front_text: `Front text ${candidateIndex} for ${command.language ?? "default language"}`,
        back_text: `Back text ${candidateIndex} derived from source snippet: ${command.source_text.slice(0, 30)}...`,
      } satisfies GeneratedCandidateDto;
    });
  }
}

export function createOpenRouterClient(): OpenRouterClient {
  return new MockOpenRouterClient();
}
