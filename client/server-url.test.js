import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveWsUrl, serverToWs } from './public/server-url.js';

test('服务器地址转成 /ws', () => {
  assert.equal(serverToWs(''), '');
  assert.equal(serverToWs('   '), '');
  assert.equal(serverToWs('not a host'), '');
  assert.equal(serverToWs('ftp://example.com'), '');
  assert.equal(serverToWs('https://example.com'), 'wss://example.com/ws');
  assert.equal(serverToWs('https://example.com/'), 'wss://example.com/ws');
  assert.equal(serverToWs('https://example.com/ws'), 'wss://example.com/ws');
  assert.equal(serverToWs('https://example.com/ws/'), 'wss://example.com/ws');
  assert.equal(serverToWs('http://1.2.3.4:8787'), 'ws://1.2.3.4:8787/ws');
  assert.equal(serverToWs('1.2.3.4:8787'), 'ws://1.2.3.4:8787/ws');
  assert.equal(serverToWs('ws://host:8787/ws'), 'ws://host:8787/ws');
  assert.equal(serverToWs('wss://host/play'), 'wss://host/play/ws');
  assert.equal(serverToWs('https://example.com/ws?x=1#y'), 'wss://example.com/ws');
});

test('网页客户端仍走原来的地址规则', () => {
  const web = { protocol: 'https:', hostname: 'play.example', host: 'play.example', port: '', search: '', nativeShell: false, saved: 'https://ignored.example' };
  assert.equal(resolveWsUrl(web), 'wss://play.example/ws');
  assert.equal(resolveWsUrl({ ...web, protocol: 'http:', hostname: '127.0.0.1', host: '127.0.0.1:8787', port: '8787' }), 'ws://127.0.0.1:8787/ws');
  assert.equal(resolveWsUrl({ ...web, protocol: 'http:', hostname: '127.0.0.1', host: '127.0.0.1:5173', port: '5173' }), 'ws://127.0.0.1:8787/ws');
  assert.equal(resolveWsUrl({ ...web, port: '5173', hostname: '127.0.0.1', search: '?ws=9000' }), 'ws://127.0.0.1:9000/ws');
  assert.equal(resolveWsUrl({ ...web, search: '?server=http://10.0.0.8:8787' }), 'ws://10.0.0.8:8787/ws');
});

test('App 外壳只用已保存的地址，没有保存就不连接', () => {
  const app = { protocol: 'http:', hostname: 'localhost', host: 'localhost', port: '', search: '', nativeShell: true, saved: '' };
  assert.equal(resolveWsUrl(app), '');
  assert.equal(resolveWsUrl({ ...app, saved: 'https://play.example' }), 'wss://play.example/ws');
  assert.equal(resolveWsUrl({ ...app, saved: 'https://play.example', search: '?server=192.168.1.9:8787' }), 'ws://192.168.1.9:8787/ws');
});
