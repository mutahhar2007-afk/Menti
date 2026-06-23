/* ==========================================================================
   MENTI — cloud.js
   Optional Supabase backend: email/password auth + per-user state sync.
   Everything is defensive: if the network/CDN/Supabase is unavailable, every
   function fails softly and the app keeps working in offline (localStorage) mode.
   The publishable key below is safe to ship in client code — row-level security
   on the server is what actually protects each user's data.
   ========================================================================== */

const SUPABASE_URL = 'https://knifsnlegyuuuiyuwavy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_JeEYmmnK5FPB1CywAfTNJg_Vvp_s1gP';
const TABLE = 'menti_state';

let client = null;
let ready = false;

export const isCloudReady = () => ready;
export const getClient = () => client;

/** Lazy-load the Supabase client from a CDN. Returns the client or null. */
export async function initCloud() {
    if (client) return client;
    try {
        const mod = await import('https://esm.sh/@supabase/supabase-js@2');
        client = mod.createClient(SUPABASE_URL, SUPABASE_KEY, {
            auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
        ready = true;
        return client;
    } catch (e) {
        console.warn('Supabase unavailable — Menti is running in offline mode.', e);
        ready = false;
        return null;
    }
}

export async function getUser() {
    if (!client) return null;
    try {
        const { data } = await client.auth.getUser();
        return data && data.user ? data.user : null;
    } catch { return null; }
}

export function onAuthChange(cb) {
    if (!client) return;
    try { client.auth.onAuthStateChange((_event, session) => cb(session)); }
    catch (e) { console.warn(e); }
}

export async function signUp(email, password) {
    if (!client) return { ok: false, message: 'Cloud not available right now.' };
    try {
        const { data, error } = await client.auth.signUp({ email, password });
        if (error) return { ok: false, message: error.message };
        // If email confirmation is enabled, there is no session yet.
        return { ok: true, user: data.user, needsConfirm: !data.session };
    } catch (e) { return { ok: false, message: e.message || 'Sign up failed.' }; }
}

export async function signIn(email, password) {
    if (!client) return { ok: false, message: 'Cloud not available right now.' };
    try {
        const { data, error } = await client.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, message: error.message };
        return { ok: true, user: data.user };
    } catch (e) { return { ok: false, message: e.message || 'Sign in failed.' }; }
}

export async function signInWithGoogle() {
    if (!client) return { ok: false, message: 'Cloud not available right now.' };
    try {
        const { error } = await client.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: location.origin + location.pathname }
        });
        if (error) return { ok: false, message: error.message };
        return { ok: true };
    } catch (e) { return { ok: false, message: e.message || 'Google sign-in failed.' }; }
}

export async function signOut() {
    if (!client) return;
    try { await client.auth.signOut(); } catch (e) { console.warn(e); }
}

/** Read this user's saved state JSON from the cloud (or null). */
export async function pullState() {
    if (!client) return null;
    try {
        const user = await getUser();
        if (!user) return null;
        const { data, error } = await client
            .from(TABLE).select('data').eq('user_id', user.id).maybeSingle();
        if (error) { console.warn('pullState', error.message); return null; }
        return data ? data.data : null;
    } catch (e) { console.warn(e); return null; }
}

/** Save this user's state JSON to the cloud. Strips local-only auth secrets. */
export async function pushState(state) {
    if (!client) return false;
    try {
        const user = await getUser();
        if (!user) return false;
        const clean = { ...state };
        delete clean.account; // never sync local password hashes to the cloud
        const { error } = await client
            .from(TABLE).upsert({ user_id: user.id, data: clean }, { onConflict: 'user_id' });
        if (error) { console.warn('pushState', error.message); return false; }
        return true;
    } catch (e) { console.warn(e); return false; }
}
