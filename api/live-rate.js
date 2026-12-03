export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const fetchers = [
    async () => {
      const r = await fetch('https://api.coinbase.com/v2/exchange-rates?currency=USD', { cache: 'no-store' });
      if (!r.ok) throw new Error('coinbase');
      const d = await r.json();
      const val = parseFloat(d?.data?.rates?.EGP);
      if (!Number.isNaN(val) && val > 10) return { rate: val, source: 'coinbase-live' };
      throw new Error('invalid');
    },
    async () => {
      const r = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json', { cache: 'no-store' });
      if (!r.ok) throw new Error('jsdelivr');
      const d = await r.json();
      const val = parseFloat(d?.usd?.egp);
      if (!Number.isNaN(val) && val > 10) return { rate: val, source: 'currency-api' };
      throw new Error('invalid');
    },
    async () => {
      const r = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
      if (!r.ok) throw new Error('erapi');
      const d = await r.json();
      const val = parseFloat(d?.rates?.EGP);
      if (!Number.isNaN(val) && val > 10) return { rate: val, source: 'open-er-api' };
      throw new Error('invalid');
    }
  ];

  for (const fn of fetchers) {
    try {
      const result = await fn();
      return res.status(200).json({ ...result, updatedAt: new Date().toISOString() });
    } catch (_) {}
  }

  return res.status(200).json({ rate: 53.26, source: 'fallback', updatedAt: new Date().toISOString() });
}
