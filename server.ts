import express from "express";
import path from "path";
import crypto from "crypto";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { Transaction, Block, Certificate, PeerNode } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// --- BLOCKCHAIN STATE & DATABASE SIMULATION ---
let chain: Block[] = [];
let pendingTransactions: Transaction[] = [];
let difficulty = 3; // Fits mining speed perfectly
let issuedCertificates: Record<string, Certificate> = {};

let consensusRules = {
  strictECDSAEnforcement: true,
  preventRevocationDoubleSpend: true,
  sequentialBlockTiming: true
};

// Simulated Peer Nodes in different parts of the network
let peerNodes: PeerNode[] = [
  { id: "node-1", name: "Institution Node (SG-1)", location: "Singapore", status: "online", latency: 22, type: "Issuer" },
  { id: "node-2", name: "Core Ledger Validator (US-East)", location: "Virginia, USA", status: "online", latency: 110, type: "Validator" },
  { id: "node-3", name: "IPFS Gateway Node (EU-Central)", location: "Frankfurt, Germany", status: "online", latency: 85, type: "IPFS Storage" },
  { id: "node-4", name: "Public Verification Mirror (AU-1)", location: "Sydney, Australia", status: "online", latency: 68, type: "Validator" }
];

// Helper to calculate Hash of a block
function calculateBlockHash(block: Omit<Block, "hash">): string {
  const dataString = 
    block.index + 
    block.timestamp + 
    JSON.stringify(block.transactions) + 
    block.nonce + 
    block.previousHash + 
    block.difficulty;
  return crypto.createHash("sha256").update(dataString).digest("hex");
}

// Helper to calculate SHA-256 fingerprint of Certificate payload
function calculateCertificateHash(cert: {
  id: string;
  studentName: string;
  course: string;
  issueDate: string;
  gpa: string;
  issuer: string;
}): string {
  const datastring = `${cert.id.trim()}|${cert.studentName.trim()}|${cert.course.trim()}|${cert.issueDate.trim()}|${cert.gpa.trim()}|${cert.issuer.trim()}`;
  return crypto.createHash("sha256").update(datastring).digest("hex");
}

// Initialize Genesis Block & Sample Historical Data
function initializeBlockchain() {
  // 1. Genesis Block
  const genesisTimestamp = 1774843200000; // May 12, 2026
  const genesisBlock: Block = {
    index: 0,
    timestamp: genesisTimestamp,
    transactions: [],
    nonce: 100,
    previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
    difficulty: difficulty,
    hash: ""
  };
  genesisBlock.hash = calculateBlockHash(genesisBlock);
  chain = [genesisBlock];

  // 2. Sample Block 1 with Alex Morgan's Certificate
  const alexId = "CERT-2026-0001";
  const alexHash = calculateCertificateHash({
    id: alexId,
    studentName: "Alex Morgan",
    course: "M.S. in Computer Science (Cryptography)",
    issueDate: "2026-04-12",
    gpa: "3.95 / 4.00",
    issuer: "Massachusetts Institute of Technology"
  });

  const tx1: Transaction = {
    id: "tx-f38b299e0ad7",
    sender: "0x7aEb7B6bB31b34F3b9C40aBC1AbCEE8E422e5a1b",
    recipient: "0xCertVerificationContractAddress",
    certId: alexId,
    certHash: alexHash,
    studentName: "Alex Morgan",
    course: "M.S. in Computer Science (Cryptography)",
    issueDate: "2026-04-12",
    gpa: "3.95 / 4.00",
    txHash: "0x8fa1442facded9a9e42ac5687ab8c90fe7ea8efb822da4efee094df8213600ab",
    timestamp: 1774929600000, // May 13, 2026
    signature: "3045022100e47da69af3ba32338cbafeef832decde42aefdc8402206aa1e16f73456bbbcde9124a9cb54f9a",
    gasUsed: 42150
  };

  const block1: Block = {
    index: 1,
    timestamp: 1774931200000,
    transactions: [tx1],
    nonce: 0,
    previousHash: genesisBlock.hash,
    difficulty: difficulty,
    hash: ""
  };

  // Mine block 1
  const target = "0".repeat(difficulty);
  block1.hash = calculateBlockHash(block1);
  while (!block1.hash.startsWith(target)) {
    block1.nonce++;
    block1.hash = calculateBlockHash(block1);
  }
  chain.push(block1);

  // Register in index
  issuedCertificates[alexId] = {
    id: alexId,
    studentName: "Alex Morgan",
    course: "M.S. in Computer Science (Cryptography)",
    issueDate: "2026-04-12",
    gpa: "3.95 / 4.00",
    issuer: "Massachusetts Institute of Technology",
    issuerAddress: "0x7aEb7B6bB31b34F3b9C40aBC1AbCEE8E422e5a1b",
    ipfsCid: "QmZ8VunvG62MPrQo2UAnfUvGvG6bUvW3kPyU8fPpHYv7uB",
    certHash: alexHash,
    blockHeight: 1,
    txHash: tx1.txHash,
    signature: tx1.signature,
    templateStyle: "academic",
    status: "active"
  };

  // 3. Sample Block 2 with Sophia Rodriguez's Certificate
  const sophiaId = "CERT-2026-0002";
  const sophiaHash = calculateCertificateHash({
    id: sophiaId,
    studentName: "Sophia Rodriguez",
    course: "B.S. in Cybersecurity & Blockchain Systems",
    issueDate: "2026-05-18",
    gpa: "3.88 / 4.00",
    issuer: "Stanford University"
  });

  const tx2: Transaction = {
    id: "tx-ea1878b30ac1",
    sender: "0x3fCe3991206dfb8C8B19D5e669e3FA77983636F2",
    recipient: "0xCertVerificationContractAddress",
    certId: sophiaId,
    certHash: sophiaHash,
    studentName: "Sophia Rodriguez",
    course: "B.S. in Cybersecurity & Blockchain Systems",
    issueDate: "2026-05-18",
    gpa: "3.88 / 4.00",
    txHash: "0x9ab12df5fa9ecfdee8a7bfceaef828d8da9eb1cb9c35d67e7bcdeae811c7fa89",
    timestamp: 1775361600000, // May 18, 2026
    signature: "3044022026ea31b9eb8046ffade812eacdef1039bb3ef78923a102201b1de717ef36d90a9bcde8e94fa7216a",
    gasUsed: 44210
  };

  const block2: Block = {
    index: 2,
    timestamp: 1775362800000,
    transactions: [tx2],
    nonce: 0,
    previousHash: block1.hash,
    difficulty: difficulty,
    hash: ""
  };

  // Mine block 2
  block2.hash = calculateBlockHash(block2);
  while (!block2.hash.startsWith(target)) {
    block2.nonce++;
    block2.hash = calculateBlockHash(block2);
  }
  chain.push(block2);

  // Register in index
  issuedCertificates[sophiaId] = {
    id: sophiaId,
    studentName: "Sophia Rodriguez",
    course: "B.S. in Cybersecurity & Blockchain Systems",
    issueDate: "2026-05-18",
    gpa: "3.88 / 4.00",
    issuer: "Stanford University",
    issuerAddress: "0x3fCe3991206dfb8C8B19D5e669e3FA77983636F2",
    ipfsCid: "QmYdC3L8fWkP8W9eB7R3H7L6qB4mC2N3P5G6K1S1T1Y7U8",
    certHash: sophiaHash,
    blockHeight: 2,
    txHash: tx2.txHash,
    signature: tx2.signature,
    templateStyle: "classic",
    status: "active"
  };
}

initializeBlockchain();

// --- LAZY INITIALIZATION OF GOOGLE GENAI CLIENT ---
let aiInstance: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is missing in Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// --- API ENDPOINTS ---

// 1. Get complete Blockchain ledger metadata
app.get("/api/blockchain", (req, res) => {
  res.json({
    chain,
    pendingTransactions,
    difficulty,
    peerNodes
  });
});

// --- DEVELOPER / MAINTAINER CONSOLE BACKEND API ---
app.get("/api/developer/config", (req, res) => {
  res.json({
    difficulty,
    consensusRules,
    peerNodes,
    pendingCount: pendingTransactions.length,
    chainLength: chain.length
  });
});

app.post("/api/developer/difficulty", (req, res) => {
  const { newDifficulty } = req.body;
  if (newDifficulty !== undefined && newDifficulty >= 0 && newDifficulty <= 6) {
    difficulty = Number(newDifficulty);
    res.json({ message: `Algorithm mining difficulty tuned to: ${difficulty}`, difficulty });
  } else {
    res.status(400).json({ error: "Invalid difficulty level. Must be between 0 (instant) and 6 (extremely hard)." });
  }
});

app.post("/api/developer/consensus", (req, res) => {
  const { rules } = req.body;
  if (rules) {
    consensusRules = { ...consensusRules, ...rules };
    res.json({ message: "Decentralized consensus validation rule policies updated!", rules: consensusRules });
  } else {
    res.status(400).json({ error: "Missing rules configuration payload." });
  }
});

app.post("/api/developer/peer-nodes/toggle", (req, res) => {
  const { nodeId, status, latency } = req.body;
  const node = peerNodes.find(n => n.id === nodeId);
  if (node) {
    if (status) node.status = status;
    if (latency !== undefined) node.latency = Number(latency);
    res.json({ message: `Node ${nodeId} parameter state shifted!`, node });
  } else {
    res.status(404).json({ error: "Peer Node node not found on local network directory." });
  }
});

app.post("/api/developer/peer-nodes/add", (req, res) => {
  const { name, location, type, status, latency } = req.body;
  if (!name || !location || !type) {
    return res.status(400).json({ error: "Required node properties missing." });
  }
  const id = "node-" + (peerNodes.length + 1);
  const newNode: PeerNode = {
    id,
    name,
    location,
    type,
    status: status || "online",
    latency: latency !== undefined ? Number(latency) : 35
  };
  peerNodes.push(newNode);
  res.json({ message: `Physically mounted new hardware node: ${newNode.name}`, node: newNode, peerNodes });
});

app.post("/api/developer/peer-nodes/remove", (req, res) => {
  const { nodeId } = req.body;
  const index = peerNodes.findIndex(n => n.id === nodeId);
  if (index !== -1) {
    const removedId = peerNodes[index].name;
    peerNodes.splice(index, 1);
    res.json({ message: `Cluster disconnected node: ${removedId}`, peerNodes });
  } else {
    res.status(404).json({ error: "Peer Node not found." });
  }
});

app.post("/api/developer/mempool/clear", (req, res) => {
  const count = pendingTransactions.length;
  // Also clean up certificate blockHeight status back to -1 from issuedCertificates map if they were pending
  pendingTransactions.forEach(tx => {
    if (issuedCertificates[tx.certId] && issuedCertificates[tx.certId].blockHeight === -1) {
      delete issuedCertificates[tx.certId];
    }
  });
  pendingTransactions = [];
  res.json({ message: `Successfully flushed ${count} pending transactions from mempool buffer.`, count: 0 });
});

app.post("/api/developer/mempool/seed", (req, res) => {
  const students = ["Grace Hopper", "Alan Turing", "Ada Lovelace", "Donald Knuth", "Dennis Ritchie"];
  const courses = ["Ph.D. in Cybernetic Networks", "B.S. in Computability Theory", "M.S. in Analytical Engines", "Ph.D. in Design of Algorithms", "B.S. in Compiler Optimizations"];
  const issuers = ["Massachusetts Institute of Technology", "Stanford University", "Global Blockchain Academy", "Stanford University", "Global Blockchain Academy"];
  
  const spawned = [];
  for (let i = 0; i < students.length; i++) {
    const studentName = students[i];
    const course = courses[i];
    const issuer = issuers[i];
    const count = Object.keys(issuedCertificates).length + 1;
    const padding = String(count).padStart(4, "0");
    const certId = `CERT-2026-${padding}`;
    const certHash = calculateCertificateHash({
      id: certId,
      studentName,
      course,
      issueDate: "2026-05-29",
      gpa: "4.00 / 4.00",
      issuer
    });
    
    const txId = "tx-seed-" + crypto.randomBytes(4).toString("hex");
    const txHash = "0x" + crypto.randomBytes(32).toString("hex");
    const signature = "30" + crypto.randomBytes(42).toString("hex");
    
    const newTx: Transaction = {
      id: txId,
      sender: "0xDeveloperSimulateStressToolAddress",
      recipient: "0xCertVerificationContractAddress",
      certId,
      certHash,
      studentName,
      course,
      issueDate: "2026-05-29",
      gpa: "4.00 / 4.00",
      txHash,
      timestamp: Date.now(),
      signature,
      gasUsed: 41200
    };
    
    pendingTransactions.push(newTx);
    
    const ipfsCid = "QmSeed" + crypto.createHash("sha256").update(certHash).digest("base64").substring(0, 38).replace(/[^a-zA-Z0-9]/g, "x");
    issuedCertificates[certId] = {
      id: certId,
      studentName,
      course,
      issueDate: "2026-05-29",
      gpa: "4.00 / 4.00",
      issuer,
      issuerAddress: "0xDeveloperSimulateStressToolAddress",
      ipfsCid,
      certHash,
      blockHeight: -1,
      txHash,
      signature,
      templateStyle: "modern",
      status: "active"
    };
    spawned.push(certId);
  }
  res.json({ message: `Successfully spawned ${spawned.length} mock academic certificates into transaction mempool!`, count: spawned.length });
});

app.post("/api/developer/reset-ledger", (req, res) => {
  chain = [];
  pendingTransactions = [];
  issuedCertificates = {};
  difficulty = 3;
  peerNodes.length = 0;
  peerNodes.push(
    { id: "node-1", name: "Institution Node (SG-1)", location: "Singapore", status: "online", latency: 22, type: "Issuer" },
    { id: "node-2", name: "Core Ledger Validator (US-East)", location: "Virginia, USA", status: "online", latency: 110, type: "Validator" },
    { id: "node-3", name: "IPFS Gateway Node (EU-Central)", location: "Frankfurt, Germany", status: "online", latency: 85, type: "IPFS Storage" },
    { id: "node-4", name: "Public Verification Mirror (AU-1)", location: "Sydney, Australia", status: "online", latency: 68, type: "Validator" }
  );
  initializeBlockchain();
  res.json({ message: "Master blockchain database and synchronized peer nodes successfully re-genesis'd!" });
});

// 2. Retrieve all issued certificates
app.get("/api/certificates", (req, res) => {
  res.json(Object.values(issuedCertificates));
});

// 3. Search a single certificate by unique ID
app.get("/api/certificate/:id", (req, res) => {
  const code = req.params.id.trim();
  const cert = issuedCertificates[code];
  if (cert) {
    res.json(cert);
  } else {
    res.status(404).json({ error: "Certificate not found on the Blockchain ledger." });
  }
});

// 4. Form Submission: Add details to pool as a Pending Transaction
app.post("/api/blockchain/issue", (req, res) => {
  try {
    const { studentName, course, issueDate, gpa, issuer, issuerAddress, templateStyle } = req.body;

    if (!studentName || !course || !issueDate || !issuer) {
      return res.status(400).json({ error: "Required fields are missing." });
    }

    // Generate unique Certificate ID
    const count = Object.keys(issuedCertificates).length + 1;
    const padding = String(count).padStart(4, "0");
    const certId = `CERT-2026-${padding}`;

    // Recalculate signature details
    const certHash = calculateCertificateHash({
      id: certId,
      studentName,
      course,
      issueDate,
      gpa: gpa || "N/A",
      issuer
    });

    const txId = "tx-" + crypto.randomBytes(6).toString("hex");
    const txHash = "0x" + crypto.randomBytes(32).toString("hex");
    
    // Create a deterministic signature simulator
    const signature = "30" + crypto.randomBytes(42).toString("hex");

    const newTx: Transaction = {
      id: txId,
      sender: issuerAddress || "0xInstitutionSmartWalletProxy",
      recipient: "0xCertVerificationContractAddress",
      certId,
      certHash,
      studentName,
      course,
      issueDate,
      gpa: gpa || "N/A",
      txHash,
      timestamp: Date.now(),
      signature,
      gasUsed: Math.floor(Math.random() * 10000) + 38000
    };

    pendingTransactions.push(newTx);

    // Pin virtual IPFS CID (Qm + hash representation)
    const ipfsCid = "Qm" + crypto.createHash("sha256").update(certHash + Date.now()).digest("base64").substring(0, 44).replace(/[^a-zA-Z0-9]/g, "x");

    issuedCertificates[certId] = {
      id: certId,
      studentName,
      course,
      issueDate,
      gpa: gpa || "N/A",
      issuer,
      issuerAddress: issuerAddress || "0xInstitutionSmartWalletProxy",
      ipfsCid,
      certHash,
      blockHeight: -1, // Indicates pending
      txHash: txHash,
      signature,
      templateStyle: templateStyle || "classic",
      status: "active"
    };

    res.json({
      message: "Certificate submission successful! Registered in the transaction pool.",
      certId,
      transaction: newTx
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4b. Revocation Endpoint: Set certificate status to revoked and broadcast a revocation audit log transaction on-chain
app.post("/api/certificate/revoke", (req, res) => {
  try {
    const { certId } = req.body;
    if (!certId) {
      return res.status(400).json({ error: "Certificate ID is required for revocation." });
    }

    const cert = issuedCertificates[certId];
    if (!cert) {
      return res.status(404).json({ error: "Certificate not found on the simulated ledger." });
    }

    // Set memory index state to revoked
    cert.status = "revoked";

    // Create a special Revocation Transaction
    const txId = "tx-revoke-" + crypto.randomBytes(4).toString("hex");
    const txHash = "0x" + crypto.randomBytes(32).toString("hex");
    const signature = "30" + crypto.randomBytes(42).toString("hex");

    const revokeTx: Transaction = {
      id: txId,
      sender: cert.issuerAddress || "0xInstitutionSmartWalletProxy",
      recipient: "0xCertVerificationContractAddress",
      certId: cert.id,
      certHash: cert.certHash,
      studentName: `${cert.studentName} [REVOCATION EVENT]`,
      course: `REVOKED: ${cert.course}`,
      issueDate: cert.issueDate,
      gpa: cert.gpa,
      txHash: txHash,
      timestamp: Date.now(),
      signature,
      gasUsed: 21000 // Standard state mutation base limit
    };

    // Push into the queue to be permanently locked into the next mined block!
    pendingTransactions.push(revokeTx);

    res.json({
      message: `Certificate ${certId} successfully marked as REVOKED on blockchain mapping! Staged a revocation log transaction in the mempool. Please mine the block to seal this entry.`,
      cert,
      transaction: revokeTx
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Mine Block: Pull pending transactions, run hashing Proof of Work solver
app.post("/api/blockchain/mine", (req, res) => {
  try {
    if (pendingTransactions.length === 0) {
      return res.status(400).json({ error: "No pending transactions in the mempool to mine." });
    }

    const previousBlock = chain[chain.length - 1];
    const newBlockIndex = previousBlock.index + 1;

    // Capture the transactions that are being mined
    const txsToMine = [...pendingTransactions];
    
    // Clear pending txs in mempool
    pendingTransactions = [];

    const newBlock: Block = {
      index: newBlockIndex,
      timestamp: Date.now(),
      transactions: txsToMine,
      nonce: 0,
      previousHash: previousBlock.hash,
      difficulty: difficulty,
      hash: ""
    };

    // Miner loop
    const target = "0".repeat(difficulty);
    newBlock.hash = calculateBlockHash(newBlock);
    while (!newBlock.hash.startsWith(target)) {
      newBlock.nonce++;
      newBlock.hash = calculateBlockHash(newBlock);
    }

    chain.push(newBlock);

    // Update state of mined certificates
    txsToMine.forEach(tx => {
      if (issuedCertificates[tx.certId]) {
        issuedCertificates[tx.certId].blockHeight = newBlockIndex;
      }
    });

    res.json({
      message: `Block ${newBlockIndex} mined successfully!`,
      block: newBlock,
      gasReward: txsToMine.length * 0.0025 // Node validator award Gwei
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Audit System Ledger Integrity
app.post("/api/blockchain/verify-chain", (req, res) => {
  try {
    const anomalies: string[] = [];
    
    // Check all blocks in chain
    for (let i = 1; i < chain.length; i++) {
      const currentBlock = chain[i];
      const previousBlock = chain[i - 1];

      // Verification 1: Check hash signature match
      const recalculatedHash = calculateBlockHash({
        index: currentBlock.index,
        timestamp: currentBlock.timestamp,
        transactions: currentBlock.transactions,
        nonce: currentBlock.nonce,
        previousHash: currentBlock.previousHash,
        difficulty: currentBlock.difficulty
      });

      if (currentBlock.hash !== recalculatedHash) {
        anomalies.push(`Block #${currentBlock.index} hash is falsified in current storage index! Recalcularing returned: ${recalculatedHash.substring(0, 16)}...`);
      }

      // Verification 2: Check matching chain linkage pointers
      if (currentBlock.previousHash !== previousBlock.hash) {
        anomalies.push(`Broken chain linkage pointer! Block #${currentBlock.index} references previousHash: [${currentBlock.previousHash.substring(0, 10)}...] but Block #${previousBlock.index} hash is [${previousBlock.hash.substring(0, 10)}...]`);
      }
    }

    res.json({
      isValid: anomalies.length === 0,
      totalVerifiedBlocks: chain.length,
      anomalies
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Simulated Tamper Service (Educational Playground Tool!)
app.post("/api/blockchain/simulate-tamper", (req, res) => {
  try {
    const { blockIndex, transactionId, newStudentName, newCourse } = req.body;
    
    if (blockIndex === undefined || !transactionId) {
      return res.status(400).json({ error: "Block index and transaction ID are required." });
    }

    if (blockIndex <= 0 || blockIndex >= chain.length) {
      return res.status(400).json({ error: "Cannot tamper with genesis index or non-existent blocks." });
    }

    const targetedBlock = chain[blockIndex];
    const txIndex = targetedBlock.transactions.findIndex(t => t.id === transactionId);

    if (txIndex === -1) {
      return res.status(404).json({ error: "Transaction not found within block." });
    }

    // Record original data for visual alerts
    const originalName = targetedBlock.transactions[txIndex].studentName;
    const originalCourse = targetedBlock.transactions[txIndex].course;

    // Mutate transaction data *without* recalculating hashes and chain signatures!
    // This simulates writing unauthorized changes directly to local database storage (e.g. SQL hacks),
    // which immediate triggers a hash mismatch check.
    if (newStudentName) targetedBlock.transactions[txIndex].studentName = newStudentName;
    if (newCourse) targetedBlock.transactions[txIndex].course = newCourse;

    // Also tamper with the issuedCertificate tracking object to simulate local index rewrite
    const certId = targetedBlock.transactions[txIndex].certId;
    if (issuedCertificates[certId]) {
      if (newStudentName) issuedCertificates[certId].studentName = newStudentName;
      if (newCourse) issuedCertificates[certId].course = newCourse;
    }

    res.json({
      message: `Intrusion injection simulated! Modified transaction ${transactionId} in block #${blockIndex}.`,
      blockIndex,
      original: { studentName: originalName, course: originalCourse },
      mutated: { studentName: newStudentName || originalName, course: newCourse || originalCourse }
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. AI Extract Handler (Gemini API Integration)
app.post("/api/extract", async (req, res) => {
  try {
    const { fileBufferBase64, mimeType } = req.body;
    if (!fileBufferBase64) {
      return res.status(400).json({ error: "No certificate image data received." });
    }

    // Lazy load and get client
    let ai;
    try {
      ai = getGenAI();
    } catch (kErr: any) {
      return res.status(412).json({ 
        error: "Google Gemini credentials are not set in the workspace.",
        suggestKeySetup: true
      });
    }

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/png",
        data: fileBufferBase64
      }
    };

    const textPart = {
      text: "Analyze this graduation or professional achievement certificate. Extract details into valid JSON matching the schema provided. If you cannot extract a field, use 'Unknown' as the value, or make an educated guess based on keywords on the page."
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            studentName: { type: Type.STRING, description: "Name of the graduate or certificate holder" },
            course: { type: Type.STRING, description: "Title of degree, diploma, course, or certificate program completed" },
            issueDate: { type: Type.STRING, description: "Date of award/issuance (formatted as YYYY-MM-DD if recognizable, else the original text)" },
            gpa: { type: Type.STRING, description: "GPA, grade, marks or distinction if mentioned, or N/A if not found" },
            institutionName: { type: Type.STRING, description: "The issuing school, university, academy, or organization" }
          },
          required: ["studentName", "course", "issueDate", "gpa", "institutionName"]
        }
      }
    });

    const parsedData = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedData);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});


// --- INTEGRATE VITE FOR DEVELOPMENT OR SERVE BUILD FOR PRD ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`System ledger server booting...`);
    console.log(`Network nodes synchronized! Binding server to http://0.0.0.0:${PORT}`);
  });
}

startServer();
