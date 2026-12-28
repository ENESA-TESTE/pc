"use strict";
/* Guarda o app inteiro no iPhone, para abrir sem internet. Cada versão tem a sua gaveta: ou entram todos os arquivos novos, ou nenhum. */
const GAVETA = "mdpc-8.0-e22dbc348f", ARQUIVOS = ["./", "casca.js", "contas.js", "motor.js", "arte.js", "modelo.js", "telas.js", "conta.js", "app.js", "graficos.js", "agentes.js", "estilo.css", "fontes.css", "gravura.svg", "casca.css", "app.webmanifest", "conta-web.js", "entrada.js", "mesa.js", "agenda.js", "rapido.js", "pc.css", "icone-180.png", "icone-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(GAVETA).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(x => x.startsWith("mdpc-") && x !== GAVETA).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // o banco e o Banco Central passam direto
  e.respondWith(caches.open(GAVETA).then(c => c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
