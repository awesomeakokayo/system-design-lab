import { ArrowRight, GitCompareArrows, Layers } from "lucide-react";
import type { DiagramSpec } from "@/content/types";

export default function ConceptDiagram({ diagram }: { diagram: DiagramSpec }) {
  return (
    <figure className="diagram" role="group" aria-label={`${diagram.title}. ${diagram.alt}`}>
      <div className="diagram-head">
        <span className="t">{diagram.kind === "pipeline" ? "Flow" : diagram.kind === "layers" ? "Stack" : "Compare"}</span>
        <span className="tiny muted strong" style={{ color: "var(--ink-2)" }}>{diagram.title}</span>
      </div>
      <div className="diagram-body">
        {diagram.kind === "pipeline" ? (
          <div className="diagram-pipeline">
            {diagram.steps.map((step, index) => (
              <div key={`${step.label}-${index}`} style={{ display: "flex", alignItems: "stretch" }}>
                <div className={`diagram-step tone-${step.tone ?? "neutral"}`}>
                  <div className="n">{String(index + 1).padStart(2, "0")}</div>
                  <div className="l">{step.label}</div>
                  {step.detail ? <div className="d">{step.detail}</div> : null}
                </div>
                {index < diagram.steps.length - 1 ? <div className="diagram-arrow" aria-hidden="true"><ArrowRight size={16} /></div> : null}
              </div>
            ))}
          </div>
        ) : null}
        {diagram.kind === "layers" ? (
          <div className="diagram-layers">
            {diagram.layers.map((layer, index) => (
              <div key={`${layer.label}-${index}`} className={`diagram-layer tone-${layer.tone ?? "neutral"}`}>
                <span className="l">{layer.label}</span>
                {layer.detail ? <span className="d">{layer.detail}</span> : null}
              </div>
            ))}
          </div>
        ) : null}
        {diagram.kind === "compare" ? (
          <div className="diagram-compare">
            <div className="diagram-col">
              <h4><GitCompareArrows size={14} style={{ display: "inline", marginRight: 5, verticalAlign: "-2px" }} aria-hidden="true" />{diagram.left.title}</h4>
              <ul>{diagram.left.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div className="diagram-col">
              <h4><Layers size={14} style={{ display: "inline", marginRight: 5, verticalAlign: "-2px" }} aria-hidden="true" />{diagram.right.title}</h4>
              <ul>{diagram.right.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
          </div>
        ) : null}
      </div>
      <figcaption className="diagram-caption">{diagram.caption}</figcaption>
    </figure>
  );
}
