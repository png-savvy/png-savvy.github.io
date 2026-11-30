// Demo stand-in for Mani's server/totp.ts (two-step login). Nothing to protect in the demo, so it stays off.
const demo = () => Object.assign(new Error('Two-step login is switched off in this demo.'), { status: 400 });
export const totpCode = () => '000000';
export const twoFactorEnabled = () => false;
export const recoveryCodesLeft = () => 0;
export const beginSetup = (): { secret: string; uri: string } => { throw demo(); };
export const confirmSetup = (): string[] | null => { throw demo(); };
export const regenerateRecoveryCodes = (): string[] => { throw demo(); };
export const disableTwoFactor = () => { throw demo(); };
export const codeLockMinutes = () => 0;
export const codeAttemptsBlocked = () => false;
export const verifySecondFactor = () => ({ ok: true });
