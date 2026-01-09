export const STORAGE_KEY = 'gemini_api_key_enc';

export const saveApiKey = (apiKey: string): void => {
  if (!apiKey) return;
  // Simple obfuscation using Base64 to prevent plain-text storage
  const encrypted = btoa(apiKey);
  localStorage.setItem(STORAGE_KEY, encrypted);
};

export const loadApiKey = (): string | null => {
  const encrypted = localStorage.getItem(STORAGE_KEY);
  if (!encrypted) return null;
  try {
    return atob(encrypted);
  } catch (e) {
    console.error('Failed to decode API key', e);
    return null;
  }
};

export const clearApiKey = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};