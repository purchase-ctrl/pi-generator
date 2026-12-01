/* ===================== Sunshine PI Desk — shared logic ===================== */

const COMPANIES = {
  cosmetic: {
    key: 'cosmetic',
    label: 'Sunshine Cosmetic Pvt. Ltd.',
    short: 'Cosmetic',
    prefix: 'SC',
    address: 'Plot No. 21, Sector-53, Phase V, HSIIDC Industrial Area, Kundli, Sonepat - 131028.',
    phone: '+91-9810062307',
    email: 'sunshinecosmeticspvtltd@gmail.com',
    bank: {
      bankName: 'ICICI Bank',
      accountHolder: 'Sunshine Cosmetics Pvt. Ltd.',
      accountNumber: '03305006575',
      ifsc: 'ICIC0000331',
      branch: 'Ashok Vihar Phase 2, New Delhi'
    }
  },
  industries: {
    key: 'industries',
    label: 'Sunshine Industries',
    short: 'Industries',
    prefix: 'SI',
    address: 'Plot No. 3 & 4, HPSIDC Extension, Industrial Area Baddi, District Solan, Himachal Pradesh - 173205.',
    phone: '+91-9212284070 / 011-27375114',
    email: 'marketing@sunshineind.in',
    website: 'www.sunshineind.in',
    tagline: 'Leading Private Label Cosmetics Manufacturers, Committed To Quality, Committed To You',
    bank: {
      bankName: 'Kotak Mahindra Bank Ltd.',
      accountHolder: 'Sunshine Industries',
      accountNumber: '1213262636',
      ifsc: 'KKBK0000215',
      branch: 'Ashok Vihar Phase 2, New Delhi'
    }
  },
  dyana: {
    key: 'dyana',
    label: 'Dyana International',
    short: 'Dyana',
    prefix: 'DI',
    address: 'B-46/4, Wazirpur Industrial Area, Delhi-110052, (India)',
    phone: '011-27375114',
    email: 'dyanaint@gmail.com',
    website: 'www.dyanainternational.com',
    bank: {
      bankName: 'Kotak Mahindra Bank Ltd.',
      accountHolder: 'Dyana International Beauty Products',
      accountNumber: '3511579867',
      ifsc: 'KKBK0000215',
      branch: 'Ashok Vihar, Delhi'
    }
  }
};

/* ---------------- Terms & Conditions presets ---------------- */
const TC_VERSIONS = {
  v1: `1. The Prices are for the items as per the sampled quality.

2. Approval charges: Rs. 7000/- per product per variant.

3. Payment: 50% advance at the time of order confirmation. 50% pre-dispatch.

4. Taxes & duties: Extra as applicable.

5. Freight: Extra as per actual transit costs.

6. Dispatch: Within 45 days of receiving the Purchase Order with advance along with the signed agreement, copies of GSTIN no., PAN Card, Trademark & artwork/s (or receipt of Containers, Labels & Cartons, whichever is later).

7. Storage Policy: In case any packaging is required to be made or developed in excess of the aforesaid quantities, the same shall be stored at the vendor's warehouse but payment of the same shall be done upon delivery verification.

8. Artworks: All artwork and plate-related development charges are extra.

9. PPS (Pre Production Sample): Upon receiving the signed PPS from the client, we will promptly initiate the filling process. This step is crucial to ensuring the highest quality standards. Your timely approval enables efficient manufacturing execution.

10. Monocarton: We will transmit a digital dummy file layout for confirmation. Once approved, final print execution begins. Your feedback is vital to achieving standard color accuracy.

11. Jurisdiction: All disputes are subject to Solan (Himachal Pradesh) jurisdiction only.`,
  v2: `1. The Prices are for the items as per the sampled quality.

2. Approval charges: Rs. 7000/- per product per variant.

3. Payment: As per mutually agreed terms.

4. Taxes & duties: Extra as applicable.

5. Freight: Extra as per actual transit costs.

6. Dispatch: Within 45 days of receiving the Purchase Order with advance along with the signed agreement, copies of GSTIN no., PAN Card, Trademark & artwork/s (or receipt of Containers, Labels & Cartons, whichever is later).

7. Storage Policy: In case any packaging is required to be made or developed in excess of the aforesaid quantities, the same shall be stored at the vendor's warehouse but payment of the same shall be borne by the customer/buyer.

8. Artworks: All artwork and plate-related development charges are extra.

9. PPS (Pre Production Sample): Upon receiving the signed PPS from the client, we will promptly initiate the filling process. This step is crucial to ensuring the highest quality standards. Your timely approval enables efficient manufacturing execution.

10. Monocarton (Secondary Packaging): We will transmit a digital dummy file layout for confirmation. Once approved, final print execution begins.

11. Jurisdiction: All disputes are subject to Solan (Himachal Pradesh) jurisdiction only.`
};

/* ---------------- Formatting helpers (no storage, safe to use anywhere) ---------------- */
function computeTotals(items, taxPct){
  const rate = Number(taxPct)||0;
  const subtotal = items.reduce((s,i)=> s + (Number(i.qty)||0) * (Number(i.price)||0), 0);
  const tax = subtotal * rate / 100;
  const grandTotal = subtotal + tax;
  let advanceWithoutGST = 0, advanceWithGST = 0;
  items.forEach(i=>{
    const amt = (Number(i.qty)||0) * (Number(i.price)||0);
    const base = amt * (Number(i.advancePct)||0) / 100;
    if(i.advanceGST === 'with'){ advanceWithGST += base * (1 + rate/100); }
    else { advanceWithoutGST += base; }
  });
  const advanceTotal = advanceWithoutGST + advanceWithGST;
  const balanceDue = grandTotal - advanceTotal;
  return { subtotal, tax, grandTotal, advanceWithoutGST, advanceWithGST, advanceTotal, balanceDue };
}
function fmtMoney(n){
  return (Number(n)||0).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:2});
}
/* Same as fmtMoney but keeps up to 4 decimal places — used for per-unit
   price, so a precise rate like 0.295 isn't silently rounded away. */
function fmtPrice(n){
  return (Number(n)||0).toLocaleString('en-IN', {minimumFractionDigits:2, maximumFractionDigits:4});
}
function fmtDate(iso){
  if(!iso) return '—';
  const d = new Date(iso+'T00:00:00');
  if(isNaN(d)) return '—';
  return d.toLocaleDateString('en-GB', {day:'2-digit', month:'2-digit', year:'numeric'});
}
function fmtDateTime(iso){
  if(!iso) return '—';
  const d = new Date(iso);
  if(isNaN(d)) return '—';
  return d.toLocaleDateString('en-GB', {day:'2-digit', month:'short', year:'numeric'}) + ', ' +
         d.toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
}
function escHtml(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function qs(name){ return new URLSearchParams(location.search).get(name); }

/* ===================== Supabase client + auth ===================== */
/* SUPABASE_URL / SUPABASE_ANON_KEY come from supabase-config.js, loaded before this file. */
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function getSession(){
  const { data } = await sb.auth.getSession();
  return data.session;
}
/* Call at the top of any protected page. Redirects to login.html if not signed in.
   Returns the session (with .user) if signed in. */
async function requireAuth(){
  const session = await getSession();
  if(!session){
    location.href = 'login.html';
    return null;
  }
  return session;
}
function getDisplayName(session){
  return (session.user.user_metadata && session.user.user_metadata.full_name) || session.user.email;
}
async function logout(){
  await sb.auth.signOut();
  location.href = 'login.html';
}

/* ===================== PI storage (Supabase table: public.pis, protected by Row Level Security) ===================== */

function rowToRecord(row){
  return {
    id: row.id,
    userId: row.user_id,
    company: row.company,
    piNumber: row.pi_number,
    refPO: row.ref_po || '',
    buyerName: row.buyer_name,
    brandName: row.brand_name || '',
    buyerContact: row.buyer_contact || '',
    buyerPhone: row.buyer_phone || '',
    buyerEmail: row.buyer_email || '',
    buyerGST: row.buyer_gst || '',
    buyerAddress: row.buyer_address || '',
    buyerOther: row.buyer_other || '',
    piDate: row.pi_date,
    validUntil: row.valid_until,
    currency: row.currency,
    taxPct: row.tax_pct,
    tcVersion: row.tc_version || '',
    notes: row.notes || '',
    paymentTerms: row.payment_terms || '',
    piType: row.pi_type || '',
    _typeKnown: ('pi_type' in row),
    cancelledAt: row.cancelled_at || null,
    cancelledBy: row.cancelled_by || '',
    _ptKnown: ('payment_terms' in row),
    items: row.items || [],
    subtotal: row.subtotal, tax: row.tax, grandTotal: row.grand_total,
    advanceWithoutGST: row.advance_without_gst, advanceWithGST: row.advance_with_gst,
    advanceTotal: row.advance_total, balanceDue: row.balance_due,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}
function recordToRow(r){
  const row = {
    company: r.company,
    ref_po: r.refPO || null,
    buyer_name: r.buyerName,
    brand_name: r.brandName || null,
    buyer_contact: r.buyerContact || null,
    buyer_phone: r.buyerPhone || null,
    buyer_email: r.buyerEmail || null,
    buyer_gst: r.buyerGST || null,
    buyer_address: r.buyerAddress || null,
    buyer_other: r.buyerOther || null,
    pi_date: r.piDate || null,
    valid_until: r.validUntil || null,
    currency: r.currency,
    tax_pct: r.taxPct,
    tc_version: r.tcVersion || null,
    notes: r.notes || null,
    items: r.items,
    subtotal: r.subtotal, tax: r.tax, grand_total: r.grandTotal,
    advance_without_gst: r.advanceWithoutGST, advance_with_gst: r.advanceWithGST,
    advance_total: r.advanceTotal, balance_due: r.balanceDue,
    created_by: r.createdBy
  };
  // payment_terms is only sent when it has text (or the loaded row already has that column), so saving
  // keeps working even before supabase-add-payment-terms.sql has been run.
  if(r.paymentTerms || r._ptKnown) row.payment_terms = r.paymentTerms || null;
  // same idea for pi_type: only sent when set (or the loaded row already has the column)
  if(r.piType || r._typeKnown) row.pi_type = r.piType || null;
  if(r.id){
    row.id = r.id;
    row.pi_number = r.piNumber; // editing: keep the number it already has
  }
  // brand-new record: pi_number is intentionally omitted — the database
  // trigger assigns it atomically, so it can never collide or be typo'd.
  return row;
}

/* All of these rely on Supabase Row Level Security to silently scope results
   to the signed-in user's own rows — there is no client-side "which user" filter
   here on purpose, because the database itself enforces it. */

async function getLog(){
  const { data, error } = await sb.from('pis').select('*').order('created_at', {ascending:false});
  if(error){ console.error(error); return []; }
  return data.map(rowToRecord);
}
/* Shared log listing: uses the get_pi_log() Postgres function, which can see
   every PI regardless of who created it, but only returns summary columns —
   no buyer contact info, GST, items, notes, or money amounts. Only the
   creator (or an admin) sees the actual total, via the full record. */
async function getLogSummary(){
  const { data, error } = await sb.rpc('get_pi_log');
  if(error){ console.error(error); return []; }
  return data.map(row => ({
    id: row.id,
    userId: row.user_id,
    piNumber: row.pi_number,
    piDate: row.pi_date,
    company: row.company,
    buyerName: row.buyer_name,
    createdBy: row.created_by,
    cancelledAt: row.cancelled_at || null,
    piType: row.pi_type || ''
  }));
}
/* Admins can view/edit/delete any PI, not just their own. */
async function getIsAdmin(userId){
  const { data, error } = await sb.from('profiles').select('is_admin').eq('id', userId).maybeSingle();
  if(error || !data) return false;
  return !!data.is_admin;
}
/* Opens one PI. Anyone signed in may VIEW any PI: get_pi() (supabase-add-view-all.sql) returns it regardless of who
   made it. Editing / cancelling / deleting stay limited to the creator and admins by the table's own policies.
   If get_pi() is not installed yet, falls back to the old behaviour (your own PIs only; admins see all). */
async function getRecord(id){
  const viaFn = await sb.rpc('get_pi', { p_id: id });
  if(!viaFn.error){
    const row = Array.isArray(viaFn.data) ? viaFn.data[0] : viaFn.data;
    return row ? rowToRecord(row) : null;
  }
  const { data, error } = await sb.from('pis').select('*').eq('id', id).maybeSingle();
  if(error || !data) return null;
  return rowToRecord(data);
}
/* Returns the saved record (with server-assigned id/timestamps) or null on failure. */
async function upsertRecord(record){
  const row = recordToRow(record);
  const { data, error } = await sb.from('pis').upsert(row).select().maybeSingle();
  if(error){
    if(error.code === '23505'){
      alert('That PI number already exists for this company. Please try saving again.');
    } else if(/brand_name/.test(error.message || '')){
      alert('Save failed: the database is missing the brand_name column. Run supabase-add-brand-name.sql in the Supabase SQL Editor, then try again.');
    } else if(/pi_type/.test(error.message || '')){
      alert('Save failed: the database is missing the pi_type column. Run supabase-add-pi-type.sql in the Supabase SQL Editor, then try again.');
    } else if(/payment_terms/.test(error.message || '')){
      alert('Save failed: the database is missing the payment_terms column. Run supabase-add-payment-terms.sql in the Supabase SQL Editor, then try again.');
    } else {
      alert('Save failed: ' + error.message);
    }
    return null;
  }
  return rowToRecord(data);
}
/* ===================== PI types (shared drop-down list, table public.pi_types) =====================
   Anyone signed in can add a type; a type can be removed only by whoever added it, or an admin.
   A PI stores the type NAME, so removing a type from the list never changes old PIs. */
const DEFAULT_PI_TYPES = ['FG (Finished Good)', 'Primary Packaging', 'Secondary Packaging', 'RM+C', 'All Four'];

/* Returns { types:[{id,name,createdBy}], ready:boolean }. ready=false means the table doesn't exist yet
   (supabase-add-pi-type.sql not run): the form then falls back to the built-in list so PIs still save. */
async function getPiTypes(){
  const { data, error } = await sb.from('pi_types').select('id,name,created_by,sort_order').order('sort_order').order('name');
  if(error || !data){
    return { ready:false, types: DEFAULT_PI_TYPES.map(n => ({ id:null, name:n, createdBy:null })) };
  }
  return { ready:true, types: data.map(t => ({ id:t.id, name:t.name, createdBy:t.created_by })) };
}
async function addPiType(name, userId, userName){
  const { error } = await sb.from('pi_types').insert({ name, created_by: userId, created_by_name: userName || null, sort_order: 100 });
  if(error){
    if(error.code === '23505') alert('That PI type already exists.');
    else alert('Could not add the type: ' + error.message);
    return false;
  }
  return true;
}
async function removePiType(id){
  // .select() so we can tell "removed" from "not allowed" (RLS silently matches 0 rows)
  const { data, error } = await sb.from('pi_types').delete().eq('id', id).select('id');
  if(error){ alert('Could not remove the type: ' + error.message); return false; }
  if(!data || data.length === 0){ alert('Only the person who added this type, or an admin, can remove it.'); return false; }
  return true;
}

/* Ask for the cancellation reason. A reason is REQUIRED: keeps asking until one is typed, or returns null if the
   person backs out. The reason is private: only the PI creator and admins can read it (see supabase-add-cancel-reason.sql). */
function askCancelReason(label){
  let msg = `Cancel ${label}?\n\nThe PI stays in the log marked CANCELLED, and its PO is removed from the Order Desk.\n\nReason for cancelling (required; only you and admins can see it):`;
  for(;;){
    const reason = prompt(msg);
    if(reason === null) return null;
    if(reason.trim().length >= 3) return reason.trim();
    msg = `A reason is required to cancel ${label}.\n\nPlease type why this PI is being cancelled (at least a few words):`;
  }
}
/* Mark a PI as cancelled with its reason (the database function cancel_pi checks the creator/admin rule and the reason).
   The Order Desk removes that PO the next time it syncs. */
async function cancelRecord(id, reason){
  const { error } = await sb.rpc('cancel_pi', { p_id: id, p_reason: reason });
  if(error){
    if(/cancel_pi|schema cache|does not exist/i.test(error.message || '') && !/required|Only the PI/i.test(error.message || '')){
      alert('Cancel failed: the database is not set up for cancel reasons yet. Run supabase-add-cancel-reason.sql in the Supabase SQL Editor, then try again.');
    } else {
      alert('Cancel failed: ' + error.message);
    }
    return false;
  }
  return true;
}
/* The cancel reason of one PI. Returns '' for everyone except the PI creator and admins (the database hides it). */
async function getCancelReason(id){
  const { data, error } = await sb.from('pi_cancel_reasons').select('reason').eq('pi_id', id).maybeSingle();
  if(error || !data) return '';
  return data.reason || '';
}
/* All cancel reasons the signed-in person is allowed to see, as { piId: reason }. */
async function getCancelReasons(){
  const { data, error } = await sb.from('pi_cancel_reasons').select('pi_id,reason');
  const map = {};
  if(!error && data) data.forEach(x => { map[x.pi_id] = x.reason; });
  return map;
}
async function deleteRecord(id){
  const { error } = await sb.from('pis').delete().eq('id', id);
  if(error){ alert('Delete failed: ' + error.message); }
}
