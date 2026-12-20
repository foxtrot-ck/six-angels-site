// Test helpers: an Ed25519 key that signs documents the way a worker's client does (gateway README "Signatures").
import { b64url } from '@/lib/directory/encoding';
import { fingerprintOf, signingInput, type SignatureMeta } from '@/lib/directory/signing';

export interface TestSigner {
  sign(purpose: string, document: unknown, signedAt?: string): Promise<SignatureMeta>;
}

export async function createSigner(): Promise<TestSigner> {
  const pair = (await crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const publicKey = b64url(raw);
  const fingerprint = await fingerprintOf(raw);
  return {
    async sign(purpose, document, signedAt = '2026-11-10T12:00:00.000Z') {
      const signature = await crypto.subtle.sign({ name: 'Ed25519' }, pair.privateKey, signingInput(purpose, publicKey, signedAt, document));
      return { algorithm: 'Ed25519', canonicalization: 'RFC-8785-JCS', purpose, publicKey, fingerprint, signedAt, signature: b64url(new Uint8Array(signature)) };
    },
  };
}
