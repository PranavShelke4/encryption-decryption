import CryptoJS from 'crypto-js';

const MAGIC_HEADER = "VALID";
const HEADER_LENGTH = MAGIC_HEADER.length;

const wordArrayToBuffer = (wordArray) => {
  return Buffer.from(wordArray.toString(CryptoJS.enc.Latin1), 'latin1');
};

export const encryptFile = async (fileBuffer, password) => {
  // Add magic header for validation
  const headerBuffer = Buffer.from(MAGIC_HEADER, 'utf8');
  const dataToEncrypt = Buffer.concat([headerBuffer, fileBuffer]);

  const salt = CryptoJS.lib.WordArray.random(128/8);
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256/32,
    iterations: 1000
  });

  const iv = CryptoJS.lib.WordArray.random(128/8);
  const encrypted = CryptoJS.AES.encrypt(
    CryptoJS.lib.WordArray.create(dataToEncrypt),
    key,
    { iv, padding: CryptoJS.pad.Pkcs7, mode: CryptoJS.mode.CBC }
  );

  return Buffer.concat([
    wordArrayToBuffer(salt),
    wordArrayToBuffer(iv),
    wordArrayToBuffer(encrypted.ciphertext)
  ]);
};

export const decryptFile = async (encryptedBuffer, password) => {
  const salt = encryptedBuffer.slice(0, 16);
  const iv = encryptedBuffer.slice(16, 32);
  const ciphertext = encryptedBuffer.slice(32);

  const saltWA = CryptoJS.lib.WordArray.create(salt);
  const ivWA = CryptoJS.lib.WordArray.create(iv);
  const ciphertextWA = CryptoJS.lib.WordArray.create(ciphertext);

  const key = CryptoJS.PBKDF2(password, saltWA, {
    keySize: 256/32,
    iterations: 1000
  });

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: ciphertextWA },
    key,
    { iv: ivWA, padding: CryptoJS.pad.Pkcs7, mode: CryptoJS.mode.CBC }
  );

  const decryptedBuffer = Buffer.from(decrypted.toString(CryptoJS.enc.Latin1), 'latin1');
  
  // Verify magic header
  const header = decryptedBuffer.slice(0, HEADER_LENGTH).toString('utf8');
  if (header !== MAGIC_HEADER) {
    throw new Error("Invalid password or corrupted file");
  }

  return decryptedBuffer.slice(HEADER_LENGTH);
};