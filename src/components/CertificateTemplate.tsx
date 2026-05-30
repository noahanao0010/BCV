import { useRef, useEffect } from "react";
import { Certificate } from "../types";
import { ShieldCheck, Award, Calendar, BadgePercent, Landmark } from "lucide-react";

interface CertificateTemplateProps {
  cert: Certificate | Omit<Certificate, "id" | "ipfsCid" | "certHash" | "blockHeight" | "txHash" | "signature">;
  downloadTrigger?: boolean;
  onDownloadComplete?: () => void;
  interactive?: boolean;
}

export default function CertificateTemplate({
  cert,
  downloadTrigger = false,
  onDownloadComplete,
  interactive = true,
}: CertificateTemplateProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Re-generate Canvas dynamically whenever state changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set high-DPI canvas size for clear text
    const width = 800;
    const height = 560;
    canvas.width = width;
    canvas.height = height;

    // Draw background based on style
    const style = cert.templateStyle || "classic";

    // Standard Off-white Paper
    ctx.fillStyle = "#FAF9F6";
    ctx.fillRect(0, 0, width, height);

    // Subtle security grid or background lines
    ctx.strokeStyle = "rgba(0, 0, 0, 0.02)";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 20) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    // Border Colors
    let primaryBorder = "#1e3a8a"; // Blue
    let secondaryBorder = "#d97706"; // Gold
    let fontHeader = "'Cinzel', 'Playfair Display', 'Georgia', serif";
    let fontBody = "'Inter', system-ui, sans-serif";

    if (style === "academic") {
      primaryBorder = "#581c87"; // Purple/deep grape
      secondaryBorder = "#b45309"; // Antique bronze
    } else if (style === "corporate") {
      primaryBorder = "#0f172a"; // Dark slate
      secondaryBorder = "#3b82f6"; // Electric blue
      fontHeader = "'Outfit', 'Inter', sans-serif";
    } else if (style === "modern") {
      primaryBorder = "#064e3b"; // Forest green
      secondaryBorder = "#10b981"; // Emerald
      fontHeader = "'Space Grotesk', 'Inter', sans-serif";
    }

    // Outer double borders
    ctx.lineWidth = 12;
    ctx.strokeStyle = primaryBorder;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    ctx.lineWidth = 3;
    ctx.strokeStyle = secondaryBorder;
    ctx.strokeRect(26, 26, width - 52, height - 52);

    // Decorative Corners
    ctx.fillStyle = secondaryBorder;
    const corners = [
      { x: 26, y: 26 },
      { x: width - 41, y: 26 },
      { x: 26, y: height - 41 },
      { x: width - 41, y: height - 41 },
    ];
    corners.forEach((c) => {
      ctx.fillRect(c.x, c.y, 15, 15);
    });

    // Content: Institution Header
    ctx.textAlign = "center";
    ctx.fillStyle = "#1e293b";
    
    // Top Logo Symbol Placeholder
    ctx.beginPath();
    ctx.arc(width / 2, 85, 24, 0, Math.PI * 2);
    ctx.fillStyle = primaryBorder + "15"; // Transparency
    ctx.fill();
    ctx.strokeStyle = primaryBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Small Crest Icon
    ctx.fillStyle = secondaryBorder;
    ctx.font = "24px sans-serif";
    ctx.fillText("⚜", width / 2, 93);

    // Institution Name
    ctx.fillStyle = "#0f172a";
    ctx.font = style === "academic" ? `bold 24px ${fontHeader}` : `bold 22px ${fontHeader}`;
    ctx.fillText(cert.issuer ? cert.issuer.toUpperCase() : "ACADEMIC INSTITUTION", width / 2, 145);

    // Subtitle
    ctx.fillStyle = "#64748b";
    ctx.font = `italic 13px ${fontBody}`;
    ctx.fillText("ON RECOMMENDATION OF THE FACULTY AND TRUSTEES, HEREBY CONFERS UPON", width / 2, 175);

    // Graduate Name
    ctx.fillStyle = primaryBorder;
    ctx.font = `italic bold 32px ${style === "academic" ? fontHeader : fontBody}`;
    ctx.fillText(cert.studentName || "STUDENT NAME", width / 2, 230);

    // Action verb
    ctx.fillStyle = "#64748b";
    ctx.font = `normal 13px ${fontBody}`;
    ctx.fillText("WHO HAS SATISFACTORILY COMPLETED THE PRESCRIBED CURRICULUM AND QUALIFIED FOR THE DEGREE OF", width / 2, 265);

    // Course / Program
    ctx.fillStyle = "#0f172a";
    ctx.font = `bold 22px ${fontHeader}`;
    ctx.fillText(cert.course || "DEGREE OF COMPUTING", width / 2, 310);

    // GPA and Status (If set)
    if (cert.gpa && cert.gpa !== "N/A") {
      ctx.fillStyle = "#475569";
      ctx.font = `medium 13px ${fontBody}`;
      ctx.fillText(`WITH AN OUTSTANDING CUMULATIVE AVERAGE OF ${cert.gpa}`, width / 2, 345);
    }

    // Details Line: Issue Date
    ctx.fillStyle = "#64748b";
    ctx.font = `normal 12px ${fontBody}`;
    const formattedDate = cert.issueDate 
      ? new Date(cert.issueDate).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })
      : "MAY 29, 2026";
    ctx.fillText(`ISSUED SECURELY ON STATE LEDGER: ${formattedDate}`, width / 2, 380);

    // Bottom Decorative Separator
    ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width / 4, 405);
    ctx.lineTo((width / 4) * 3, 405);
    ctx.stroke();

    // Signatures and QR Code area
    // Left: Authorized Registrar Signature
    ctx.textAlign = "left";
    ctx.fillStyle = "#334155";
    ctx.font = "italic 16px 'Brush Script MT', 'Dancing Script', 'Georgia', serif";
    ctx.fillText("Veronique d'Albray", 80, 455);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, 465);
    ctx.lineTo(240, 465);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    ctx.font = `normal 11px ${fontBody}`;
    ctx.fillText("Registrar General", 160, 482);

    // Right: Authorized President Signature
    ctx.textAlign = "left";
    ctx.fillStyle = "#334155";
    ctx.font = "italic 16px 'Brush Script MT', 'Dancing Script', 'Georgia', serif";
    ctx.fillText("Arthur Pendragon", width - 240, 455);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(width - 240, 465);
    ctx.lineTo(width - 80, 465);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = "#64748b";
    ctx.font = `normal 11px ${fontBody}`;
    ctx.fillText("University Chair / President", width - 160, 482);

    // Middle Crest Seal (simulated cryptographically signed certificate stamp)
    // Renders a high-contrast circular gold stamp containing verification badge
    ctx.save();
    ctx.beginPath();
    ctx.arc(width / 2, 455, 36, 0, Math.PI * 2);
    ctx.fillStyle = "#eab308"; // bright gold
    ctx.shadowColor = "rgba(0,0,0,0.1)";
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ca8a04"; // darker gold border
    ctx.stroke();
    
    // Star spikes (seal look)
    ctx.restore();
    ctx.fillStyle = "#854d0e";
    ctx.font = "11px sans-serif";
    ctx.fillText("SECURE", width / 2, 450);
    ctx.font = "bold 13px sans-serif";
    ctx.fillText("✓", width / 2, 466);
    ctx.font = "8px sans-serif";
    ctx.fillText("BLOCKCHAIN", width / 2, 477);

    // Small Verification Badge Watermark
    ctx.fillStyle = "rgba(0, 0, 0, 0.015)";
    ctx.font = "bold 140px sans-serif";
    ctx.fillText("VERIFIED", width / 2, 330);

    // Render Unique hash overlay on lower border segment (Aesthetic trust factor)
    const certId = "id" in cert ? cert.id : "PENDING";
    const certHash = "certHash" in cert ? cert.certHash : "CRYPTOGRAPHIC_INTEGRITY_INDEX_PENDING";
    ctx.fillStyle = "rgba(30, 41, 59, 0.35)";
    ctx.font = `500 8.5px ${fontBody}`;
    ctx.textAlign = "center";
    ctx.fillText(`CERTIFICATE ID: ${certId}  |  SHA-256 LEDGER PROOF: ${certHash}`, width / 2, 532);

  }, [cert]);

  // Handle triggered downloads
  useEffect(() => {
    if (downloadTrigger) {
      const canvas = canvasRef.current;
      if (canvas) {
        // Create temporary anchor tag to download
        const url = canvas.toDataURL("image/jpeg", 0.95);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Certificate_${cert.studentName?.replace(/\s+/g, "_") || "Digital"}_Verified.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
      if (onDownloadComplete) onDownloadComplete();
    }
  }, [downloadTrigger, cert, onDownloadComplete]);

  return (
    <div className="flex flex-col items-center">
      {/* Scrollable Frame Outer Container */}
      <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        <div className="min-w-[800px] flex justify-center">
          <canvas
            ref={canvasRef}
            className="rounded-lg shadow-sm border border-slate-100"
            style={{ width: "800px", height: "560px" }}
          />
        </div>
      </div>

      {interactive && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 bg-slate-50 border border-slate-100 px-4 py-2 rounded-full">
          <span className="flex items-center gap-1.5 font-medium text-indigo-700">
            <ShieldCheck size={14} /> SHA-256 Anchor Pin:
          </span>
          <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 truncate max-w-[280px]">
            {"certHash" in cert ? cert.certHash : "CALCULATED ON ISSUE"}
          </span>
          <span className="hidden md:inline">•</span>
          <span className="flex items-center gap-1 text-slate-600">
            <Landmark size={14} /> Issuer Code:
          </span>
          <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">
             {"issuerAddress" in cert ? cert.issuerAddress.substring(0, 10) + "..." : "0x00...000"}
          </span>
        </div>
      )}
    </div>
  );
}
