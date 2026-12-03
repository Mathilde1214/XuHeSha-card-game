// 把用户填的服务器地址变成 WebSocket URL。不写死任何线上地址。
// 浏览器会接受带空格的地址，Node 不会。两边都只允许正常主机名，避免连到无效地址后一直重试。
function hostOk(hostname) {
  if (!hostname || hostname.length > 253) return false;
  if (hostname.includes(':')) return /^[0-9a-f:]+$/i.test(hostname);
  return /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)(?:\.(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?))*$/i.test(hostname);
}

export function serverToWs(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return '';
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `ws://${text}`;
  let url;
  try { url = new URL(withScheme); }
  catch { return ''; }
  if (url.protocol === 'https:') url.protocol = 'wss:';
  else if (url.protocol === 'http:') url.protocol = 'ws:';
  else if (url.protocol !== 'ws:' && url.protocol !== 'wss:') return '';
  if (!hostOk(url.hostname)) return '';
  const path = url.pathname.replace(/\/+$/, '');
  url.pathname = (path === '' || path === '/') ? '/ws' : path.endsWith('/ws') ? path : `${path}/ws`;
  url.search = '';
  url.hash = '';
  return url.href;
}

// 网页仍按原来的同源 / 5173 规则连；App 外壳只用已保存的地址或 ?server=
export function resolveWsUrl({ protocol, hostname, host, port, search, nativeShell, saved }) {
  const q = new URLSearchParams(search ?? '');
  const fromServer = serverToWs(q.get('server'));
  if (fromServer) return fromServer;
  if (port === '5173' || q.get('ws')) return `ws://${hostname}:${q.get('ws') ?? 8787}/ws`;
  if (nativeShell) return serverToWs(saved ?? '');
  return `${protocol === 'https:' ? 'wss' : 'ws'}://${host}/ws`;
}
