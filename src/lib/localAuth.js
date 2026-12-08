const accountsKey = "toownspace-accounts";
const sessionKey = "toownspace-session";
const iterations = 120000;

const encodeBase64 = (bytes) => {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return window.btoa(binary);
};

const decodeBase64 = (value) => Uint8Array.from(window.atob(value), (character) => character.charCodeAt(0));

const readAccounts = () => {
  const stored = window.localStorage.getItem(accountsKey);
  if (!stored) return [];
  try {
    const accounts = JSON.parse(stored);
    if (!Array.isArray(accounts)) throw new Error("Saved accounts have an invalid format.");
    return accounts;
  } catch {
    window.localStorage.removeItem(accountsKey);
    window.localStorage.removeItem(sessionKey);
    throw new Error("Saved account data was invalid and has been reset.");
  }
};

const derivePasswordHash = async (password, salt) => {
  if (!window.crypto?.subtle) {
    throw new Error("Secure password storage is unavailable here. Open the app on localhost or a HTTPS Vercel deployment.");
  }
  const key = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const hash = await window.crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256,
  );
  return encodeBase64(new Uint8Array(hash));
};

export const getLocalSession = () => {
  const email = window.localStorage.getItem(sessionKey);
  if (!email) return "";
  const account = readAccounts().find((item) => item.email === email);
  if (!account) {
    window.localStorage.removeItem(sessionKey);
    return "";
  }
  return { name: account.name, email: account.email };
};

export const createLocalAccount = async ({ name, email, password }) => {
  const accounts = readAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  if (accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error("An account with this email already exists. Sign in instead.");
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const account = {
    name: name.trim(),
    email: normalizedEmail,
    salt: encodeBase64(salt),
    passwordHash: await derivePasswordHash(password, salt),
  };
  window.localStorage.setItem(accountsKey, JSON.stringify([...accounts, account]));
  window.localStorage.setItem(sessionKey, normalizedEmail);
  return { name: account.name, email: account.email };
};

export const signInLocalAccount = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();
  const account = readAccounts().find((item) => item.email === normalizedEmail);
  if (!account) throw new Error("No account found for that email. Create an account first.");
  const passwordHash = await derivePasswordHash(password, decodeBase64(account.salt));
  if (passwordHash !== account.passwordHash) throw new Error("That password does not match this account.");
  window.localStorage.setItem(sessionKey, normalizedEmail);
  return { name: account.name, email: account.email };
};

export const signOutLocalAccount = () => {
  window.localStorage.removeItem(sessionKey);
};
