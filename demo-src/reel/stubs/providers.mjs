// Demo stand-in for Reel's server/providers.mjs, which looks titles up on Rotten Tomatoes, Wikidata, TMDB and OMDb.
// The demo's catalog is made up, so there is nothing to look up: every outside source reports "off".
export const sourcesEnabled = () => ({ rt: false, omdb: false, tmdb: false, csm: false, va: false });
export const rtStatus = () => ({ blocked: false });
export const vaStatus = () => ({ blocked: false, titles: 0, updated: null });
export async function enrich() {}
export async function vaDetail() {}
export async function wikidataBatch() {}
export const testKey = async () => ({ ok: false, error: 'Outside sources are switched off in this demo.' });
