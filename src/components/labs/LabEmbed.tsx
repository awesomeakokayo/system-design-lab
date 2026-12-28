"use client";

import type { DecisionConfig, LessonInteraction } from "@/content/types";
import ArchitectureBuilder from "./ArchitectureBuilder";
import RequestFlowLab from "./RequestFlowLab";
import CacheLab from "./CacheLab";
import QueueLab from "./QueueLab";
import ScaleLab from "./ScaleLab";
import DatabaseLab from "./DatabaseLab";
import FailureLab from "./FailureLab";
import CapacityLab from "./CapacityLab";
import AiCostLab from "./AiCostLab";
import TokensLab from "./TokensLab";
import RagLab from "./RagLab";
import PromptCacheLab from "./PromptCacheLab";
import ContextLab from "./ContextLab";
import DecisionLab from "./DecisionLab";
import ObservabilityLab from "./ObservabilityLab";
import ApiDesignLab from "./ApiDesignLab";

export default function LabEmbed({
  interaction,
  simulationId,
  embedded = true,
}: {
  interaction: LessonInteraction;
  simulationId: string;
  embedded?: boolean;
}) {
  const config = (interaction.config ?? {}) as Record<string, unknown>;
  const title = interaction.title;

  switch (interaction.kind) {
    case "architecture":
      return <ArchitectureBuilder preset={interaction.preset} simulationId={simulationId} embedded={embedded} />;
    case "request-flow":
      return <RequestFlowLab simulationId={simulationId} embedded={embedded} />;
    case "cache":
      return <CacheLab preset={{ ...config, scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "queue":
      return <QueueLab preset={{ ...config, scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "scale":
      return <ScaleLab preset={{ ...config, scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "database":
      return <DatabaseLab preset={{ tab: (interaction.preset as "index" | "transactions" | "replication") ?? "index", scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "failure":
      return <FailureLab preset={interaction.preset} simulationId={simulationId} embedded={embedded} />;
    case "capacity":
      return <CapacityLab preset={{ ...config, scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "ai-cost":
      return <AiCostLab preset={{ ...config, scenario: title }} simulationId={simulationId} embedded={embedded} />;
    case "tokens":
      return <TokensLab simulationId={simulationId} embedded={embedded} />;
    case "rag":
      return <RagLab simulationId={simulationId} embedded={embedded} />;
    case "prompt-cache":
      return <PromptCacheLab simulationId={simulationId} embedded={embedded} />;
    case "context":
      return <ContextLab simulationId={simulationId} embedded={embedded} />;
    case "observability":
      return <ObservabilityLab simulationId={simulationId} embedded={embedded} />;
    case "api-design":
      return <ApiDesignLab simulationId={simulationId} embedded={embedded} />;
    case "decision": {
      const decision = config as unknown as DecisionConfig;
      if (!Array.isArray(decision.options)) {
        return <div className="callout warn">This decision lab is missing its configuration.</div>;
      }
      return <DecisionLab config={decision} simulationId={simulationId} embedded={embedded} />;
    }
    default:
      return <div className="callout warn">This interactive is not available.</div>;
  }
}
