import React, { useState, useRef } from "react";
import { Certificate, Transaction } from "../types";
import { 
  Building2, 
  User, 
  GraduationCap, 
  Calendar, 
  Award, 
  Upload, 
  Sparkles, 
  PlusCircle, 
  Loader2, 
  AlertCircle, 
  FileText,
  Clock,
  CheckCircle2,
  Cpu,
  Trash2,
  ShieldAlert
} from "lucide-react";
import CertificateTemplate from "./CertificateTemplate";

interface AdminPanelProps {
  onCertificateIssued: () => void;
  pendingTransactions: Transaction[];
  onMineBlock: () => Promise<void>;
  isMining: boolean;
  certificates: Certificate[];
}

export default function AdminPanel({
  onCertificateIssued,
  pendingTransactions,
  onMineBlock,
  isMining,
  certificates,
}: AdminPanelProps) {
  // Manual Input State
  const [form, setForm] = useState({
    studentName: "",
    course: "",
    issueDate: new Date().toISOString().split("T")[0],
    gpa: "",
    issuer: "Massachusetts Institute of Technology",
    issuerAddress: "0x7aEb7B6bB31b34F3b9C40aBC1AbCEE8E422e5a1b",
    templateStyle: "academic" as "classic" | "modern" | "academic" | "corporate",
  });

  const [isExtracting, setIsExtracting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [extractedNotice, setExtractedNotice] = useState<boolean>(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeSuccess, setRevokeSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Institution Preset Options
  const institutionPresets = [
    { name: "Massachusetts Institute of Technology", address: "0x7aEb7B6bB31b34F3b9C40aBC1AbCEE8E422e5a1b", style: "academic" },
    { name: "Stanford University", address: "0x3fCe3991206dfb8C8B19D5e669e3FA77983636F2", style: "classic" },
    { name: "Global Blockchain Academy", address: "0x8fa1442facded9a9e4...b82d", style: "modern" },
    { name: "Hedge Mutual Corporation", address: "0x3b8ea14fdfe87391...16ca", style: "corporate" }
  ];

  const handlePresetChange = (index: number) => {
    const preset = institutionPresets[index];
    setForm(prev => ({
      ...prev,
      issuer: preset.name,
      issuerAddress: preset.address,
      templateStyle: preset.style as any
    }));
  };

  // Convert File to Base64 & Upload for Gemini Extraction
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    // Read file as base64
    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(",")[1];
      
      setIsExtracting(true);
      setErrorMessage(null);
      setExtractedNotice(false);

      try {
        const response = await fetch("/api/extract", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileBufferBase64: base64Data,
            mimeType: file.type
          })
        });

        if (!response.ok) {
          const errData = await response.json();
          // Check if key credentials missing
          if (response.status === 412) {
            throw new Error("Gemini API key is not configured in the Secrets pane. Please pre-fill fields manually or enter your API key.");
          }
          throw new Error(errData.error || "Failed to analyze document.");
        }

        const data = await response.json();
        
        // Populate manual form fields with extracted results
        setForm(prev => ({
          ...prev,
          studentName: data.studentName !== "Unknown" ? data.studentName : prev.studentName,
          course: data.course !== "Unknown" ? data.course : prev.course,
          issueDate: (data.issueDate !== "Unknown" && !isNaN(Date.parse(data.issueDate))) 
            ? new Date(data.issueDate).toISOString().split("T")[0] 
            : prev.issueDate,
          gpa: data.gpa !== "Unknown" ? data.gpa : prev.gpa,
          issuer: data.institutionName !== "Unknown" ? data.institutionName : prev.issuer,
        }));

        setExtractedNotice(true);
        setTimeout(() => setExtractedNotice(false), 8000);
      } catch (err: any) {
        setErrorMessage(err.message || "An error occurred while calling the Gemini API on the server.");
      } finally {
        setIsExtracting(false);
      }
    };
    reader.onerror = () => {
      setErrorMessage("Error reading local image file.");
    };
    reader.readAsDataURL(file);
  };

  // Trigger Local Submission into Blockchain Pending Transaction Mempool
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentName.trim() || !form.course.trim() || !form.issuer.trim()) {
      setErrorMessage("Please complete all necessary certificate fields before deploying.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/blockchain/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Network error submitting to contract.");
      }

      const resData = await response.json();
      setForm(prev => ({
        ...prev,
        studentName: "",
        course: "",
        gpa: ""
      }));

      setSuccessMessage(`Certificate anchored successfully! Dynamic Verification ID generated: ${resData.certId}. Click 'Mine Mined Block' button on the right to commit changes to the decentralized ledger.`);
      onCertificateIssued();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to issue certificate transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Indian Accent Tone Revocation handler - "Arey boss, don't play arey!"
  const handleRevokeCertificate = async (idOfCert: string) => {
    const confirmation = window.confirm(
      `Arey Boss! Are you cent percent sure you want to revoke ${idOfCert}? Once done, a permanent 'REVOKE' event transaction gets staged in the mempool! There is absolutely no dual-talk, it is a direct blockchain state strike!`
    );
    if (!confirmation) return;

    setRevokingId(idOfCert);
    setErrorMessage(null);
    setRevokeSuccess(null);
    setSuccessMessage(null);

    try {
      const response = await fetch("/api/certificate/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ certId: idOfCert })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Arey, revocation request failed in the pipeline!");
      }

      setRevokeSuccess(
        `Arey, waah! Certificate ${idOfCert} status is now successfully revoked in memory list! A brand-new Revocation state transaction is pushed to the Mempool on the right. Just click "Mine Block & Commit" to write it into stone on-chain! Zero-jhol assured!`
      );
      onCertificateIssued();
    } catch (err: any) {
      setErrorMessage(err.message || "Oh ho, system faced some tension while revoking! Check again.");
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative" id="admin-panel-viewport">
      {/* Left Column: Input Form and AI Upload */}
      <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-6 relative z-10">
        
        {/* Presets and Institutional Identity Selector */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-3 flex items-center gap-1.5">
            <Building2 className="text-blue-400" size={18} />
            Institutional Identity Credentials
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {institutionPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePresetChange(idx)}
                className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                  form.issuer === preset.name 
                    ? "border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/10 font-bold text-white shadow-lg shadow-blue-500/5" 
                    : "border-white/5 bg-white/2 text-slate-300 hover:bg-white/5 hover:border-white/10"
                }`}
              >
                <div className="truncate font-bold text-white">{preset.name}</div>
                <div className="font-mono mt-0.5 text-[10px] text-slate-400 truncate">
                  {preset.address}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* AI Intelligent Autofill Box */}
        <div className="bg-gradient-to-br from-indigo-950 to-slate-950 text-white rounded-2xl p-5 shadow-2xl border border-white/10 relative overflow-hidden backdrop-blur-xl">
          <div className="absolute right-0 top-0 opacity-5 translate-x-4 -translate-y-4 pointer-events-none">
            <Sparkles size={160} />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles size={10} /> Certified AI Agent
              </span>
            </div>
            
            <h3 className="text-sm font-extrabold mb-1.5 flex items-center gap-2 text-white">
              AI Intelligent Autofill
            </h3>
            <p className="text-xs text-slate-400 font-semibold leading-relaxed mb-4">
              Drag-and-drop or upload an existing digital certificate document. The built-in Google Gemini API model will scan, extract all record details, and fill out the issuance form fields automatically.
            </p>

            <button
              type="button"
              disabled={isExtracting}
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-800 disabled:text-blue-300 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="animate-spin" size={15} />
                  Scanning & Reading Document...
                </>
              ) : (
                <>
                  <Upload size={15} />
                  Upload Certificate Screenshot
                </>
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Core Issuance Panel Form */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-4 flex items-center gap-2">
            <PlusCircle className="text-emerald-400" size={18} />
            Smart Contract Certificate Issuance Form
          </h3>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Student Name */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Graduate / Student Name*
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User size={15} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Michael Chen"
                  value={form.studentName}
                  onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-semibold"
                />
              </div>
            </div>

            {/* Course Title */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Degree / Course of Study*
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <GraduationCap size={15} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bachelor of Science in Artificial Intelligence"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-semibold"
                />
              </div>
            </div>

            {/* Dates and GPA */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Issue Date*
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Calendar size={15} />
                  </div>
                  <input
                    type="date"
                    required
                    value={form.issueDate}
                    onChange={(e) => setForm({ ...form, issueDate: e.target.value })}
                    className="w-full pl-9 pr-2 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Cumulative GPA
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Award size={15} />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 3.92 / 4.00"
                    value={form.gpa}
                    onChange={(e) => setForm({ ...form, gpa: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* Issuer Custom Name */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Issuing Authority / University
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Building2 size={15} />
                </div>
                <input
                  type="text"
                  required
                  value={form.issuer}
                  onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all font-semibold"
                />
              </div>
            </div>

            {/* Template Stylings */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                Visual Aesthetic Layout Style
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {(["classic", "academic", "modern", "corporate"] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setForm({ ...form, templateStyle: style })}
                    className={`py-2 px-1 rounded-xl text-[11px] font-extrabold border capitalize transition-all cursor-pointer ${
                      form.templateStyle === style
                        ? "border-blue-500 bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                        : "border-white/5 bg-white/2 text-slate-300 hover:bg-white/5 hover:border-white/10"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Notifications Alert banner */}
            {extractedNotice && (
              <div className="bg-emerald-500/10 border border-emerald-500/35 text-emerald-300 p-2.5 rounded-xl text-xs flex items-center gap-1.5 animate-pulse font-semibold">
                <Sparkles className="text-emerald-400 shrink-0" size={15} />
                <span>AI extracted fields successfully populated! Verify details before deploying.</span>
              </div>
            )}

            {errorMessage && (
              <div className="bg-red-500/15 border border-red-500/30 text-red-305 text-red-300 p-3 rounded-xl text-xs flex items-start gap-1.5 font-semibold">
                <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={15} />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white p-4 rounded-xl text-xs flex flex-col gap-1.5 shadow-lg border border-emerald-555">
                <div className="flex items-center gap-1.5 font-extrabold text-white">
                  <CheckCircle2 size={15} /> Successfully Deployed
                </div>
                <p className="leading-relaxed font-semibold opacity-90">{successMessage}</p>
              </div>
            )}

            {/* Launch Transaction Trigger */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 disabled:bg-blue-800 disabled:text-blue-350 text-white font-extrabold py-3 px-4 rounded-xl text-xs transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 mt-2 cursor-pointer border border-white/5"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={15} />
                  Broadcasting & Signing Cryptographically...
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  Authorize & Issue Certificate Ledger TX
                </>
              )}
            </button>

          </form>
        </div>

      </div>

      {/* Right Column: Live Renders and Transaction Mempool */}
      <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6 relative z-10">
        
        {/* Real-time Document Render Canvas */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl">
          <h3 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
            <FileText className="text-blue-400" size={18} />
            Live Layout Rendering Canvas (Watermark Preview)
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            This high-DPI canvas generates is a true-scale visualization of the secure diploma. It dynamically renders borders, typography headers, calligraphy signatures, watermarks, and cryptographic credentials in real-time.
          </p>
          
          <CertificateTemplate 
            cert={{
              studentName: form.studentName || "YOUR APPLICANT NAME",
              course: form.course || "CHOSEN STUDY PROGRAM",
              issueDate: form.issueDate,
              gpa: form.gpa || "N/A",
              issuer: form.issuer,
              issuerAddress: form.issuerAddress,
              templateStyle: form.templateStyle,
              status: "active"
            }} 
            interactive={false}
          />
        </div>

        {/* Dynamic Mempool Queue (Pending Transactions) */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2 text-white">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Clock className="text-amber-400 animate-pulse" size={18} />
              Mempool Transaction Queue ({pendingTransactions.length})
            </h3>
            
            {pendingTransactions.length > 0 && (
              <button
                type="button"
                onClick={onMineBlock}
                disabled={isMining}
                className="bg-blue-600 hover:bg-blue-500 text-white py-1.5 px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
              >
                {isMining ? (
                  <>
                    <Loader2 className="animate-spin" size={13} />
                    Mining Proof-of-Work...
                  </>
                ) : (
                  <>
                    <Cpu size={13} />
                    Mine Block & Commit ({pendingTransactions.length})
                  </>
                )}
              </button>
            )}
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Issued certificates are initially staged in the decentralized transaction pool (mempool). To commit these credentials onto the immutable blockchain registry, click the **Mine block & Commit** button.
          </p>

          {pendingTransactions.length === 0 ? (
            <div className="border border-dashed border-white/10 rounded-2xl p-6 text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-1 bg-white/2">
              <Clock size={22} className="text-slate-500 mb-1" />
              <div className="font-bold text-white">Mempool is completely empty</div>
              <div className="font-medium text-slate-400">Fill and deploy a new certificate on the left to add a pending state transaction.</div>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1">
              {pendingTransactions.map((tx, idx) => (
                <div key={idx} className="border border-white/5 bg-slate-900/40 rounded-xl p-3 text-xs flex items-center justify-between transition-all font-sans relative overflow-hidden text-white">
                  <div className="absolute left-0 top-0 h-full w-1 bg-amber-400"></div>
                  
                  <div className="flex flex-col gap-0.5 max-w-[70%]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{tx.studentName}</span>
                      <span className="text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/20 px-1.5 rounded font-mono font-bold">PENDING</span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold truncate">{tx.course}</div>
                    <div className="font-mono text-[10px] text-slate-500 mt-1 flex items-center gap-2 flex-wrap font-semibold">
                      <span>TX: <span className="text-blue-300">{tx.id}</span></span>
                      <span>•</span>
                      <span>Gas Limit: <span className="text-emerald-400">{tx.gasUsed}</span></span>
                    </div>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1 shrink-0">
                    <div className="font-mono font-bold text-blue-300 text-[10px] bg-white/5 p-1 rounded-lg border border-white/10">
                      ID: {tx.certId}
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold">
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- DECENTRALIZED ACADEMY REGISTRY MANAGEMENT & REVOCATION CONSOLE --- */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-2 flex items-center gap-2">
            <ShieldAlert className="text-red-400" size={18} />
            Academic Registry Desk & Revocation Console
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Arey Boss, look here! Direct list of all graduates logged into our blockchain nodes. If you detect any error or bad entry, click <strong className="text-red-400">Revoke</strong>. This instantly issues a live verification cancel flag. Cent percent transparent, simple as that!
          </p>

          {revokeSuccess && (
            <div className="mb-4 bg-emerald-500/10 border border-emerald-500/35 text-emerald-300 p-3.5 rounded-xl text-xs flex items-start gap-2 font-semibold">
              <CheckCircle2 className="text-emerald-400 shrink-0 mt-0.5" size={16} />
              <span>{revokeSuccess}</span>
            </div>
          )}

          {certificates.length === 0 ? (
            <div className="border border-dashed border-white/5 rounded-2xl p-5 text-center text-slate-500 text-xs">
              Arey, zero entries found! Please issue a certificate using the form on the left first.
            </div>
          ) : (
            <div className="flex flex-col gap-3 max-h-[280px] overflow-y-auto pr-1">
              {[...certificates].reverse().map((cert) => (
                <div 
                  key={cert.id} 
                  className={`border p-3.5 rounded-xl text-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                    cert.status === "revoked"
                      ? "bg-red-500/5 border-red-500/20 opacity-80"
                      : "bg-slate-900/50 border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex flex-col gap-1 max-w-[70%]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-white text-xs">{cert.studentName}</span>
                      <span className="font-mono text-[10px] text-slate-400 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                        {cert.id}
                      </span>
                      {cert.status === "revoked" ? (
                        <span className="text-[9px] bg-red-500/15 text-red-300 border border-red-500/20 px-2 py-0.5 rounded-full font-black uppercase tracking-widest animate-pulse">
                          REVOKED ON-CHAIN
                        </span>
                      ) : (
                        <span className="text-[9px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">
                          ACTIVE / VALID
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 font-semibold">{cert.course}</div>
                    <div className="font-mono text-[10px] text-slate-500 flex items-center gap-2 flex-wrap">
                      <span>GPA: <span className="text-slate-300 font-semibold">{cert.gpa}</span></span>
                      <span>•</span>
                      <span>Height: <span className="text-blue-400 font-semibold">{cert.blockHeight === -1 ? "Mempool Pending" : `#${cert.blockHeight}`}</span></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end md:self-auto shrink-0">
                    {cert.status !== "revoked" ? (
                      <button
                        type="button"
                        disabled={revokingId === cert.id}
                        onClick={() => handleRevokeCertificate(cert.id)}
                        className="bg-red-600/15 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/25 px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {revokingId === cert.id ? (
                          <>
                            <Loader2 className="animate-spin text-red-400" size={12} />
                            Cancelling...
                          </>
                        ) : (
                          <>
                            <Trash2 size={12.5} />
                            Revoke Key
                          </>
                        )}
                      </button>
                    ) : (
                      <div className="text-[10px] text-red-400 font-bold bg-red-500/5 px-2.5 py-1.5 rounded-lg border border-red-500/10 flex items-center gap-1">
                        <ShieldAlert size={12} /> Closed State
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
