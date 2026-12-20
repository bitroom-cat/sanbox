import { MOCK_USER } from '@/lib/sandbox-mock-data';

export interface SandboxAuth {
  currentUser: typeof MOCK_USER | null;
}

export function getFirebaseApp() {
  return { name: 'meridian-sandbox' };
}

export function getFirebaseAuth(): SandboxAuth {
  return { currentUser: MOCK_USER };
}
