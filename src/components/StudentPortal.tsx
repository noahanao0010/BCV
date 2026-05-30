import React, { useState, useEffect, useTransition } from "react";
import { Certificate } from "../types";
import { 
  Briefcase, 
  Search, 
  Share2, 
  Download, 
  Layers, 
  Globe, 
  Award, 
  Calendar, 
  Hash, 
  Clock, 
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  FileJson,
  AlertCircle,
  Wallet,
  CreditCard,
  Plus,
  Trash2,
  ShieldAlert,
  User
} from "lucide-react";
import CertificateTemplate from "./CertificateTemplate";

interface StudentPortalProps {
  certificates: Certificate[];
}

export default function StudentPortal({ certificates }: StudentPortalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [downloadTrigger, setDownloadTrigger] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [jsonModal, setJsonModal] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // VeriChain Digital Wallet Storage States
  const [wallet, setWallet] = useState<Certificate[]>(() => {
    try {
      const saved = localStorage.getItem("verichain_wallet_certs");
      if (saved) {
        const parsedIds = JSON.parse(saved) as string[];
        return certificates.filter(c => parsedIds.includes(c.id));
      }
    } catch (e) {
      console.error("Failed to parse initial wallet keys.", e);
    }
    return [];
  });

  const [copiedWalletLinkId, setCopiedWalletLinkId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // Sync wallet certificates with prop mutations (e.g. if the status modifies to revoked!)
  useEffect(() => {
    const saved = localStorage.getItem("verichain_wallet_certs");
    if (saved) {
      try {
        const parsedIds = JSON.parse(saved) as string[];
        const fullySynced = parsedIds.map(id => {
          const latest = certificates.find(c => c.id === id);
          if (latest) return latest;
          // Fallback if not yet loaded in active list
          return wallet.find(w => w.id === id);
        }).filter(Boolean) as Certificate[];
        setWallet(fullySynced);
      } catch (err) {
        console.error("Wallet sync failed", err);
      }
    }
  }, [certificates]);

  // Load initial demo profile or parse query parameters for instant access
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const idFromUrl = params.get("verify") || params.get("id");
    
    if (idFromUrl) {
      const found = certificates.find(c => c.id.toUpperCase() === idFromUrl.toUpperCase());
      if (found) {
        setSearchQuery(found.id);
        setSelectedCert(found);
        setErrorText(null);
        return;
      }
    }

    // Default to the first certificate if nothing is selected yet, to prevent empty state and make the tab instantly functional
    if (!selectedCert && certificates.length > 0) {
      const defaultCert = certificates[0];
      setSearchQuery(defaultCert.id);
      setSelectedCert(defaultCert);
    }
  }, [certificates, selectedCert]);

  // Add a certificate passport to the local wallet
  const handleAddToWallet = (certToSave: Certificate) => {
    if (wallet.some(item => item.id === certToSave.id)) {
      alert("Arey Boss! This certificate is already logged inside your VeriChain Digital Wallet! Scroll down to see your premium passcards.");
      return;
    }
    const updated = [...wallet, certToSave];
    setWallet(updated);
    localStorage.setItem("verichain_wallet_certs", JSON.stringify(updated.map(u => u.id)));
    alert(`Arey super! Certificate ${certToSave.id} has been added to your smart card pass holder!`);
  };

  // Remove card pass from local storage wallet
  const handleUnlinkWalletCard = (idToUnlink: string) => {
    const confirmation = window.confirm("Are you sure you want to remove this verified card from your pocket wallet?");
    if (!confirmation) return;
    const updated = wallet.filter(item => item.id !== idToUnlink);
    setWallet(updated);
    localStorage.setItem("verichain_wallet_certs", JSON.stringify(updated.map(u => u.id)));
  };

  // Secondary copy tool for individual wallet entries
  const copySpecificWalletLink = (certId: string) => {
    const url = `${window.location.origin}?verify=${certId}`;
    navigator.clipboard.writeText(url);
    setCopiedWalletLinkId(certId);
    setTimeout(() => setCopiedWalletLinkId(null), 3000);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSelectedCert(null);

    const query = searchQuery.trim().toUpperCase();
    if (!query) return;

    const found = certificates.find(c => c.id.toUpperCase() === query);
    
    startTransition(() => {
      if (found) {
        setSelectedCert(found);
      } else {
        setErrorText("No matching record was found on the Blockchain. Double-check your Certificate ID formatting (e.g., CERT-2026-0001).");
      }
    });
  };

  // Copy standard absolute verification URL to clipboard
  const copyVerificationLink = () => {
    if (!selectedCert) return;
    const url = `${window.location.origin}?verify=${selectedCert.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Export metadata as JSON download
  const getMetadataJSON = () => {
    if (!selectedCert) return "";
    return JSON.stringify({
      schema_version: "1.0.0",
      description: "Blockchain Verified Cryptographic Credential Record",
      id: selectedCert.id,
      student_name: selectedCert.studentName,
      program: selectedCert.course,
      grade_gpa: selectedCert.gpa,
      issuance_date: selectedCert.issueDate,
      issuing_institution: selectedCert.issuer,
      cryptographic_fingerprint: selectedCert.certHash,
      ledger: {
        host_blockchain: "Ethereum Layer-1 (Proof of Work Simulator)",
        chain_block_height: selectedCert.blockHeight === -1 ? "Mempool Pending" : selectedCert.blockHeight,
        registrar_wallet_signature: selectedCert.signature,
        verified_smart_contract: "0xCertVerificationContractAddress",
        transaction_hash: selectedCert.txHash
      },
      p2p_ipfs: {
        pinned_cid: selectedCert.ipfsCid,
        gateway_endpoint: `ipfs://${selectedCert.ipfsCid}`
      }
    }, null, 2);
  };

  const copyMetadataJson = () => {
    navigator.clipboard.writeText(getMetadataJSON());
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 3000);
  };

  return (
    <div className="flex flex-col gap-6" id="student-portal-viewport">
      
      {/* Search Header Container */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-xl flex flex-col items-center max-w-2xl mx-auto w-full">
        <div className="bg-blue-500/10 border border-blue-500/20 p-3 rounded-full text-blue-400 mb-3">
          <Layers size={24} />
        </div>
        <h2 className="text-lg font-bold text-white text-center">My Academic Digital Locker</h2>
        <p className="text-xs text-slate-400 text-center max-w-md mt-1 mb-5 leading-relaxed font-semibold">
          Search, view, download, and share your verified graduation achievements. Enter your system-allocated Certificate ID to access your cryptographic state documents.
        </p>

        <form onSubmit={handleSearch} className="flex gap-2 w-full">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search size={16} />
            </div>
            <input
              type="text"
              required
              placeholder="Enter Certificate ID (e.g. CERT-2026-0001)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500 font-sans font-semibold transition-all"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-500 text-white font-extrabold px-6 rounded-xl text-xs transition-all shadow-lg shadow-blue-600/25 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            Retrieve
          </button>
        </form>

        {/* Quick Search Suggestions - Livesync presets from Blockchain */}
        <div className="w-full mt-4 border-t border-white/5 pt-4">
          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5 justify-between">
            <span className="flex items-center gap-1.5">
              <User size={11} className="text-blue-400" />
              Pre-Registered & Issued Graduates
            </span>
            <span className="text-[9px] text-emerald-400 bg-emerald-400/10 px-1.5 py-0.5 rounded font-mono font-bold animate-pulse">
              LIVE ON-CHAIN SYNC
            </span>
          </div>
          <div className="flex flex-wrap gap-2 max-h-[140px] overflow-y-auto pr-1">
            {certificates.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => {
                  setSearchQuery(cert.id);
                  setSelectedCert(cert);
                  setErrorText(null);
                }}
                className={`text-[11px] px-3 py-1.5 border rounded-xl text-left transition-all flex items-center gap-2 cursor-pointer ${
                  selectedCert?.id === cert.id 
                    ? "bg-blue-500/15 border-blue-500/40 text-blue-300 ring-1 ring-blue-500/15" 
                    : "bg-white/2 border-white/5 text-slate-300 hover:bg-white/5 hover:border-white/10"
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></div>
                <div className="flex flex-col select-none">
                  <span className="font-extrabold text-white text-[10.5px] leading-tight">{cert.studentName}</span>
                  <span className="font-mono text-[9px] text-slate-400 font-medium">{cert.id}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {errorText && (
          <div className="mt-4 bg-red-500/10 border border-red-500/25 text-red-300 px-4 py-3 rounded-xl text-xs flex items-center gap-2 w-full">
            <AlertCircle className="text-red-400 shrink-0" size={16} />
            <span className="font-semibold">{errorText}</span>
          </div>
        )}
      </div>

      {/* --- VERICHAIN DIGITAL WALLET POCKET PASSHOLDER --- */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl backdrop-blur-xl">
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2 text-white">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Wallet className="text-emerald-400 animate-bounce" size={18} />
            My VeriChain Digital Wallet Pocket ({wallet.length})
          </h3>
          <span className="text-[10px] bg-slate-800 text-slate-300 border border-slate-700 font-mono px-2 py-0.5 rounded-full font-bold">
            India Edition
          </span>
        </div>
        <p className="text-xs text-slate-400 mb-5 leading-relaxed font-semibold">
          Arey Boss, look at here! Storing your scholastic diplomas inside a secure decentralized pocket cardholder. No plastic cards, no heavy files. Zero-jhol access to your credentials anytime!
        </p>

        {wallet.length === 0 ? (
          <div className="border border-dashed border-white/5 rounded-2xl p-6 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-1.5 bg-white/2">
            <CreditCard size={24} className="text-slate-500 mb-1" />
            <div className="font-bold text-white">Your digital wallet pocket is completely empty!</div>
            <p className="font-medium text-slate-400 max-w-sm">
              Use the query search box above to retrieve your Certificate ID, and click <strong className="text-emerald-400">"Save to VeriChain Digital Wallet"</strong> to store it as an active passcard immediately!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {wallet.map((cert) => {
              const themeStyles = {
                classic: "from-amber-950/40 to-slate-900 border-amber-500/20",
                modern: "from-blue-950/40 to-slate-900 border-blue-500/20",
                academic: "from-indigo-950/40 to-slate-900 border-indigo-500/20",
                corporate: "from-emerald-950/40 to-slate-900 border-emerald-500/20",
              };

              const glowColor = cert.status === "revoked" ? "shadow-red-500/5 border-red-500/40 bg-gradient-to-br from-red-950/30 to-slate-950" : "shadow-black/20 bg-gradient-to-br " + themeStyles[cert.templateStyle as keyof typeof themeStyles];

              return (
                <div 
                  key={cert.id}
                  className={`border rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all hover:scale-[1.015] shadow-lg relative overflow-hidden backdrop-blur-md ${glowColor}`}
                >
                  {/* Glowing decoration for premium physical look */}
                  <div className="absolute right-0 top-0 w-24 h-24 bg-white/2 rounded-full translate-x-12 -translate-y-12 blur-xl pointer-events-none"></div>

                  <div>
                    {/* Pass Header */}
                    <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                      <div className="flex items-center gap-1.5 text-slate-400">
                        <Wallet size={12} className="text-emerald-400" />
                        <span className="font-mono text-[9px] font-extrabold uppercase tracking-wider">VeriChain Secure Pass</span>
                      </div>
                      <div className="h-2 w-3 bg-yellow-500/60 rounded-sm" title="Smart Card Sim Chip"></div>
                    </div>

                    {/* Pass Body Info */}
                    <div className="flex flex-col gap-0.5">
                      <div className="font-mono text-[9px] text-slate-500">GRADUATE DEVELOPER</div>
                      <div className="text-xs font-black text-white truncate">{cert.studentName}</div>
                      <div className="text-[10.5px] text-slate-300 font-bold truncate mt-1 leading-snug">{cert.course}</div>
                      <div className="font-mono text-[9px] text-slate-400 mt-1 flex items-center gap-1">
                        <Award size={10} className="text-blue-400" />
                        <span>{cert.issuer}</span>
                      </div>
                    </div>
                  </div>

                  {/* Badges and Footers */}
                  <div className="mt-2 border-t border-white/5 pt-2 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[9px] font-mono pr-1">
                      <span className="text-slate-500">ID: <span className="text-slate-300 font-bold">{cert.id}</span></span>
                      {cert.status === "revoked" ? (
                        <span className="bg-red-500/20 text-red-300 border border-red-500/30 px-2 py-0.5 rounded font-black uppercase tracking-wider animate-pulse flex items-center gap-0.5">
                          <ShieldAlert size={8} /> REVOKED
                        </span>
                      ) : (
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-black uppercase tracking-wider">
                          ACTIVEPASS
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedCert(cert)}
                        className="bg-white/5 hover:bg-white/10 text-white text-[10.5px] py-1.5 rounded-lg border border-white/10 font-bold text-center transition-all cursor-pointer"
                      >
                        Open Locker
                      </button>

                      <button
                        type="button"
                        onClick={() => copySpecificWalletLink(cert.id)}
                        className={`text-[10.5px] py-1.5 rounded-lg font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1 ${
                          copiedWalletLinkId === cert.id
                            ? "bg-emerald-600 text-white"
                            : "bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/20"
                        }`}
                      >
                        <Share2 size={9.5} />
                        {copiedWalletLinkId === cert.id ? "Copied!" : "Share URL"}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUnlinkWalletCard(cert.id)}
                      className="w-full bg-red-650/10 hover:bg-red-600 text-red-300 hover:text-white text-[9.5px] py-1 rounded-md border border-red-500/10 transition-all font-bold cursor-pointer"
                    >
                      Remove from Pocket Wallet
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedCert && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 animate-fadeIn">
          
          {/* Certificate Visualization Layer */}
          <div className="xl:col-span-12 xxl:col-span-8 flex flex-col gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">Official Graduation Diploma</span>
                  {selectedCert.blockHeight === -1 ? (
                    <span className="text-[10px] bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold animate-pulse">MEMPOOL PENDING</span>
                  ) : (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                      <CheckCircle size={11} /> ON-CHAIN VERIFIED
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setDownloadTrigger(true)}
                    className="bg-white/5 hover:bg-white/12 text-white py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-white/10"
                  >
                    <Download size={13} />
                    Download JPEG
                  </button>
                </div>
              </div>

              {/* Renders Canvas template dynamically */}
              <CertificateTemplate
                cert={selectedCert}
                downloadTrigger={downloadTrigger}
                onDownloadComplete={() => setDownloadTrigger(false)}
              />
            </div>
          </div>

          {/* Detailed Ledger Metadata & Trust Anchor Details */}
          <div className="xl:col-span-12 xxl:col-span-4 flex flex-col gap-6">
            
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl flex flex-col gap-5 text-white">
              <h3 className="text-sm font-extrabold text-white border-b border-white/5 pb-3 flex items-center gap-2">
                <ShieldCheck className="text-blue-400" size={18} />
                Cryptographic Trust Anchors
              </h3>

              {/* Unique Verification Coordinates */}
              <div className="flex flex-col gap-4 text-xs font-sans">
                
                <div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Hash size={11} /> Certificate Core Hash
                  </div>
                  <div className="font-mono bg-slate-950/40 border border-white/5 p-3 rounded-xl text-blue-300 whitespace-pre-line break-all leading-normal">
                    {selectedCert.certHash}
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Globe size={11} /> IPFS Peer Gateway Pin
                  </div>
                  <a 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); setJsonModal(true); }}
                    className="font-mono bg-blue-500/10 border border-blue-500/20 p-2.5 rounded-lg text-blue-300 hover:bg-blue-500/15 transition-all flex items-center justify-between group break-all font-medium"
                  >
                    <span>ipfs://{selectedCert.ipfsCid}</span>
                    <ExternalLink size={12} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Layers size={11} /> Block Height
                    </div>
                    <div className="font-bold text-white bg-white/5 border border-white/5 p-2 rounded-lg font-mono text-center text-[10px]">
                      {selectedCert.blockHeight === -1 ? (
                        <span className="text-amber-400 font-bold">Pending Mempool</span>
                      ) : (
                        `BLOCK #${selectedCert.blockHeight}`
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Clock size={11} /> Tx Timestamp
                    </div>
                    <div className="font-semibold text-slate-300 bg-white/5 border border-white/5 p-2 rounded-lg text-center text-[10px]">
                      {selectedCert.issueDate}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                    Decentralized Smart Contract TX
                  </div>
                  <div className="font-mono bg-slate-950/40 border border-white/5 p-2.5 rounded-xl text-blue-300 select-all truncate">
                    {selectedCert.txHash}
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-1">
                    Cryptographic ECDSA Signature (Signed Key)
                  </div>
                  <div className="font-mono bg-slate-955/40 border border-white/5 p-2.5 rounded-xl text-slate-300 break-all text-[9.5px]">
                    {selectedCert.signature}
                  </div>
                </div>

              </div>

              {/* Action Coordinates */}
              <div className="flex flex-col gap-2 mt-2 border-t border-white/5 pt-4">
                
                <button
                  type="button"
                  onClick={copyVerificationLink}
                  className={`w-full font-bold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    copiedLink 
                      ? "bg-emerald-600 text-white" 
                      : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20"
                  }`}
                >
                  <Share2 size={13} />
                  {copiedLink ? "Verification Link Copied!" : "Share Verification URL"}
                </button>

                <button
                  type="button"
                  onClick={() => handleAddToWallet(selectedCert)}
                  className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 hover:from-emerald-500 hover:to-cyan-600 text-white font-black py-3 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                >
                  <Wallet size={14} />
                  Save to VeriChain Digital Wallet
                </button>

                <button
                  type="button"
                  onClick={() => setJsonModal(true)}
                  className="w-full bg-white/5 hover:bg-white/10 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
                >
                  <FileJson size={13} />
                  Inspect Raw IPFS JSON Metadata Certificate
                </button>

              </div>

            </div>

          </div>

          {/* Simulated IPFS JSON Metadata Modal */}
          {jsonModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-slate-900 text-slate-100 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl flex flex-col gap-4 animate-scaleUp">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="font-semibold text-sm text-indigo-400 flex items-center gap-2">
                    <FileJson size={18} />
                    Decentralized Metadata Descriptor ID: {selectedCert.ipfsCid.substring(0, 10)}...
                  </h3>
                  <button 
                    onClick={() => setJsonModal(false)}
                    className="text-slate-400 hover:text-white transition-all text-xs border border-slate-800 bg-slate-805/50 px-2 py-1 rounded"
                  >
                    Close
                  </button>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-[10.5px] font-mono overflow-auto max-h-[380px] leading-relaxed text-slate-300">
                  <pre>{getMetadataJSON()}</pre>
                </div>

                <div className="flex items-center justify-between gap-4 mt-1 border-t border-slate-800 pt-3">
                  <span className="text-[11px] text-slate-500">
                    Calculated size: {new Blob([getMetadataJSON()]).size} bytes • MimeType: application/json
                  </span>
                  <div className="flex gap-2 text-xs">
                    <button
                      onClick={copyMetadataJson}
                      className={`font-semibold py-1.5 px-3 rounded-lg transition-all cursor-pointer ${
                        copiedJson ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"
                      }`}
                    >
                      {copiedJson ? "Copied!" : "Copy JSON"}
                    </button>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
