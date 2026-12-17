// Gas model for BEP-736 post-quantum signature verification on BNB Smart Chain.
//
// Sources (both primary):
//   BEP-736 — precompile addresses, input sizes, fixed verification gas
//   BEP-496 — EIP-7623 calldata pricing, status "Enabled" on BSC
//
// Everything here is arithmetic over published constants. No chain calls.

/** EIP-7623 / BEP-496 constants. */
export const STANDARD_TOKEN_COST = 4;
export const TOTAL_COST_FLOOR_PER_TOKEN = 10;
export const TX_BASE_GAS = 21_000;

export type SchemeId = "mldsa65" | "slhdsa" | "ecdsa";

export interface Scheme {
  id: SchemeId;
  name: string;
  full: string;
  address: string;
  /** Precompile fixed gas, per BEP-736 section 4.4. */
  verifyGas: number;
  publicKeyBytes: number;
  messageBytes: number;
  signatureBytes: number;
  /** Total precompile input = pk || msg || sig, per BEP-736 section 4.2. */
  inputBytes: number;
  postQuantum: boolean;
  note: string;
}

export const SCHEMES: Scheme[] = [
  {
    id: "mldsa65",
    name: "ML-DSA-65",
    full: "ML-DSA-65 (FIPS 204)",
    address: "0x71",
    verifyGas: 9_000,
    publicKeyBytes: 1_952,
    messageBytes: 32,
    signatureBytes: 3_309,
    inputBytes: 5_293,
    postQuantum: true,
    note: "Lattice-based. NIST security category 3.",
  },
  {
    id: "slhdsa",
    name: "SLH-DSA",
    full: "SLH-DSA-SHA2-128s (FIPS 205)",
    address: "0x72",
    verifyGas: 30_000,
    publicKeyBytes: 32,
    messageBytes: 32,
    signatureBytes: 7_856,
    inputBytes: 7_920,
    postQuantum: true,
    note: "Stateless hash-based. NIST security category 1.",
  },
  {
    id: "ecdsa",
    name: "ECDSA",
    full: "ECDSA secp256k1 (ecrecover)",
    address: "0x01",
    verifyGas: 3_000,
    publicKeyBytes: 0,
    messageBytes: 32,
    signatureBytes: 65,
    inputBytes: 65,
    postQuantum: false,
    note: "What BSC accounts use today. Shown for comparison.",
  },
];

export function getScheme(id: SchemeId): Scheme {
  const s = SCHEMES.find((x) => x.id === id);
  if (!s) throw new Error("unknown scheme: " + id);
  return s;
}

export interface GasBreakdown {
  /** Calldata bytes attributable to the signature payload. */
  payloadBytes: number;
  tokens: number;
  /** 4 * tokens — the pre-EIP-7623 calldata price. */
  standardCalldataGas: number;
  /** Execution gas, including the precompile's fixed cost. */
  executionGas: number;
  /** 10 * tokens — the floor, which ignores execution entirely. */
  floorGas: number;
  /** True when the floor exceeds the standard path and therefore sets the price. */
  floorBinds: boolean;
  /** max(standard + execution, floor) — the cost above the 21k base. */
  marginalGas: number;
  /** 21,000 + marginalGas. */
  totalGas: number;
  /** Execution gas at which the floor stops binding. */
  floorEscapeExecutionGas: number;
  /** The precompile's fixed fee as a share of marginalGas. */
  verifyShareOfMarginal: number;
}

export interface ComputeInput {
  scheme: Scheme;
  /** Non-signature execution gas: your contract's own work. */
  otherExecutionGas: number;
  /** Fraction of payload bytes that are zero. Signatures are ~random, so ~1/256. */
  zeroByteRatio?: number;
  /** Extra calldata beyond the signature payload (ABI wrapper, selector, etc.). */
  overheadBytes?: number;
}

export function computeGas({
  scheme,
  otherExecutionGas,
  zeroByteRatio = 1 / 256,
  overheadBytes = 0,
}: ComputeInput): GasBreakdown {
  const payloadBytes = scheme.inputBytes + overheadBytes;
  const zeroBytes = Math.round(payloadBytes * zeroByteRatio);
  const nonZeroBytes = payloadBytes - zeroBytes;

  const tokens = zeroBytes + nonZeroBytes * 4;
  const standardCalldataGas = STANDARD_TOKEN_COST * tokens;
  const floorGas = TOTAL_COST_FLOOR_PER_TOKEN * tokens;

  // Memory expansion for copying the input into memory before STATICCALL.
  const words = Math.ceil(payloadBytes / 32);
  const memoryGas = 3 * words + Math.floor((words * words) / 512);

  const executionGas = scheme.verifyGas + memoryGas + otherExecutionGas;

  const standardPath = standardCalldataGas + executionGas;
  const floorBinds = floorGas > standardPath;
  const marginalGas = Math.max(standardPath, floorGas);

  return {
    payloadBytes,
    tokens,
    standardCalldataGas,
    executionGas,
    floorGas,
    floorBinds,
    marginalGas,
    totalGas: TX_BASE_GAS + marginalGas,
    floorEscapeExecutionGas: Math.max(0, floorGas - standardCalldataGas),
    verifyShareOfMarginal: scheme.verifyGas / marginalGas,
  };
}

/** Transaction fee in BNB. gasPrice is in gwei. */
export function feeInBnb(totalGas: number, gasPriceGwei: number): number {
  return (totalGas * gasPriceGwei) / 1e9;
}

export function formatGas(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function formatUsd(n: number): string {
  if (n < 0.01) return "$" + n.toFixed(4);
  return "$" + n.toFixed(2);
}
