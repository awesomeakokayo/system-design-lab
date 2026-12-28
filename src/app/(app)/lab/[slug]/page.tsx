import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FlaskConical } from "lucide-react";
import LabEmbed from "@/components/labs/LabEmbed";
import { LAB_BY_SLUG, LAB_CATALOG } from "@/lib/labCatalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lab = LAB_BY_SLUG[slug];
  return { title: lab ? lab.title : "Engineering Lab" };
}

export default async function LabDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lab = LAB_BY_SLUG[slug];
  if (!lab) notFound();
  const index = LAB_CATALOG.findIndex((item) => item.slug === slug);

  return (
    <div className="page">
      <div className="row row-between row-wrap" style={{ marginBottom: 18 }}>
        <Link href="/lab" className="btn btn-ghost btn-sm"><ArrowLeft size={15} aria-hidden="true" /> All labs</Link>
        <span className="pill pill-outline"><FlaskConical size={12} aria-hidden="true" /> Lab {String(index + 1).padStart(2, "0")} / {LAB_CATALOG.length}</span>
      </div>
      <div className="page-head" style={{ marginBottom: 22 }}>
        <div>
          <span className="eyebrow">{lab.tags.join(" · ")}</span>
          <h1>{lab.title}</h1>
          <p className="lead">{lab.tagline}</p>
        </div>
      </div>
      <LabEmbed
        interaction={{ kind: lab.kind, title: lab.title, description: lab.tagline, preset: lab.preset }}
        simulationId={`lab:${lab.slug}`}
        embedded
      />
    </div>
  );
}
