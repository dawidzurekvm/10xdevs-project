import { randomUUID } from "node:crypto";

import type { GenerateCandidatesCommand, GenerateCandidatesResponseDto } from "../../../types";
import type { OpenRouterClient } from "./openRouterClient";

export interface GenerateCandidatesDependencies {
  openRouterClient: OpenRouterClient;
}

export class GenerateCandidatesService {
  constructor(private readonly dependencies: GenerateCandidatesDependencies) {}

  public async execute(command: GenerateCandidatesCommand): Promise<GenerateCandidatesResponseDto> {
    const candidates = await this.dependencies.openRouterClient.generateCandidates(command);

    if (!Array.isArray(candidates) || candidates.length !== 15) {
      throw new Error("AI_PROVIDER_ERROR: Expected exactly 15 candidates");
    }

    const sanitizedCandidates = candidates.map((candidate) => ({
      ...candidate,
      front_text: candidate.front_text.slice(0, 200),
      back_text: candidate.back_text.slice(0, 500),
    }));

    return {
      generation_id: randomUUID(),
      candidates: sanitizedCandidates,
    } satisfies GenerateCandidatesResponseDto;
  }
}
