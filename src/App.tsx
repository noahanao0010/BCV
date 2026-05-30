import { useState, useEffect } from "react";
import { Block, Transaction, Certificate, PeerNode } from "./types";
import AdminPanel from "./components/AdminPanel";
import PublicVerifier from "./components/PublicVerifier";
import StudentPortal from "./components/StudentPortal";
import BlockchainLedger from "./components/BlockchainLedger";
import DeveloperConsole from "./components/DeveloperConsole";
import { 
  Building2, 
  ShieldCheck, 
  Layers, 
  User, 
  ShieldAlert, 
  Info, 
  Sparkles, 
  TrendingUp, 
  Cpu, 
  CheckCircle,
  Database,
  Loader2,
  Terminal
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"admin" | "verify" | "student" | "ledger" | "developer">("verify");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [pendingTransactions, setPendingTransactions] = useState<Transaction[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [peerNodes, setPeerNodes] = useState<PeerNode[]>([]);
  const [difficulty, setDifficulty] = useState<number>(3);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Auditing states
  const [isAuditRunning, setIsAuditRunning] = useState<boolean>(false);
  const [auditResults, setAuditResults] = useState<{ isValid: boolean; anomalies: string[]; totalVerifiedBlocks: number } | null>(null);

  // Mining states
  const [isMining, setIsMining] = useState<boolean>(false);

  // Sync state with backend database on mount
  const syncNetworkState = async () => {
    try {
      // Parallelize state queries
      const [blockchainRes, certsRes] = await Promise.all([
        fetch("/api/blockchain"),
        fetch("/api/certificates")
      ]);

      if (blockchainRes.ok) {
        const chainData = await blockchainRes.json();
        setBlocks(chainData.chain);
        setPendingTransactions(chainData.pendingTransactions);
        setDifficulty(chainData.difficulty);
        setPeerNodes(chainData.peerNodes);
      }

      if (certsRes.ok) {
        const certsData = await certsRes.json();
        setCertificates(certsData);
      }
    } catch (err) {
      console.error("Failed to query full blockchain ledger sync states:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    syncNetworkState();
    // Periodically sync pools every 10 seconds to represent real blockchain miners
    const interval = setInterval(syncNetworkState, 10000);
    return () => clearInterval(interval);
  }, []);

  // Handle Triggering manual chain audit
  const runChainHashAudit = async () => {
    setIsAuditRunning(true);
    setAuditResults(null);
    try {
      const res = await fetch("/api/blockchain/verify-chain", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setAuditResults({
          isValid: data.isValid,
          anomalies: data.anomalies,
          totalVerifiedBlocks: data.totalVerifiedBlocks
        });
        return data;
      }
    } catch (err) {
      console.error("Auditor sequence failure:", err);
    } finally {
      setIsAuditRunning(false);
    }
  };

  // Handle Mining Pending Pool transactions
  const executePoWMining = async () => {
    setIsMining(true);
    try {
      const res = await fetch("/api/blockchain/mine", { method: "POST" });
      if (res.ok) {
        // Rerun audit to refresh status
        await syncNetworkState();
        await runChainHashAudit();
      } else {
        const err = await res.json();
        alert(err.error || "Mining solver failure.");
      }
    } catch (err) {
      console.error("PoW miner crash:", err);
    } finally {
      setIsMining(false);
    }
  };

  // Handle simulating tampering
  const runSimulateTamper = async (blockIndex: number, txId: string, name: string, course: string) => {
    try {
      const resp = await fetch("/api/blockchain/simulate-tamper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ blockIndex, transactionId: txId, newStudentName: name, newCourse: course })
      });
      if (resp.ok) {
        const data = await resp.json();
        await syncNetworkState();
        await runChainHashAudit(); // Audit instantly highlights deformation!
        return data;
      } else {
        const err = await resp.json();
        throw new Error(err.error || "Tampering failed.");
      }
    } catch (err) {
      console.error("Tamper engine failure:", err);
      throw err;
    }
  };

  // Quick statistics calculated dynamically
  const totalCertsMetric = certificates.length;
  const isHealthyMetric = auditResults?.isValid !== false;
  const pendingMempoolMetric = pendingTransactions.length;

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col font-sans selection:bg-blue-500/25 selection:text-blue-100 relative overflow-x-hidden" id="main-application-frame">
      
      {/* Background Mesh Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Top Banner (Header Poster Style) */}
      <header className="bg-slate-950/20 border-b border-white/5 p-6 relative overflow-hidden shrink-0 z-10">
        <div className="absolute right-0 top-0 opacity-10 translate-x-12 -translate-y-6">
          <Database size={220} className="text-blue-400" />
        </div>

        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-blue-500/10 text-blue-300 border border-blue-500/20 text-[9.5px] font-extrabold tracking-widest uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck size={11} /> Proof of Work Simulator
              </span>
              <span className="bg-white/5 text-slate-400 border border-white/10 text-[9.5px] font-semibold px-2 py-0.5 rounded-full">
                Gas Ratio: 21,000 Gwei
              </span>
            </div>
            
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              VERI<span className="text-blue-400">CHAIN</span> <span className="text-sm font-semibold text-slate-450 tracking-normal text-slate-400">Academy Ledger</span>
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed mt-1 font-medium">
              A secure, transparent, and absolutely tamper-proof academic credential issuance and cryptographic validation platform using simulated smart contracts, IPFS pinning, and Proof-of-Work blockchain ledgers.
            </p>
          </div>

          {/* Quick Dashboard Stat widgets */}
          <div className="flex gap-4 items-center flex-wrap">
            
            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-3 rounded-xl text-left min-w-[120px] flex gap-2.5 items-center">
              <div className="bg-blue-500/10 text-blue-400 p-2 rounded-lg">
                <Layers size={18} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Blocks</div>
                <div className="text-sm font-black text-white">{blocks.length}</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-3 rounded-xl text-left min-w-[120px] flex gap-2.5 items-center">
              <div className="bg-amber-500/10 text-amber-400 p-2 rounded-lg">
                <Cpu size={18} className="animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Mempool Pool</div>
                <div className="text-sm font-black text-white">{pendingMempoolMetric}</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 backdrop-blur-md p-3 rounded-xl text-left min-w-[140px] flex gap-2.5 items-center">
              <div className={isHealthyMetric ? "bg-emerald-500/10 text-emerald-400 p-2 rounded-lg" : "bg-red-500/10 text-red-400 p-2 rounded-lg animate-pulse"}>
                {isHealthyMetric ? <ShieldCheck size={18} /> : <ShieldAlert size={18} />}
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">System Security</div>
                <span className={`text-xs font-black uppercase tracking-wider ${isHealthyMetric ? "text-emerald-400" : "text-red-400 animate-pulse"}`}>
                  {isHealthyMetric ? "HEALTHY SECURE" : "MUTATED DETECTED"}
                </span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Navigation Sub-header (Tabs Selectors) */}
      <nav className="bg-slate-950/40 border-b border-white/10 py-3.5 px-6 sticky top-0 z-30 backdrop-blur-md shrink-0">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-4">
          
          <div className="flex gap-1.5 overflow-x-auto pr-2 max-w-full">
            <button
              id="tab-btn-verify"
              type="button"
              onClick={() => setActiveTab("verify")}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === "verify" 
                  ? "bg-blue-600 border border-blue-500/30 text-white shadow-lg shadow-blue-600/20" 
                  : "border border-white/5 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <ShieldCheck size={13.5} />
              Public Verification Hub
            </button>

            <button
              id="tab-btn-admin"
              type="button"
              onClick={() => setActiveTab("admin")}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === "admin" 
                  ? "bg-blue-600 border border-blue-500/30 text-white shadow-lg shadow-blue-600/20" 
                  : "border border-white/5 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Building2 size={13.5} />
              Institution Registry (Admin)
            </button>

            <button
              id="tab-btn-student"
              type="button"
              onClick={() => setActiveTab("student")}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === "student" 
                  ? "bg-blue-600 border border-blue-500/30 text-white shadow-lg shadow-blue-600/20" 
                  : "border border-white/5 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <User size={13.5} />
              My Digital Locker (Student)
            </button>

            <button
              id="tab-btn-ledger"
              type="button"
              onClick={() => setActiveTab("ledger")}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === "ledger" 
                  ? "bg-blue-600 border border-blue-500/30 text-white shadow-lg shadow-blue-600/20" 
                  : "border border-white/5 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Layers size={13.5} />
              Decentralized Ledger State
            </button>

            <button
              id="tab-btn-developer"
              type="button"
              onClick={() => setActiveTab("developer")}
              className={`flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                activeTab === "developer" 
                  ? "bg-blue-600 border border-blue-500/30 text-white shadow-lg shadow-blue-600/20" 
                  : "border border-white/5 bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Terminal size={13.5} />
              Developer & Algorithmic Dashboard
            </button>
          </div>

          <div className="text-right text-[11px] text-slate-400 font-mono hidden md:block uppercase tracking-wider opacity-80">
            Local Nodes Synchronized: 0xCertVerificationContract | 100% active
          </div>

        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow p-6 overflow-y-auto w-full relative z-10">
        <div className="max-w-7xl mx-auto">
          
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <Loader2 className="animate-spin text-blue-400" size={36} />
              <div className="text-xs font-bold text-slate-300">Connecting node to Simulated blockchain net...</div>
              <p className="text-[10.5px] text-slate-500">Syncing genesis block state descriptors.</p>
            </div>
          ) : (
            <>
              {activeTab === "admin" && (
                <AdminPanel 
                  onCertificateIssued={syncNetworkState}
                  pendingTransactions={pendingTransactions}
                  onMineBlock={executePoWMining}
                  isMining={isMining}
                  certificates={certificates}
                />
              )}

              {activeTab === "verify" && (
                <PublicVerifier 
                  certificates={certificates}
                />
              )}

              {activeTab === "student" && (
                <StudentPortal 
                  certificates={certificates}
                />
              )}

              {activeTab === "ledger" && (
                <BlockchainLedger 
                  blocks={blocks}
                  peerNodes={peerNodes}
                  onAuditLedger={runChainHashAudit}
                  onTamperLedger={runSimulateTamper}
                  isAuditRunning={isAuditRunning}
                  auditResults={auditResults}
                />
              )}

              {activeTab === "developer" && (
                <DeveloperConsole 
                  onStateChange={syncNetworkState}
                  blocks={blocks}
                  certificates={certificates}
                  difficulty={difficulty}
                />
              )}
            </>
          )}

        </div>
      </main>

      {/* Footer System Status details */}
      <footer className="bg-slate-950/40 border-t border-white/5 py-4 px-6 shrink-0 relative z-10 backdrop-blur-md text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-sans">
          <div className="flex items-center gap-1.5 select-none">
            <CheckCircle className="text-emerald-500 shrink-0" size={14} />
            <span>Cryptographic State Machine Running in Standalone Container</span>
          </div>

          <div className="font-mono text-[10px] flex items-center gap-4 uppercase tracking-wider">
            <span>Verified Smart Contracts: Solic0.8.20</span>
            <span>IPFS Resolvers: v2.4.0</span>
            <span>API Grounding: Verified</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
