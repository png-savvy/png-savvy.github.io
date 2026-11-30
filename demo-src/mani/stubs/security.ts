// Demo stand-in for Mani's server/security.ts. The demo has no password, sessions or secrets: every visitor is
// "signed in" to their own throwaway sample budget that lives in the browser tab.
const demo = (what: string) => Object.assign(new Error(`${what} is switched off in this demo.`), { status: 400 });

export const MAX_PASSWORD_LENGTH = 1024;
export const encrypt = (plain: string) => plain;
export const decrypt = (blob: string) => blob;
export const hashPassword = async () => 'demo';
export const verifyPassword = async () => { throw demo('Changing security settings'); };
export const isSetUp = () => true;
export const setPassword = async () => { throw demo('Changing the password'); };
export const setupCode = () => null;
export const setupCodeMatches = () => false;
export function createSession() {}
export function destroySession() {}
export function revokeOtherSessions() {}
export const isAuthed = () => true;
export const requireAuth = (_req: unknown, _res: unknown, next: () => void) => next();
export const loginAllowed = () => true;
export class LoginBusyError extends Error {}
export const checkLoginPassword = async () => true;
export const loginThrottleMs = () => 0;
export function recordLoginFailure() {}
export function clearLoginFailures() {}
export const csrfGuard = (_req: unknown, _res: unknown, next: () => void) => next();
