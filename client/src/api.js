export async function api(path, method = 'GET', body) {
  const form = body instanceof FormData;
  const r = await fetch('/api' + path, { method, body: form ? body : body && JSON.stringify(body), headers: body && !form ? { 'Content-Type': 'application/json' } : {} });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || 'Request failed. Try again.'), { status: r.status });
  return data;
}
