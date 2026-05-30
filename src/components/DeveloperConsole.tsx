import React, { useState, useEffect } from "react";
import { PeerNode, Block, Certificate } from "../types";
import { motion } from "motion/react";
import { 
  Terminal, 
  Settings, 
  Activity, 
  Sliders, 
  RefreshCw, 
  Cpu, 
  Database, 
  Network, 
  Trash2, 
  Zap, 
  AlertTriangle, 
  Plus, 
  Server, 
  ShieldAlert, 
  CheckCircle, 
  FileCode,
  Binary,
  HelpCircle
} from "lucide-react";

interface DeveloperConsoleProps {
  onStateChange: () => Promise<void>;
  blocks: Block[];
  certificates: Certificate[];
  difficulty: number;
}

export default function DeveloperConsole({ 
  onStateChange, 
  blocks, 
  certificates, 
  difficulty: parentDifficulty 
}: DeveloperConsoleProps) {
  // Developer stats and states
  const [devDifficulty, setDevDifficulty] = useState<number>(parentDifficulty);
  const [consensusRules, setConsensusRules] = useState({
    strictECDSAEnforcement: true,
    preventRevocationDoubleSpend: true,
    sequentialBlockTiming: true
  });
  
  const [peerNodes, setPeerNodes] = useState<PeerNode[]>([]);
  const [feedback, setFeedback] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  
  // Custom Peer Node Creator form state
  const [newNodeForm, setNewNodeForm] = useState({
    name: "",
    location: "",
    type: "Validator" as "Issuer" | "Validator" | "IPFS Storage",
    status: "online" as "online" | "syncing" | "offline",
    latency: 35
  });

  // SHA-256 Calculator State
  const [hasherInput, setHasherInput] = useState<string>("VeriChain Secure Token ID");
  const [hasherOutput, setHasherOutput] = useState<string>("");

  // Cryptographic Signature Simulator Sandbox
  const [sigStudent, setSigStudent] = useState<string>("Michael Chen");
  const [sigCertId, setSigCertId] = useState<string>("CERT-2026-0005");
  const [sigPrivateKey, setSigPrivateKey] = useState<string>("0x8b4e72ad8f31006e9...");
  const [sigResult, setSigResult] = useState({
    hash: "",
    signature: "",
    isValid: true
  });

  // Calculate live hash when hasherInput changes
  useEffect(() => {
    const calculateSimpleHash = async (text: string) => {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
      setHasherOutput(hashHex);
    };
    calculateSimpleHash(hasherInput);
  }, [hasherInput]);

  // Calculate live signature simulation
  useEffect(() => {
    const payload = `${sigStudent.trim()}|${sigCertId.trim()}`;
    const calculateSig = async () => {
      const encoder = new TextEncoder();
      const data = encoder.encode(payload);
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
      
      // Simulate signature derived from hash & private key
      const shortKey = sigPrivateKey.substring(2, 10) || "default";
      const sigHex = "30440220" + hashHex.substring(0, 24) + shortKey + "0220" + hashHex.substring(32, 54);
      
      setSigResult({
        hash: hashHex,
        signature: sigHex,
        isValid: sigStudent.trim().length > 0 && sigCertId.trim().length > 0
      });
    };
    calculateSig();
  }, [sigStudent, sigCertId, sigPrivateKey]);

  // Load config on mount
  const fetchDevConfig = async () => {
    try {
      const res = await fetch("/api/developer/config");
      if (res.ok) {
        const data = await res.json();
        setDevDifficulty(data.difficulty);
        setConsensusRules(data.consensusRules);
        setPeerNodes(data.peerNodes);
      }
    } catch (err) {
      console.error("Critical error connecting to developer backend APIs:", err);
    }
  };

  useEffect(() => {
    fetchDevConfig();
    setDevDifficulty(parentDifficulty);
  }, [parentDifficulty]);

  const showFeedback = (message: string, type: "success" | "error" | "info" = "info") => {
    setFeedback({ message, type });
    setTimeout(() => {
      setFeedback(null);
    }, 6000);
  };

  // 1. Change Difficulty
  const handleDifficultyChange = async (val: number) => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/developer/difficulty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newDifficulty: val })
      });
      if (res.ok) {
        const data = await res.json();
        setDevDifficulty(data.difficulty);
        await onStateChange();
        showFeedback(`Cryptographic mining difficulty shifted to ${val} successfully.`, "success");
      } else {
        const err = await res.json();
        showFeedback(err.error || "Failed to shift difficulty.", "error");
      }
    } catch (err) {
      showFeedback("Communication error with server.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  // 2. Adjust Consensus Rules dynamically
  const handleRuleToggle = async (key: keyof typeof consensusRules) => {
    const updatedRules = {
      ...consensusRules,
      [key]: !consensusRules[key]
    };
    setConsensusRules(updatedRules);
    try {
      const res = await fetch("/api/developer/consensus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rules: updatedRules })
      });
      if (res.ok) {
        showFeedback("Algorithmic consensus rule toggled and updated in memory.", "success");
      }
    } catch (err) {
      showFeedback("Failed to update consensus policies.", "error");
    }
  };

  // 3. Toggle Node Status / Change latency
  const handleNodeToggle = async (nodeId: string, currentStatus: "online" | "syncing" | "offline") => {
    const statuses: ("online" | "syncing" | "offline")[] = ["online", "syncing", "offline"];
    const currentIdx = statuses.indexOf(currentStatus);
    const nextStatus = statuses[(currentIdx + 1) % statuses.length];
    
    try {
      const res = await fetch("/api/developer/peer-nodes/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodeId,
          status: nextStatus,
          latency: Math.floor(Math.random() * 80) + 15
        })
      });
      if (res.ok) {
        showFeedback(`Peer node status updated to '${nextStatus}'`, "info");
        await fetchDevConfig();
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Error shifting node state.", "error");
    }
  };

  // 4. Add custom node
  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeForm.name || !newNodeForm.location) {
      showFeedback("Please furnish node identity name and location.", "error");
      return;
    }
    try {
      const res = await fetch("/api/developer/peer-nodes/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNodeForm)
      });
      if (res.ok) {
        showFeedback(`Successfully deployed peer network node: ${newNodeForm.name}`, "success");
        setNewNodeForm({
          name: "",
          location: "",
          type: "Validator",
          status: "online",
          latency: 35
        });
        await fetchDevConfig();
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Failed to map new node identity.", "error");
    }
  };

  // 5. Remove node
  const handleRemoveNode = async (nodeId: string) => {
    try {
      const res = await fetch("/api/developer/peer-nodes/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nodeId })
      });
      if (res.ok) {
        showFeedback("Peer hardware component safely unmounted and disconnected.", "info");
        await fetchDevConfig();
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Failed to detach peer node.", "error");
    }
  };

  // 6. Stress Seed Certificates
  const handleSeedStress = async () => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/developer/mempool/seed", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        showFeedback(data.message, "success");
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Failed to seed transaction pool.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  // 7. Flush Mempool Queue
  const handleMempoolClear = async () => {
    setIsUpdating(true);
    try {
      const res = await fetch("/api/developer/mempool/clear", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        showFeedback(data.message, "info");
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Mempool clean up failure.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  // 8. Blockchain Ledger Reset
  const handleFullReset = async () => {
    const confirmation = window.confirm(
      "CRITICAL MAINTENANCE ACTION: Are you sure you want to completely re-genesis the decentralized ledger database? All issued block heights, mocked signatures, and records will be deleted!"
    );
    if (!confirmation) return;

    setIsUpdating(true);
    try {
      const res = await fetch("/api/developer/reset-ledger", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        showFeedback(data.message, "success");
        await fetchDevConfig();
        await onStateChange();
      }
    } catch (err) {
      showFeedback("Ledger system reset crashed.", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative" id="developer-terminal-dashboard">
      
      {/* Absolute top dashboard notification toast */}
      {feedback && (
        <div className="lg:col-span-12 relative z-50">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : feedback.type === "error"
                  ? "bg-red-500/10 border-red-500/30 text-red-300"
                  : "bg-blue-500/10 border-blue-500/30 text-blue-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <Activity size={14} className="animate-pulse" />
              <span>{feedback.message}</span>
            </div>
            <span className="text-[9px] uppercase tracking-wider bg-white/5 opacity-50 px-1.5 py-0.5 rounded">SYSTEM_BUS</span>
          </motion.div>
        </div>
      )}

      {/* LEFT COLUMN: System Tuning, Parameters, and Mass Stress Generators */}
      <div className="lg:col-span-12 xl:col-span-4 flex flex-col gap-6">
        
        {/* Core Algorithm Parameters */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-3.5 flex items-center gap-2">
            <Sliders size={16} className="text-blue-400" />
            Consensus SHA-256 Engine Settings
          </h3>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Fine-tune the mining computational difficulty of our Proof of Work solver logic. Larger difficulties require exponential hash iterations.
          </p>

          {/* Difficulty Adjuster slider and quick-select presets */}
          <div className="mb-6 bg-slate-900/60 p-4 rounded-xl border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10.5px] font-bold text-slate-300 uppercase tracking-wider">Proof-of-Work Zero Prefix</span>
              <span className="text-sm font-black text-blue-300 bg-blue-500/10 px-2 py-0.5 border border-blue-500/20 rounded font-mono">
                {devDifficulty} Zeros
              </span>
            </div>
            
            <input 
              type="range" 
              min="0" 
              max="5"
              step="1"
              value={devDifficulty} 
              onChange={(e) => handleDifficultyChange(Number(e.target.value))}
              disabled={isUpdating}
              className="w-full accent-blue-500 bg-slate-950 rounded-lg cursor-pointer h-1.5 mb-2 disabled:opacity-40"
            />
            
            <div className="flex justify-between text-[9px] text-slate-500 font-bold px-1 font-mono">
              <span>0 (Instant)</span>
              <span>1</span>
              <span>2</span>
              <span>3 (Normal)</span>
              <span>4 (Heavy)</span>
              <span>5 (Extreme)</span>
            </div>
          </div>

          {/* Consensus checkboxes rules */}
          <div className="space-y-3">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">On-Chain Validation Policies</span>
            
            <label className="flex items-start gap-2.5 p-2 rounded-lg bg-white/2 hover:bg-white/5 border border-white/5 transition-all text-xs cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={consensusRules.strictECDSAEnforcement}
                onChange={() => handleRuleToggle("strictECDSAEnforcement")}
                className="mt-0.5 rounded border-white/10 text-blue-600 focus:ring-0 cursor-pointer text-xs"
              />
              <div>
                <div className="font-bold text-slate-205 text-slate-200">Enforce ECDSA Signatures</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">Verify validity of keys before committing block hashes.</div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2 rounded-lg bg-white/2 hover:bg-white/5 border border-white/5 transition-all text-xs cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={consensusRules.preventRevocationDoubleSpend}
                onChange={() => handleRuleToggle("preventRevocationDoubleSpend")}
                className="mt-0.5 rounded border-white/10 text-blue-600 focus:ring-0 cursor-pointer"
              />
              <div>
                <div className="font-bold text-slate-200">Block Revocation Double-Slashes</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">Block further transactions for credentials logged as Revoked.</div>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-2 rounded-lg bg-white/2 hover:bg-white/5 border border-white/5 transition-all text-xs cursor-pointer select-none">
              <input 
                type="checkbox" 
                checked={consensusRules.sequentialBlockTiming}
                onChange={() => handleRuleToggle("sequentialBlockTiming")}
                className="mt-0.5 rounded border-white/10 text-blue-600 focus:ring-0 cursor-pointer"
              />
              <div>
                <div className="font-bold text-slate-200">Strict Chronological Chaining</div>
                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">Verify that block timestamps strictly match previous ledger increments.</div>
              </div>
            </label>
          </div>
        </div>

        {/* Database & Pipeline Automation Panel */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
            <Database size={16} className="text-blue-400" />
            Infrastructure Maintenance Tools
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Execute manual diagnostic routines, stress pipeline rate capacities, or fully reset simulated clusters.
          </p>

          <div className="flex flex-col gap-2.5">
            {/* Stress seed button */}
            <button
              onClick={handleSeedStress}
              disabled={isUpdating}
              className="w-full bg-indigo-650 hover:bg-indigo-600 active:bg-indigo-700 text-white font-extrabold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-white/5 group shadow-lg shadow-indigo-600/10"
            >
              <Zap size={14} className="text-amber-400 group-hover:scale-110 transition-transform" />
              Spawn bulk simulated graduates (x5 Stress)
            </button>

            {/* Clear Mempool Queue */}
            <button
              onClick={handleMempoolClear}
              disabled={isUpdating}
              className="w-full bg-white/5 hover:bg-white/10 text-slate-350 border border-white/5 font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer text-slate-305 text-slate-300"
            >
              <Trash2 size={13.5} className="text-red-400" />
              Clear Transaction Mempool Buffer
            </button>

            <div className="border-t border-dashed border-white/5 my-2"></div>

            {/* Complete hard reset */}
            <button
              onClick={handleFullReset}
              disabled={isUpdating}
              className="w-full bg-red-950/40 hover:bg-red-900/60 text-red-300 hover:text-red-100 border border-red-500/25 font-bold p-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <AlertTriangle size={14} className="text-red-400 shrink-0" />
              Wipe Core Ledger & Re-Genesis Block
            </button>
          </div>
        </div>

      </div>

      {/* CENTER COLUMN: Peer Hardware clusters & Nodes monitoring */}
      <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-6">
        
        {/* Active Nodes Cluster Monitor */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <div className="flex items-center justify-between mb-3.5 flex-wrap gap-2 text-white">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Network size={16} className="text-blue-400" />
              Physical Cluster Directories ({peerNodes.length})
            </h3>
            <span className="text-[9.5px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded flex items-center gap-1">
              <Activity className="animate-spin text-blue-300" style={{ animationDuration: '4s' }} size={10} />
              HEALTHY SYNCED
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Decentralized validator and storage components deployed worldwide. Toggle statuses to test fault tolerance and latency-matching failovers.
          </p>

          {/* Node cards layout */}
          <div className="flex flex-col gap-2.5 max-h-[290px] overflow-y-auto pr-1">
            {peerNodes.map((node) => (
              <div 
                key={node.id} 
                className="border border-white/5 bg-slate-900/40 rounded-xl p-3 text-xs flex items-center justify-between gap-4 transition-all hover:bg-slate-900/70"
              >
                <div className="flex items-start gap-2.5 max-w-[70%]">
                  <div className="bg-white/5 border border-white/10 p-2 rounded-xl text-slate-400 shrink-0 mt-0.5">
                    <Server size={14} />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <div className="font-extrabold text-white text-xs">{node.name}</div>
                    <div className="text-[10px] text-slate-400 font-medium">Located in {node.location} • <span className="font-mono text-slate-500">{node.type}</span></div>
                    
                    {/* Node details */}
                    <div className="flex items-center gap-2 font-mono text-[9.5px] text-slate-500 mt-1.5 flex-wrap">
                      <span className="font-bold">ID: <span className="text-slate-400">{node.id}</span></span>
                      <span>•</span>
                      <span>Latency: <span className={node.status === "online" ? "text-blue-400 font-semibold" : "text-slate-600"}>
                        {node.status === "online" ? `${node.latency} ms` : "---"}
                      </span></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  {/* Toggle Status switch */}
                  <button
                    type="button"
                    onClick={() => handleNodeToggle(node.id, node.status)}
                    className={`text-[10.5px] px-2.5 py-1.5 font-bold border rounded-lg cursor-pointer transition-all ${
                      node.status === "online"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-305 text-emerald-300"
                        : node.status === "syncing"
                          ? "bg-amber-500/10 border-amber-500/20 text-amber-303 text-amber-300"
                          : "bg-red-500/10 border-red-500/20 text-red-305 text-red-300"
                    }`}
                  >
                    {node.status.toUpperCase()}
                  </button>

                  {/* Remove node */}
                  {peerNodes.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveNode(node.id)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded-lg hover:bg-white/5 transition-all text-xs cursor-pointer"
                      title="Dismount Hardware Component"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Node Provisioning identity drawer */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-3 flex items-center gap-2">
            <Cpu size={16} className="text-blue-400" />
            Provision Dynamic Validator Hardware Node
          </h3>

          <form onSubmit={handleAddNode} className="grid grid-cols-2 gap-3 text-white">
            <div className="col-span-2">
              <label className="block text-[10px] font-bold text-slate-300 mb-1 uppercase tracking-wider">Device Endpoint Name*</label>
              <input 
                type="text"
                required
                placeholder="e.g. Frankfurt Academic Vault (D-E)"
                value={newNodeForm.name}
                onChange={(e) => setNewNodeForm({ ...newNodeForm, name: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 p-2 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-300 mb-1 uppercase tracking-wider">Clustered Region*</label>
              <input 
                type="text"
                required
                placeholder="e.g. Frankfurt, DE"
                value={newNodeForm.location}
                onChange={(e) => setNewNodeForm({ ...newNodeForm, location: e.target.value })}
                className="w-full bg-slate-900 border border-white/10 p-2 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-300 mb-1 uppercase tracking-wider">Device Role</label>
              <select 
                value={newNodeForm.type}
                onChange={(e) => setNewNodeForm({ ...newNodeForm, type: e.target.value as any })}
                className="w-full bg-slate-900 border border-white/10 p-2 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
              >
                <option value="Validator">Decentralized Validator</option>
                <option value="Issuer">Smart Contract Core Issuer</option>
                <option value="IPFS Storage">IPFS Storage Provider</option>
              </select>
            </div>

            <div className="col-span-2 mt-1">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-2 px-4 rounded-xl text-xs transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-1.5 cursor-pointer border border-white/5"
              >
                <Plus size={14} /> Provision & Synclink Node Identity
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* RIGHT COLUMN: Toolkits, cryptographic hashing utilities, sandboxed calculators */}
      <div className="lg:col-span-12 xl:col-span-3 flex flex-col gap-6">
        
        {/* Real-time SHA-256 calculator */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-2.5 flex items-center gap-2">
            <Binary size={16} className="text-emerald-400" />
            Live SHA-256 Hasher Lab
          </h3>
          <p className="text-xs text-slate-400 mb-3 leading-relaxed font-semibold">
            Input arbitrary curriculum text, student GPA, or certificate ID to compute dynamic cryptographic sha-256 fingers.
          </p>

          <div className="flex flex-col gap-2">
            <textarea
              rows={3}
              value={hasherInput}
              onChange={(e) => setHasherInput(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 p-2.5 rounded-xl text-xs font-semibold text-white focus:outline-none focus:border-emerald-500 transition-all font-mono"
            />

            <div>
              <div className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider mb-1">SHA-256 Block Output</div>
              <div className="bg-emerald-950/20 border border-emerald-500/20 p-2 rounded-xl text-[10.5px] font-mono text-emerald-300 font-bold break-all select-all select-none">
                {hasherOutput}
              </div>
            </div>
          </div>
        </div>

        {/* Cryptographic Signature Simulator Sandbox */}
        <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-extrabold text-white mb-2 flex items-center gap-2">
            <FileCode size={16} className="text-amber-400 animate-pulse" />
            Elliptic Signature Sandbox
          </h3>
          <p className="text-xs text-slate-400 mb-3 leading-relaxed font-semibold">
            Simulate how academic metadata hashes are signed by an institution's secure Private Key to generate verifiable certificate signatures.
          </p>

          <div className="flex flex-col gap-2.5 text-xs text-white">
            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Graduate Candidate</label>
              <input 
                type="text" 
                value={sigStudent}
                onChange={(e) => setSigStudent(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-xs font-semibold text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Academic Ref ID</label>
              <input 
                type="text" 
                value={sigCertId}
                onChange={(e) => setSigCertId(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-xs font-semibold text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Mock Private Crypt Key</label>
              <input 
                type="text" 
                value={sigPrivateKey}
                onChange={(e) => setSigPrivateKey(e.target.value)}
                className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-[10.5px] font-mono text-yellow-300 focus:outline-none"
              />
            </div>

            <div className="border-t border-dashed border-white/5 my-0.5"></div>

            <div>
              <div className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider mb-0.5 flex justify-between">
                <span>Computed Payload Hash</span>
                <span className="text-amber-400 font-bold bg-amber-500/10 px-1 py-0.5 rounded text-[8px] animate-pulse">DERIVING</span>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-lg text-[9.5px] font-mono text-slate-400 select-all truncate">
                {sigResult.hash}
              </div>
            </div>

            <div>
              <div className="text-[9.5px] text-slate-500 font-bold uppercase tracking-wider mb-0.5">ECDSA Signature Simulator</div>
              <div className="bg-slate-950 p-2 rounded-lg text-[9.5px] font-mono text-blue-300 break-all border border-blue-500/10 font-bold select-all select-none">
                {sigResult.signature}
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
