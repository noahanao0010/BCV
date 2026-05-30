import { useState } from "react";
import { motion } from "motion/react";
import { Block, PeerNode } from "../types";
import { 
  Layers, 
  Terminal, 
  Database, 
  RefreshCw, 
  AlertOctagon, 
  ShieldAlert, 
  CheckCircle2, 
  Layout, 
  Eye, 
  FileText, 
  Trash2, 
  Sparkles,
  Search,
  Zap,
  Radio,
  Clock,
  Unlock,
  Loader2,
  Lock
} from "lucide-react";

interface BlockchainLedgerProps {
  blocks: Block[];
  peerNodes: PeerNode[];
  onAuditLedger: () => Promise<any>;
  onTamperLedger: (blockIndex: number, txId: string, name: string, course: string) => Promise<any>;
  isAuditRunning: boolean;
  auditResults: { isValid: boolean; anomalies: string[]; totalVerifiedBlocks: number } | null;
}

export default function BlockchainLedger({
  blocks,
  peerNodes,
  onAuditLedger,
  onTamperLedger,
  isAuditRunning,
  auditResults
}: BlockchainLedgerProps) {
  // Tampering Widget state
  const [selectedBlockIdx, setSelectedBlockIdx] = useState<number>(1);
  const [tamperName, setTamperName] = useState("John Doe (HACKED)");
  const [tamperCourse, setTamperCourse] = useState("B.S. in Cyber-Theft");
  const [tamperLoading, setTamperLoading] = useState(false);
  const [tamperNotice, setTamperNotice] = useState<string | null>(null);

  // Terminal Logs state representing live ledger P2P communication
  const [terminalLogs] = useState<string[]>([
    "[09:01:05] SYSTEM: Peer node SG-1 Singapore connected.",
    "[09:01:06] SYSTEM: Core ledger sync index initialising...",
    "[09:01:08] PEER-SG: Smart contract deployed at address 0xCertVerificationContractAddress",
    "[09:01:08] PEER-US: Block #0 genesis block hash validated. No anomalies.",
    "[09:01:10] PEER-EU: IPFS gateway pinned root assets matching registry metadata.",
    "[09:12:44] PEER-SG: Received Transaction tx-f38b299e0ad7 to issue certificate CERT-2026-0001.",
    "[09:12:54] MINER-US: Proof of Work sequence started. Difficulty level: 3.",
    "[09:12:54] MINER-US: Target block #1 mined successfully! Nonce solved: 2471.",
    "[09:13:02] PEER-AU: Node 4 received mined Block #1. Broadcasing validation...",
    "[10:44:12] PEER-US: Mempool staged transaction tx-ea1878b30ac1.",
    "[10:44:21] MINER-EU: Solving nonce for Block #2. Gas award computation: 0.005 ETH.",
    "[10:44:22] MINER-EU: Block #2 mined! Hash solved starts with '000'. Nonce: 6184.",
    "[10:44:25] PEER-SG: Synced up state block index height: 2."
  ]);

  const handleTamperTrigger = async () => {
    if (selectedBlockIdx <= 0 || selectedBlockIdx >= blocks.length) return;
    const targetBlock = blocks[selectedBlockIdx];
    if (targetBlock.transactions.length === 0) return;

    const targetTx = targetBlock.transactions[0]; // Take primary certificate tx
    setTamperLoading(true);
    setTamperNotice(null);

    try {
      const resp = await onTamperLedger(selectedBlockIdx, targetTx.id, tamperName, tamperCourse);
      setTamperNotice(`Intrusion hack injected! Tampered Name: "${resp.mutated.studentName}" and Program: "${resp.mutated.course}" in Block #${resp.blockIndex}. Note the Chain linkage state changes.`);
    } catch (err: any) {
      alert("Tampering injection failed: " + err.message);
    } finally {
      setTamperLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 font-sans relative" id="blockchain-ledger-viewport">
      
      {/* Visual Block Explorer Row */}
      <div className="xl:col-span-12 xxl:col-span-8 flex flex-col gap-6 relative z-10">
        
        {/* Block List Scroll */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Layers className="text-blue-400 animate-pulse" size={18} />
              Interconnected Blockchain Block Explorer (`ethereum-replica`)
            </h3>
            
            <div className="flex items-center gap-1.5 text-xs text-slate-300 font-bold bg-white/5 border border-white/5 px-3 py-1 rounded-full shrink-0">
              <Radio size={12} className="text-emerald-400" />
              <span>Chain Height: {blocks.length - 1} ({blocks.length} Total Blocks)</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mb-5 leading-relaxed font-semibold">
            Every block on the ledger references the unique hashing signature of the previous block, creating an unbreakable chain. Clicking **Audit Ledger Integrity** checks all node block pointers in real-time.
          </p>

          {/* Cards Loop */}
          <div className="flex flex-col gap-5">
            {blocks.map((block, idx) => {
              // Check if block has previous block hash continuity in current rendered view
              const isGenesis = block.index === 0;
              const hasContinuityError = !isGenesis && block.previousHash !== blocks[idx - 1].hash;
              
              // Local mock recalculation to show a tampered block visual warning
              // If studentName contains HACK or TAMPER, we flag the block!
              const blockHasTamperedTransaction = block.transactions.some(
                t => t.studentName.toUpperCase().includes("TAMPER") || t.studentName.toUpperCase().includes("HACK") || t.course.toUpperCase().includes("THEFT")
              );

              return (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className={`border rounded-2xl p-4 text-xs transition-all relative overflow-hidden backdrop-blur-xl ${
                    blockHasTamperedTransaction || hasContinuityError
                      ? "border-red-500/30 bg-red-500/10 shadow-lg shadow-red-500/5 animate-pulse" 
                      : isAuditRunning
                        ? "border-blue-500/40 bg-blue-950/10 shadow-lg shadow-blue-500/5"
                        : "border-white/10 bg-white/2 hover:border-white/20 hover:bg-white/5"
                  }`}
                >
                  {/* Cascading Laser Bar sweep scan during Integrity Auditor runs (Arey super visual style!) */}
                  {isAuditRunning && (
                    <>
                      <motion.div 
                        className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-blue-500/20 to-transparent z-10 pointer-events-none"
                        initial={{ top: "-40px" }}
                        animate={{ top: "100%" }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 1.8, 
                          ease: "easeInOut",
                          delay: idx * 0.3 
                        }}
                      />
                      <motion.div
                        className="absolute inset-0 border-2 border-blue-550 border-blue-500/30 rounded-2xl pointer-events-none z-10"
                        animate={{ opacity: [0.15, 0.75, 0.15] }}
                        transition={{ 
                          repeat: Infinity, 
                          duration: 1.2, 
                          ease: "easeInOut", 
                          delay: idx * 0.22 
                        }}
                      />
                    </>
                  )}

                  {/* Ledger header ribbon */}
                  <div className="flex items-center justify-between border-b border-dashed border-white/5 pb-2.5 mb-3 flex-wrap gap-2 text-white">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        isGenesis 
                          ? "bg-purple-500/20 text-purple-300 border border-purple-500/20" 
                          : "bg-blue-500/20 text-blue-300 border border-blue-500/20"
                      }`}>
                        {isGenesis ? "GENESIS BLOCK #0" : `BLOCK HEIGHT #${block.index}`}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        Nonce: <strong className="font-mono text-slate-350">{block.nonce}</strong> • Diff: <strong className="font-mono text-slate-350">{block.difficulty}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] font-semibold font-mono">
                      {isGenesis ? (
                        <span className="text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded flex items-center gap-0.5">
                          <Lock size={10} /> ROOT INDEX
                        </span>
                      ) : (
                        <div className="flex items-center gap-1">
                          {blockHasTamperedTransaction || hasContinuityError ? (
                            <span className="text-red-300 bg-red-500/20 border border-red-500/30 px-2 py-0.5 rounded font-sans flex items-center gap-0.5 font-bold">
                              <ShieldAlert size={10} className="animate-bounce" /> MUTATED BLOCK STATE
                            </span>
                          ) : (
                            <span className="text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded font-sans flex items-center gap-0.5">
                              <CheckCircle2 size={10} /> SIGNATURE SECURE
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Block Metadata Content */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white">
                    
                    <div className="flex flex-col gap-2 font-mono">
                      <div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-0.5 flex items-center justify-between pr-1">
                          <span>Previous Hash Linkage (Pointer)</span>
                          {isAuditRunning && (
                            <span className="text-blue-400 text-[8px] font-black uppercase animate-pulse tracking-widest bg-blue-500/15 px-1.5 py-0.5 rounded">
                              CROSS-MATCHING...
                            </span>
                          )}
                        </div>
                        <div className={`text-[10.5px] text-slate-300 bg-slate-950/40 border p-2 rounded-lg truncate select-all font-semibold transition-all duration-300 ${
                          isAuditRunning ? "border-blue-500/40 ring-1 ring-blue-500/15" : "border-white/5"
                        }`}>
                          {block.previousHash}
                        </div>
                      </div>

                      <div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-0.5 flex items-center justify-between pr-1">
                          <span>Solved Block Hash (`SHA-256`)</span>
                          {isAuditRunning && (
                            <span className="text-emerald-450 text-[8px] font-black uppercase text-emerald-405 text-emerald-400 animate-pulse tracking-widest bg-emerald-500/15 px-1.5 py-0.5 rounded">
                              VERIFYING MATCH...
                            </span>
                          )}
                        </div>
                        <div className={`text-[10.5px] font-bold p-2 rounded-lg truncate select-all transition-all duration-300 ${
                          blockHasTamperedTransaction || hasContinuityError
                            ? "bg-red-950/40 text-red-300 border border-red-500/20"
                            : isAuditRunning
                              ? "bg-blue-950/40 text-blue-300 border border-blue-500/40 animate-pulse"
                              : "bg-emerald-950/40 text-emerald-300 border border-emerald-500/20"
                        }`}>
                          {block.hash}
                        </div>
                      </div>
                    </div>

                    {/* Transactions summary in block */}
                    <div className="bg-white/2 p-3 rounded-xl border border-white/5 flex flex-col justify-between">
                      <div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1.5">Mined Ledger Transactions</div>
                        
                        {block.transactions.length === 0 ? (
                          <div className="italic text-slate-400 text-xs">0 active transactions. (Genesis State)</div>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            {block.transactions.map((tx, txIdx) => (
                              <div key={txIdx} className="text-[11px] leading-relaxed flex flex-col gap-0.5">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-100 truncate max-w-[140px]">{tx.studentName}</span>
                                  <span className="bg-white/5 px-1 py-0.5 border border-white/10 text-[9px] font-bold text-slate-300 rounded font-mono shrink-0">
                                    ID: {tx.certId}
                                  </span>
                                </div>
                                <div className="text-slate-405 text-slate-400 font-medium truncate max-w-[200px]">{tx.course}</div>
                                <div className="text-[9px] text-slate-500 mt-0.5 font-semibold">Hash: <span className="font-mono text-blue-300">{tx.certHash.substring(0, 16)}...</span></div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <span className="text-[8.5px] text-slate-500 self-end mt-2 leading-none font-bold">
                        Mined On: {new Date(block.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                  </div>

                </motion.div>
              );
            })}
          </div>

        </div>

      </div>      {/* Left Panels: Auditing, Educational Tamper and Peers console */}
      <div className="xl:col-span-12 xxl:col-span-4 flex flex-col gap-6 relative z-10">
        
        {/* Audit Blockchain Integrity Widget */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <CheckCircle2 className="text-emerald-400" size={18} />
            Cryptographic Integrity Audit
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-semibold">
            Run an end-to-end cryptographic audit of the block state sequence. This matches each block's transactional hash with previous matching blocks.
          </p>

          <button
            type="button"
            onClick={onAuditLedger}
            disabled={isAuditRunning}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-blue-600/20 cursor-pointer disabled:opacity-50"
          >
            {isAuditRunning ? (
              <>
                <Loader2 className="animate-spin" size={13} />
                Audited Sequence blocks...
              </>
            ) : (
              <>
                <RefreshCw size={13} />
                Audit System Chain Integrity
              </>
            )}
          </button>

          {auditResults && (
            <div className={`mt-4 border rounded-xl p-4 text-xs flex flex-col gap-1.5 animate-fadeIn backdrop-blur-md ${
              auditResults.isValid 
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300" 
                : "bg-red-500/10 border-red-500/20 text-red-300"
            }`}>
              <div className="flex items-center gap-1.5 font-bold">
                {auditResults.isValid ? (
                  <>
                    <CheckCircle2 className="text-emerald-450 text-emerald-400 shrink-0" size={16} />
                    LEDGER INTEGRITY COMPLETELY HEALTHY
                  </>
                ) : (
                  <>
                    <AlertOctagon className="text-red-400 shrink-0 animate-pulse" size={16} />
                    CRITICAL INTEGRITY TAMPER ANOMALY DETECTED!
                  </>
                )}
              </div>
              <p className="leading-relaxed text-[11px] font-medium">
                {auditResults.isValid 
                  ? `Successfully validated all ${auditResults.totalVerifiedBlocks} blocks on the public simulated chain ledger. Hash linkage pointers matched with 100% precision.`
                  : `Chain continuity broken! Detected unauthorised database writes outside standard mining algorithms.`
                }
              </p>

              {auditResults.anomalies.length > 0 && (
                <div className="bg-slate-900/60 p-2.5 rounded-lg border border-white/5 mt-1 max-h-[140px] overflow-auto">
                  <div className="font-bold text-[10.5px] text-red-400 mb-1 font-mono uppercase">Deformation Logs:</div>
                  <ul className="list-disc pl-4 flex flex-col gap-1 text-[10px] text-red-300 leading-normal">
                    {auditResults.anomalies.map((a, idx) => (
                      <li key={idx} className="font-mono">{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Educational Tampering playground */}
        <div className="bg-gradient-to-br from-slate-950 to-indigo-950 text-slate-100 rounded-2xl p-5 shadow-2xl border border-white/10 relative overflow-hidden backdrop-blur-xl">
          <div className="absolute right-0 top-0 opacity-5 translate-x-3 -translate-y-3 pointer-events-none">
            <ShieldAlert size={140} />
          </div>

          <div className="relative z-10">
            <span className="bg-red-500/25 text-red-200 border border-red-500/30 text-[9px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full mb-3 inline-block">
              ⚠️ Infiltration Playground
            </span>
            <h3 className="text-sm font-extrabold mb-1 flex items-center gap-2 text-white">
              Database Hack Simulator
            </h3>
            <p className="text-[11px] text-indigo-205 text-slate-400 font-semibold leading-relaxed mb-4">
              Demonstrate the absolute security of blockchain. Simulate a security infiltration by writing unauthorized edits directly to standard database storage.
            </p>

            <div className="flex flex-col gap-3 font-sans text-xs">
              
              <div>
                <label className="block text-[10px] text-blue-300 font-extrabold uppercase tracking-widest mb-1.5">Select Target Block</label>
                <select
                  value={selectedBlockIdx}
                  onChange={(e) => setSelectedBlockIdx(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-red-500 transition-all font-semibold"
                >
                  {blocks.slice(1).map((b) => (
                    <option key={b.index} value={b.index}>
                      Block #{b.index} (Name: {b.transactions[0]?.studentName || "N/A"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-blue-300 font-extrabold uppercase tracking-widest mb-1.5">Target Name</label>
                <input
                  type="text"
                  value={tamperName}
                  onChange={(e) => setTamperName(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-red-550 transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] text-blue-300 font-extrabold uppercase tracking-widest mb-1.5">Target Program</label>
                <input
                  type="text"
                  value={tamperCourse}
                  onChange={(e) => setTamperCourse(e.target.value)}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-red-550 transition-all font-semibold"
                />
              </div>

              {tamperNotice && (
                <div className="bg-red-500/15 border border-red-500/25 text-red-300 p-2.5 rounded-lg text-[10.5px] font-semibold leading-relaxed">
                  {tamperNotice}
                </div>
              )}

              <button
                type="button"
                onClick={handleTamperTrigger}
                disabled={tamperLoading || blocks.length <= 1}
                className="mt-1 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 font-extrabold py-2.5 px-4 rounded-xl text-xs text-white transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-red-900/10 shrink-0 cursor-pointer disabled:opacity-40"
              >
                {tamperLoading ? (
                  <>
                    <Loader2 className="animate-spin" size={13} />
                    Injecting Mutation...
                  </>
                ) : (
                  <>
                    <ShieldAlert size={13} />
                    Inject Unauthorized Database Edit
                  </>
                )}
              </button>

            </div>
          </div>
        </div>

        {/* Live Peers and Terminal logs */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-xl text-white">
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Radio className="text-blue-400" size={18} />
            Live Peer-to-Peer Networks ({peerNodes.filter(n => n.status === "online").length} Online)
          </h3>
          
          <div className="flex flex-col gap-2.5 max-h-[140px] overflow-y-auto mb-4 font-sans text-xs">
            {peerNodes.map((n, idx) => (
              <div key={idx} className="flex items-center justify-between border border-white/5 p-2.5 rounded-xl bg-white/2 leading-none">
                <div className="flex flex-col gap-1 justify-center">
                  <span className="font-semibold text-white">{n.name}</span>
                  <span className="text-[10px] text-slate-400">{n.location} • <strong className="font-bold text-blue-400">{n.type}</strong></span>
                </div>

                <div className="text-right flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-slate-400 font-mono">{n.latency}ms</span>
                  <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></div>
                </div>
              </div>
            ))}
          </div>

          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Mines Real-time P2P Telemetry logs</h4>
          <div className="bg-slate-950/80 p-3 rounded-xl border border-white/5 text-[9.5px] font-mono overflow-auto h-[120px] max-h-[120px] leading-normal text-slate-350">
            {terminalLogs.map((log, idx) => (
              <div key={idx} className="truncate select-none mb-1 text-slate-400">{log}</div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
