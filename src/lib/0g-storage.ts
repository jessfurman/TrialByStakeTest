/**
 * 0G Storage integration for Trial by Stake proof file uploads.
 * Uses @0glabs/0g-ts-sdk. See https://docs.0g.ai/ai-context and
 * https://docs.0g.ai/developer-hub/building-on-0g/storage/sdk
 *
 * Network endpoints (from docs.0g.ai):
 * - Testnet (Galileo): RPC https://evmrpc-testnet.0g.ai, Indexer https://indexer-storage-testnet-turbo.0g.ai
 * - Mainnet (Aristotle): RPC https://evmrpc.0g.ai, Indexer https://indexer-storage-turbo.0g.ai
 */

import { ZgFile, Indexer } from "@0glabs/0g-ts-sdk";
import type { Signer } from "ethers";

export const OG_NETWORK = {
  testnet: {
    rpc: "https://evmrpc-testnet.0g.ai",
    indexer: "https://indexer-storage-testnet-turbo.0g.ai",
    chainId: 16602,
  },
  mainnet: {
    rpc: "https://evmrpc.0g.ai",
    indexer: "https://indexer-storage-turbo.0g.ai",
    chainId: 16661,
  },
} as const;

export type OgNetwork = keyof typeof OG_NETWORK;

export interface UploadProofResult {
  rootHash: string;
  txHash: string;
}

export interface UploadProofOptions {
  network?: OgNetwork;
  rpcUrl?: string;
  indexerUrl?: string;
}

/**
 * Upload a proof file from a file path (Node.js / backend).
 * Use this when you have a filesystem path (e.g. server or script).
 */
export async function uploadProofFromPath(
  signer: Signer,
  filePath: string,
  options: UploadProofOptions = {}
): Promise<UploadProofResult> {
  const rpcUrl = options.rpcUrl ?? OG_NETWORK[options.network ?? "testnet"].rpc;
  const indexerUrl = options.indexerUrl ?? OG_NETWORK[options.network ?? "testnet"].indexer;

  const indexer = new Indexer(indexerUrl);
  const file = await ZgFile.fromFilePath(filePath);

  try {
    const [tree, treeErr] = await file.merkleTree();
    if (treeErr !== null) {
      throw new Error(`Merkle tree error: ${treeErr}`);
    }
    const rootHash = tree?.rootHash() ?? "";
    if (!rootHash) throw new Error("Failed to get root hash");

    const [tx, uploadErr] = await indexer.upload(file, rpcUrl, signer);
    if (uploadErr !== null) {
      throw new Error(`Upload error: ${uploadErr}`);
    }

    return { rootHash, txHash: tx ?? "" };
  } finally {
    await file.close();
  }
}

/**
 * Upload a proof file from a browser File (e.g. from an input[type=file]).
 * Uses the SDK's Blob from @0glabs/0g-ts-sdk/browser (see SDK docs for Vite polyfills).
 */
export async function uploadProofFile(
  signer: Signer,
  file: File,
  options: UploadProofOptions = {}
): Promise<UploadProofResult> {
  const rpcUrl = options.rpcUrl ?? OG_NETWORK[options.network ?? "testnet"].rpc;
  const indexerUrl = options.indexerUrl ?? OG_NETWORK[options.network ?? "testnet"].indexer;

  const arrayBuffer = await file.arrayBuffer();
  const blob = new Uint8Array(arrayBuffer);

  const { Blob: ZgBlob } = await import("@0glabs/0g-ts-sdk/browser");
  const indexer = new Indexer(indexerUrl);
  const zgFile = new ZgBlob(blob);

  try {
    const [tree, treeErr] = await zgFile.merkleTree();
    if (treeErr !== null) {
      throw new Error(`Merkle tree error: ${treeErr}`);
    }
    const rootHash = tree?.rootHash() ?? "";
    if (!rootHash) throw new Error("Failed to get root hash");

    const [tx, uploadErr] = await indexer.upload(zgFile, rpcUrl, signer);
    if (uploadErr !== null) {
      throw new Error(`Upload error: ${uploadErr}`);
    }

    return { rootHash, txHash: tx ?? "" };
  } finally {
    await zgFile.close();
  }
}

/**
 * Download a proof file by root hash (e.g. for verification).
 * @param rootHash - Merkle root hash returned from upload
 * @param outputPath - Path to write the file (Node.js)
 * @param withProof - Verify Merkle proof on download (recommended: true)
 */
export async function downloadProof(
  rootHash: string,
  outputPath: string,
  withProof: boolean = true,
  options: UploadProofOptions = {}
): Promise<void> {
  const indexerUrl = options.indexerUrl ?? OG_NETWORK[options.network ?? "testnet"].indexer;
  const indexer = new Indexer(indexerUrl);
  const err = await indexer.download(rootHash, outputPath, withProof);
  if (err !== null) {
    throw new Error(`Download error: ${err}`);
  }
}
