// "Show us your setup" photos on the homepage.
//   submit : a logged-in FOST member uploads a photo + comment. It is saved to a
//            Google Sheet (and the photo to Google Drive) as "Pending".
//   list   : public. Returns only rows set to "Approved" in the Sheet (newest 4),
//            with the first name masked (Aina -> A***). Pending/Rejected never show.
// Uses a Google Apps Script web app, see scripts/setup-photos-apps-script.gs.
// Env vars needed: SETUP_SHEET_URL, SETUP_SHEET_SECRET.
const { respond, gql } = require('./lib/shopify');

const DOMAIN = '3e43e4-81.myshopify.com';
const VERSION = '2026-10';
const STOREFRONT_TOKEN = '20057c94117d9205a670492792aaa6aa';

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
const mask = name => {
  const first = String(name || '').trim().split(/\s+/)[0] || '';
  return first ? `${first[0].toUpperCase()}***` : 'A FOST friend';
};

async function customer(token) {
  if (typeof token !== 'string' || token.length < 8) return null;
  const d = await gql(`https://${DOMAIN}/api/${VERSION}/graphql.json`, 'X-Shopify-Storefront-Access-Token', STOREFRONT_TOKEN,
    'query($t:String!){customer(customerAccessToken:$t){id email firstName lastName}}', { t: token });
  return d?.customer || null;
}

async function callSheet(payload) {
  const url = process.env.SETUP_SHEET_URL, secret = process.env.SETUP_SHEET_SECRET;
  if (!url || !secret) return { notConfigured: true };
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ secret, ...payload }) });
  const text = await res.text();
  try { return JSON.parse(text); } catch { console.error('setup-photos: bad sheet response', text.slice(0, 200)); return null; }
}

exports.handler = async event => {
  try {
    // Public list of approved photos (GET).
    if (event.httpMethod === 'GET') {
      const out = await callSheet({ action: 'list' });
      if (!out || out.notConfigured || !out.ok) return respond(200, { photos: [] });
      const photos = (out.photos || []).slice(0, 4).map(p => ({ image: p.image, name: mask(p.name), comment: clean(p.comment, 200) }));
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' },
        body: JSON.stringify({ photos }),
      };
    }

    if (event.httpMethod !== 'POST') return respond(405, { error: 'Method not allowed' });
    const b = JSON.parse(event.body || '{}');
    const me = await customer(b.customerAccessToken);
    if (!me) return respond(401, { error: 'Please log in as a FOST friend first.' });

    const comment = clean(b.comment, 200);
    if (comment.length < 3) return respond(400, { error: 'Please tell us a little about your setup.' });
    if (b.consent !== true) return respond(400, { error: 'Please tick the box to let us show your photo.' });
    const photo = b.photo;
    if (!photo?.data || !/^image\/(jpeg|png)$/.test(photo.mime) || photo.data.length > 4_000_000) {
      return respond(400, { error: 'Please upload a JPG or PNG photo (max 3MB).' });
    }

    const out = await callSheet({
      action: 'submit',
      name: `${me.firstName || ''} ${me.lastName || ''}`.trim() || me.email,
      email: me.email,
      comment,
      photo: { mime: photo.mime, data: photo.data },
    });
    if (out?.notConfigured) return respond(500, { error: 'Photo sharing is not set up yet.' });
    if (!out?.ok) return respond(502, { error: 'Could not send your photo. Please try again.' });
    return respond(200, { success: true });
  } catch (e) {
    console.error('setup-photos error:', e.message);
    return respond(500, { error: 'Something went wrong. Please try again.' });
  }
};
