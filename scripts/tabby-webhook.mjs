// Tells Tabby where to report payments. Run once per key (test, then live):
//   node --env-file=.env.local scripts/tabby-webhook.mjs https://spiritoffitness.shop
// Without an address it lists what is registered.
const { TABBY_SECRET_KEY: key, TABBY_WEBHOOK_SECRET: secret, NEXT_PUBLIC_TABBY_MERCHANT_CODE: merchant } = process.env;
if (!key || !secret || !merchant) throw new Error('Set TABBY_SECRET_KEY, TABBY_WEBHOOK_SECRET and NEXT_PUBLIC_TABBY_MERCHANT_CODE');

const site = process.argv[2];
const res = await fetch('https://api.tabby.sa/api/v1/webhooks', {
  method: site ? 'POST' : 'GET',
  headers: { Authorization: `Bearer ${key}`, 'X-Merchant-Code': merchant, 'Content-Type': 'application/json' },
  body: site && JSON.stringify({ url: new URL('/api/payments/tabby/webhook', site).href, header: { title: 'X-Auth-Key', value: secret } }),
});
console.log(res.status, (await res.text()).replaceAll(secret, '***'));
