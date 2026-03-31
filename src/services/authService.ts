declare const __AUTH_USERNAME__: string;
declare const __AUTH_PASSWORD_HASH__: string;
declare const __AUTH_ENABLED__: boolean;

function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  return crypto.subtle.digest('SHA-256', msgBuffer).then((hashBuffer) => {
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  });
}

export function isAuthEnabled(): boolean {
  return __AUTH_ENABLED__;
}

export async function verifyCredentials(username: string, password: string): Promise<boolean> {
  if (!__AUTH_ENABLED__) return true;

  const inputHash = await sha256(password);
  return username === __AUTH_USERNAME__ && inputHash === __AUTH_PASSWORD_HASH__;
}
