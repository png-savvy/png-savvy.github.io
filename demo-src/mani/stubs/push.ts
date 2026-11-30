// Demo stand-in for Mani's server/push.ts (phone notifications). A static page has no server to send them from.
const demo = () => Object.assign(new Error('Notifications are switched off in this demo.'), { status: 400 });
export interface PushMessage { title: string; body: string; url?: string; tag?: string }
export const pushPublicKey = () => '';
export const pushStatus = () => ({ publicKey: '', devices: [] });
export const subscribe = () => { throw demo(); };
export function unsubscribe() {}
export function removeDevice() {}
export const sendToAll = async () => 0;
export const newTransactionsMessage = () => null;
export async function notifyNewTransactions() {}
