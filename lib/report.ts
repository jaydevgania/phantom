import type { DetectionResult, DossierResult, ScammerProfile } from "@/lib/types";

function pdfEscape(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function pdfTextLine(text: string, y: number, size = 12) {
  return `BT /F1 ${size} Tf 48 ${y} Td (${pdfEscape(text)}) Tj ET`;
}

export function downloadDossierPdf(params: {
  detection: DetectionResult;
  dossier: DossierResult;
  profile: ScammerProfile | null;
  timeWasted: number;
}) {
  const { detection, dossier, profile, timeWasted } = params;
  const lines = [
    "Phantom Mesh Forensic Dossier",
    `Generated: ${new Date().toLocaleString()}`,
    "",
    `Status: Scam detected`,
    `Scam type: ${detection.scam_type}`,
    `Threat score: ${detection.score}/100`,
    `Time wasted: ${timeWasted}s`,
    "",
    `UPI handles: ${dossier.upi_handles.join(", ") || "None found"}`,
    `Phone numbers: ${dossier.phone_numbers.join(", ") || "None found"}`,
    `Claimed authority: ${dossier.authority}`,
    `Inferred region: ${dossier.region}`,
    `Registered name: ${dossier.registered_name}`,
    `Prior case count: ${dossier.prior_case_count}`,
    `Geo cluster: ${dossier.geo_cluster}`,
    `Related cases: ${dossier.related_cases}`,
    "",
    `Scammer profile: ${profile?.id ?? "Pending"}`,
    `Behavior type: ${profile?.behaviorType ?? "Pending"}`,
    `Confidence: ${profile ? `${profile.confidence}%` : "Pending"}`,
    "",
    `Key phrases: ${detection.key_phrases.join(", ")}`,
    "",
    "Transcript:",
    detection.transcript
  ];

  const content = lines
    .flatMap((line) => {
      if (line.length <= 88) return [line];
      const chunks: string[] = [];
      for (let index = 0; index < line.length; index += 88) {
        chunks.push(line.slice(index, index + 88));
      }
      return chunks;
    })
    .slice(0, 33)
    .map((line, index) => pdfTextLine(line, 770 - index * 22, index === 0 ? 18 : 11))
    .join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`
  ];

  let body = "";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });

  const header = "%PDF-1.4\n";
  const xrefStart = header.length + body.length;
  const xref = [
    `xref`,
    `0 ${objects.length + 1}`,
    `0000000000 65535 f `,
    ...offsets.slice(1).map((offset) =>
      String(header.length + offset).padStart(10, "0") + " 00000 n "
    ),
    `trailer << /Size ${objects.length + 1} /Root 1 0 R >>`,
    `startxref`,
    String(xrefStart),
    `%%EOF`
  ].join("\n");

  const blob = new Blob([header, body, xref], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `phantom-mesh-dossier-${Date.now()}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
