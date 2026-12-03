import type { Pair } from "../types";
import { ExternalIcon } from "./Icons";

export function learnMoreLabel(url: string): string {
  const host = new URL(url).hostname.replace(/^www\./, "");
  if (host === "va.gov" || host.endsWith(".va.gov")) return "Learn more on VA.gov";
  if (host === "veteranscrisisline.net") return "Learn more at VeteransCrisisLine.net";
  if (host === "dol.gov") return "Learn more at DOL.gov";
  return `Learn more at ${host}`;
}

export function LearnMoreLink({ url, benefit }: { url: string; benefit: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold"
    >
      {learnMoreLabel(url)}
      <span className="sr-only">
        {" "}
        about {benefit} (opens in a new tab)
      </span>
      <ExternalIcon size={16} />
    </a>
  );
}

export function SourceNote({ pair }: { pair: Pair }) {
  return (
    <span className="text-sm text-base-dark">
      Source: 2026 Federal Benefits booklet, page {pair.source.page}
    </span>
  );
}
