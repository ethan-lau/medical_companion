import * as fc from 'fast-check';
import { encrypt, decrypt, isEncrypted } from './encryption';

describe('Property 14: Sensitive Data Encryption', () => {
  it('should decrypt to original value for any string', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (originalText) => {
        const encrypted = encrypt(originalText);
        expect(encrypted).not.toBe(originalText);
        expect(isEncrypted(encrypted)).toBe(true);
        const decrypted = decrypt(encrypted);
        expect(decrypted).toBe(originalText);
      }),
      { numRuns: 100 }
    );
  });

  it('should produce different ciphertext for same plaintext', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (text) => {
        const encrypted1 = encrypt(text);
        const encrypted2 = encrypt(text);
        expect(encrypted1).not.toBe(encrypted2);
        expect(decrypt(encrypted1)).toBe(text);
        expect(decrypt(encrypted2)).toBe(text);
      }),
      { numRuns: 100 }
    );
  });

  it('should always contain IV separator', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 100 }), (text) => {
        const encrypted = encrypt(text);
        expect(encrypted.split(':').length).toBe(2);
        expect(isEncrypted(encrypted)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});
