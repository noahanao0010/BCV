export interface Transaction {
  id: string;
  sender: string;       // Issuer's public address (e.g., 0x4a8b...)
  recipient: string;    // Contract address (e.g., 0xCertContract)
  certId: string;
  certHash: string;     // Cryptographic hash of full certificate content
  studentName: string;
  course: string;
  issueDate: string;
  gpa: string;
  txHash: string;
  timestamp: number;
  signature: string;    // Elliptic curve signature signature simulator
  gasUsed: number;
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  nonce: number;
  hash: string;
  previousHash: string;
  difficulty: number;
}

export interface PeerNode {
  id: string;
  name: string;
  location: string;
  status: 'online' | 'syncing' | 'offline';
  latency: number;
  type: 'Issuer' | 'Validator' | 'IPFS Storage';
}

export interface Certificate {
  id: string;           // Certificate ID unique identifier (e.g. CERT-2026-XXXX)
  studentName: string;
  course: string;
  issueDate: string;
  gpa: string;
  issuer: string;       // Institution Name
  issuerAddress: string;
  ipfsCid: string;      // Simulated IPFS Content Identifier (Qm...)
  certHash: string;     // Calculated SHA-256 fingerprint
  blockHeight: number;
  txHash: string;
  signature: string;
  templateStyle: 'classic' | 'modern' | 'academic' | 'corporate';
  status: 'active' | 'revoked';
}
