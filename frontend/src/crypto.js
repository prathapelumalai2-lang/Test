/**
 * crypto.js
 * Implements the Web Crypto API for RSA and AES encryption/decryption.
 * Note: Keys are intentionally kept in state/memory rather than localStorage.
 */

export async function generateRSAKeyPair() {
  const keyPair = await window.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );
  return keyPair;
}

export async function exportRSAPublicKey(publicKey) {
  const exported = await window.crypto.subtle.exportKey("spki", publicKey);
  const exportedAsString = String.fromCharCode.apply(null, new Uint8Array(exported));
  const exportedAsBase64 = window.btoa(exportedAsString);
  return exportedAsBase64;
}

export async function decryptAESKeyWithRSA(privateKey, encryptedAESKeyBase64) {
  const encryptedBytes = Uint8Array.from(atob(encryptedAESKeyBase64), c => c.charCodeAt(0));
  const decryptedBytes = await window.crypto.subtle.decrypt(
    {
      name: "RSA-OAEP",
    },
    privateKey,
    encryptedBytes
  );
  
  // Import the decrypted bytes as an AES-GCM key
  const aesKey = await window.crypto.subtle.importKey(
    "raw",
    decryptedBytes,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
  return aesKey;
}

export async function encryptMessageAES(aesKey, plaintext) {
  const encoder = new TextEncoder();
  const data = encoder.encode(plaintext);
  const iv = window.crypto.getRandomValues(new Uint8Array(16)); // 16 byte nonce for Python GCM compatibility typically

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    aesKey,
    data
  );

  // The output of encrypt is the ciphertext + auth tag.
  // Python's AES.MODE_GCM expects: nonce + auth_tag + ciphertext, or nonce + ciphertext + auth_tag depending on the code.
  // In views.py we did: base64( nonce(16) + tag(16) + ciphertext )
  // WebCrypto AES-GCM appends the 16-byte tag to the ciphertext: [ciphertext | tag]
  // We need to re-arrange this to match backend: nonce + tag + ciphertext
  const encryptedBytes = new Uint8Array(encryptedBuffer);
  const ciphertext = encryptedBytes.slice(0, encryptedBytes.length - 16);
  const tag = encryptedBytes.slice(encryptedBytes.length - 16);

  const payload = new Uint8Array(iv.length + tag.length + ciphertext.length);
  payload.set(iv, 0);
  payload.set(tag, iv.length);
  payload.set(ciphertext, iv.length + tag.length);

  return btoa(String.fromCharCode.apply(null, payload));
}

export async function decryptMessageAES(aesKey, payloadBase64) {
  const payload = Uint8Array.from(atob(payloadBase64), c => c.charCodeAt(0));
  
  const iv = payload.slice(0, 16);
  const tag = payload.slice(16, 32);
  const ciphertext = payload.slice(32);
  
  // WebCrypto expects: [ciphertext | tag]
  const encryptedData = new Uint8Array(ciphertext.length + tag.length);
  encryptedData.set(ciphertext, 0);
  encryptedData.set(tag, ciphertext.length);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    aesKey,
    encryptedData
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}
