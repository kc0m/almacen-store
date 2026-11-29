var ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function makeKey(rng = Math.random) {
  let key = '';
  for (let i = 0; i < 10; i += 1) key += ALPHABET[Math.floor(rng() * ALPHABET.length)];
  return key;
}

function normalizeRelay(url) {
  const value = typeof url === 'string' ? url.trim() : '';
  if (!/^https?:\/\/\S/.test(value) || /\s/.test(value) || value.length > 200) return null;
  return value.replace(/\/+$/, '');
}

function phoneURL(base, key) {
  return `${base}/k/${key}`;
}

function pollURL(base, key) {
  return `${base}/poll/${key}`;
}

async function pollOnce(request, base, key) {
  let response;
  try {
    response = await request(pollURL(base, key), { method: "GET", maxBytes: 65536 });
  } catch (failure) {
    return { text: null, error: failure.message };
  }
  if (!response.ok) return { text: null, error: "HTTP " + response.status };
  let body;
  try {
    body = await response.json();
  } catch {
    return { text: null, error: "unexpected response" };
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.prototype.hasOwnProperty.call(body, 'text')) {
    return { text: null, error: "unexpected response" };
  }
  return typeof body.text === 'string' ? { text: body.text, error: null } : { text: null, error: null };
}

export { ALPHABET, makeKey, normalizeRelay, phoneURL, pollURL, pollOnce };
