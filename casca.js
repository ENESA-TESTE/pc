"use strict";
/* Meu Dinheiro no iPhone e no PC. As telas são as mesmas do Android (de contas.js até app.js). O que é só do PC fica em pc/.
   Este arquivo faz no navegador o que MainActivity.java faz lá: guarda os dados, lê o banco, fala, tranca e salva arquivos.
   O que usa a internet: a leitura do banco (Pluggy), as taxas (Banco Central) e, no PC, a conta (pc/conta-web.js). */
(() => {
  const VERSAO = "8.0", PLUGGY = "https://api.pluggy.ai", BC = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.";
  const PC = document.documentElement.classList.contains("pc"), MARCA = PC ? "mdpc." : "md."; // cada um guarda no seu lugar
  const el = (s, r = document) => r.querySelector(s);
  const instalado = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
  const ehIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* ---------- onde os dados ficam ---------- */
  // Dois lugares: o localStorage, que é lido na hora, e o IndexedDB, que é a reserva. Vale o mais novo.
  const local = { ler(k) { try { return localStorage.getItem(MARCA + k); } catch (e) { return null; } }, por(k, v) { try { if (v == null) localStorage.removeItem(MARCA + k); else localStorage.setItem(MARCA + k, v); return true; } catch (e) { return false; } } };
  let banco1 = null;
  const abreBd = () => banco1 || (banco1 = new Promise((ok, nao) => {
    const p = indexedDB.open(PC ? "meu-dinheiro-pc" : "meu-dinheiro", 1);
    p.onupgradeneeded = () => p.result.createObjectStore("coisas");
    p.onsuccess = () => ok(p.result);
    p.onerror = () => nao(p.error);
  }));
  const bd = async (modo, f) => { const b = await abreBd(); return new Promise((ok, nao) => { const t = b.transaction("coisas", modo), r = f(t.objectStore("coisas")); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nao(t.error); }); };
  const reserva = { ler: k => bd("readonly", s => s.get(k)).catch(() => undefined), por: (k, v) => bd("readwrite", s => (v == null ? s.delete(k) : s.put(v, k))).then(() => true, () => false) };
  let dados = null, naFila = 0;
  /** Junta as gravações seguidas em uma só. */
  function reservar() { clearTimeout(naFila); naFila = setTimeout(guardaReserva, 400); }
  function guardaReserva() { clearTimeout(naFila); naFila = 0; if (dados) reserva.por("dados", dados); }
  async function acharDados() {
    let a = null;
    try { a = JSON.parse(local.ler("dados")); } catch (e) { /* vale a reserva */ }
    const b = await reserva.ler("dados");
    dados = !a ? b || null : !b || a.em >= b.em ? a : b;
  }

  /* ---------- banco: as chaves ficam cifradas, com uma chave que não sai do aparelho ---------- */
  const PERMITIDOS = /^(\/items\/ITEM|\/accounts\?itemId=ITEM|\/v2\/transactions\?[A-Za-z]+=[A-Za-z0-9%._~+/=:-]*(&[A-Za-z]+=[A-Za-z0-9%._~+/=:-]*)*)$/, UUID = /^[0-9a-fA-F-]{36}$/;
  let chaves = null, acesso = "", acessoAte = 0, vez = Promise.resolve();
  async function cofre() {
    let k = await reserva.ler("cofre");
    if (!k) { k = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]); await reserva.por("cofre", k); }
    return k;
  }
  async function fecha(k, t) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), x = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cofre(), new TextEncoder().encode(t));
    return reserva.por(k, { iv, x });
  }
  async function abre(k) {
    const c = await reserva.ler(k);
    if (!c) return null;
    try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: c.iv }, await cofre(), c.x)); } catch (e) { return null; }
  }
  const guardaChaves = t => fecha("chaves", t);
  async function abreChaves() { return chaves || (chaves = JSON.parse(await abre("chaves"))); }
  /** Um pedido com prazo. Devolve [situação, corpo]; sem internet, a situação é "rede". */
  async function pedir(url, o = {}) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 40000);
    try { const r = await fetch(url, { ...o, signal: c.signal, credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" }); return [String(r.status), await r.text()]; } catch (e) { return ["rede", ""]; } finally { clearTimeout(t); }
  }
  async function entrar(k) {
    acesso = "";
    const [s, t] = await pedir(PLUGGY + "/auth", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ clientId: k.clientId, clientSecret: k.clientSecret }) });
    if (s === "rede") return s;
    if (s !== "200") return /^4/.test(s) && s !== "429" ? "chaves" : s;
    try { acesso = JSON.parse(t).apiKey || ""; } catch (e) { /* resposta estranha */ }
    if (!acesso) return "502";
    acessoAte = Date.now() + 110 * 60000;
    return null;
  }
  async function lerPluggy(caminho) {
    if (!PERMITIDOS.test(caminho)) return ["400", ""];
    const k = await abreChaves();
    if (!k) return ["desligado", ""];
    if (!UUID.test(k.item || "")) return ["404", ""];
    for (let i = 0; ; i++) {
      if (!acesso || Date.now() > acessoAte) { const recusa = await entrar(k); if (recusa) return [recusa, ""]; }
      const r = await pedir(PLUGGY + caminho.replace("ITEM", k.item), { headers: { "X-API-KEY": acesso, Accept: "application/json" } });
      if (!/^40[13]$/.test(r[0]) || i) return r;
      acesso = ""; // venceu antes da hora: pega outra e tenta mais uma vez
    }
  }
  const SERIES = [432, 4389, 195, 1, 21619], FIPE = /^(cars|motorcycles)\/brands(\/\d{1,6}\/models(\/\d{1,8}\/years(\/\d{1,6}-\d{1,2})?)?)?$/, DIA = /^\d\d\/\d\d\/\d{4}$/;
  const responde = (n, p) => p.then(r => bancoVolta(n, r[0], r[1]), () => bancoVolta(n, "rede", ""));

  /* ---------- senha de 4 números ---------- */
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  async function resume(senha, sal) {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveBits"]);
    return b64(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: 210000 }, k, 256));
  }
  const travado = () => !!local.ler("trava"), semTrava = () => local.por("trava", null);
  async function criaSenha(s) { const sal = crypto.getRandomValues(new Uint8Array(16)); local.por("trava", JSON.stringify({ sal: b64(sal), r: await resume(s, sal) })); }
  async function confereSenha(s) { try { const t = JSON.parse(local.ler("trava")); return (await resume(s, deB64(t.sal))) === t.r; } catch (e) { return false; } }
  const APAGA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
  /** O teclado de números. "pede" devolve true para fechar, ou o texto do erro. "sair" mostra Cancelar. */
  function teclado(titulo, texto, pede, sair) {
    return new Promise(fim => {
      const t = document.createElement("section");
      let n = "", ocupado = false;
      t.id = "tranca";
      t.setAttribute("role", "dialog");
      t.setAttribute("aria-modal", "true");
      t.setAttribute("aria-label", titulo);
      t.innerHTML = `<div><h1>${titulo}</h1><p id="ttxt" role="status">${texto}</p><div class="bolas" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><div class="teclas">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => `<button type="button" data-n="${x}">${x}</button>`).join("")}<button type="button" class="t" data-n="${sair ? "sair" : "ajuda"}">${sair ? "Cancelar" : "Esqueci"}</button><button type="button" data-n="0">0</button><button type="button" class="t" data-n="apaga" aria-label="Apagar">${APAGA}</button></div>`;
      const mostra = () => el(".bolas", t).querySelectorAll("i").forEach((b, i) => b.classList.toggle("on", i < n.length)), acaba = v => { t.remove(); document.body.classList.remove("trancado"); fim(v); };
      const poe = async x => {
        if (ocupado) return;
        if (x === "sair") return acaba(false);
        if (x === "ajuda") return PC ? Entrada.esqueceu().then(sim => sim && acaba(true)) : esqueci(t);
        if (x === "apaga") { n = n.slice(0, -1); return mostra(); }
        n += x;
        mostra();
        if (n.length < 4) return;
        ocupado = true;
        const r = await pede(n, y => { el("h1", t).textContent = y; });
        ocupado = false; n = ""; mostra();
        if (r === true) return acaba(true);
        el("#ttxt", t).textContent = r;
        if (/^Não|^As duas/.test(r)) { t.classList.remove("nao"); void t.offsetWidth; t.classList.add("nao"); }
      };
      t.addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) poe(b.dataset.n); });
      t.addEventListener("keydown", e => { if (/^\d$/.test(e.key)) poe(e.key); else if (e.key === "Backspace") poe("apaga"); });
      t.tabIndex = -1;
      document.body.append(t);
      document.body.classList.add("trancado");
      t.focus({ preventScroll: true });
    });
  }
  function criaNumeros() {
    let um = "";
    return teclado("Crie uma senha", "São 4 números", async (s, titulo) => {
      if (!um) { um = s; titulo("Repita a senha"); return "Digite os mesmos 4 números"; }
      if (s !== um) { um = ""; titulo("Crie uma senha"); return "As duas não são iguais. Comece de novo."; }
      await criaSenha(s);
      return true;
    }, true);
  }
  let errou = 0, espera = 0;
  const destranca = () => (PC && Entrada.comWindows() ? Entrada.destranca() : comNumeros()), comNumeros = () => teclado("Meu Dinheiro", "Digite a sua senha", async s => {
    if (Date.now() < espera) return `Não deu. Espere ${Math.ceil((espera - Date.now()) / 1000)} segundos.`;
    if (await confereSenha(s)) { errou = 0; return true; }
    if (++errou % 5 === 0) espera = Date.now() + 30000 * (errou / 5);
    return Date.now() < espera ? `Não é essa. Espere ${Math.ceil((espera - Date.now()) / 1000)} segundos.` : "Não é essa. Tente de novo.";
  });
  function esqueci(t) {
    const p = el("#ttxt", t);
    p.innerHTML = 'Sem a senha, só dá para começar de novo e abrir a sua cópia. Os dados deste iPhone somem.<br><button type="button" class="zera">Apagar e começar de novo</button>';
    let certeza = false;
    el(".zera", p).onclick = async e => {
      if (!certeza) { certeza = true; e.target.textContent = "Tenho certeza: apagar tudo"; return; }
      ["dados", "trava", "banco"].forEach(k => local.por(k, null));
      await Promise.all(["dados", "chaves"].map(k => reserva.por(k, null)));
      location.reload();
    };
  }

  /* ---------- arquivos: a folha de compartilhar do iPhone salva em Arquivos, no iCloud ou manda no WhatsApp ---------- */
  function entrega(nome, tipo, conteudo) {
    const arq = new File([conteudo], nome, { type: tipo });
    if (!PC && navigator.canShare && navigator.canShare({ files: [arq] })) return void navigator.share({ files: [arq] }).catch(e => { if (e && e.name !== "AbortError") baixa(arq); });
    baixa(arq);
  }
  function baixa(arq) { const a = document.createElement("a"), u = URL.createObjectURL(arq); a.href = u; a.download = arq.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

  /* ---------- o que app.js chama ---------- */
  let falaAgora = null;
  const ponte = {
    iphone: true, versao: () => VERSAO, codigo: () => 0,
    ler: () => (dados ? dados.t : null),
    salvar(t) { dados = { t, em: Date.now() }; local.por("dados", JSON.stringify(dados)); reservar(); },
    guardarAntigo(t) { reserva.por("antigo", t); },
    agendar() {}, toque() {}, teclado() {}, pedirAvisos() {}, podeAvisar: () => true,
    pedido: () => "",
    escuro: () => matchMedia("(prefers-color-scheme: dark)").matches,
    barras(topo) { el('meta[name="theme-color"]').content = topo; },
    temTrava: travado,
    /** Liga ou desliga a senha. Devolve uma promessa: true se mudou. */
    async travar(sim) {
      if (PC) return Entrada.mudaTrava(sim);
      if (!sim) { if (!(await teclado("Tirar a senha", "Digite a senha de agora", async s => (await confereSenha(s)) || "Não é essa. Tente de novo.", true))) return false; local.por("trava", null); return true; }
      return criaNumeros();
    },
    temBanco: () => local.ler("banco") === "1",
    guardarBanco(t) { chaves = JSON.parse(t); acesso = ""; local.por("banco", "1"); guardaChaves(t).catch(() => {}); return true; },
    esquecerBanco() { chaves = null; acesso = ""; local.por("banco", null); reserva.por("chaves", null); },
    lerBanco(n, caminho) { vez = vez.then(() => responde(n, lerPluggy(caminho))); },
    lerMercado(n, cod, de, ate) { responde(n, (SERIES.includes(cod) || Object.values(window.Contas.MENSAIS).includes(cod)) && DIA.test(de) && DIA.test(ate) ? pedir(`${BC}${cod}/dados?formato=json&dataInicial=${de}&dataFinal=${ate}`) : Promise.resolve(["400", ""])); },
    lerFipe(n, c) { responde(n, !FIPE.test(c) ? Promise.resolve(["400", ""]) : pedir("https://fipe.parallelum.com.br/api/v2/" + c).then(r => (r[0] === "200" ? r : pedir("https://fipe.api.br/api/v2/" + c)))); },
    abrirSite(s) { const u = { carteira: "https://passport.pluggy.ai/connections", api: "https://passport.pluggy.ai/acesso-api" }[s]; if (u) window.open(u, "_blank", "noopener"); },
    compartilhar(t) { if (navigator.share) navigator.share({ text: t }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => avisa("Texto copiado"), () => avisa("Não deu para copiar")); },
    salvarArquivo(nome, tipo, t) { entrega(nome, tipo, t); },
    salvarBase64(nome, tipo, t) { entrega(nome, tipo, deB64(t)); }
  };
  if (PC) Object.assign(ponte, Entrada.ponte({ responde, guardaReserva }));
  if (window.speechSynthesis) {
    speechSynthesis.getVoices(); // o Safari só carrega as vozes depois do primeiro pedido
    ponte.dizer = t => {
      speechSynthesis.cancel();
      const f = new SpeechSynthesisUtterance(t), v = speechSynthesis.getVoices().filter(x => /^pt/i.test(x.lang)).sort((a, b) => /br/i.test(b.lang) - /br/i.test(a.lang))[0];
      f.lang = "pt-BR";
      if (v) f.voice = v;
      f.onend = f.onerror = () => { if (falaAgora === f) { falaAgora = null; falou(); } };
      falaAgora = f; // sem guardar, o Safari joga a fala fora no meio
      speechSynthesis.speak(f);
    };
    ponte.calar = () => { falaAgora = null; speechSynthesis.cancel(); };
  }

  /* ---------- o teclado do iPhone cobre a tela sem avisar: a janela sobe junto com ele ---------- */
  function acompanhaTeclado() {
    const v = window.visualViewport, r = document.documentElement.style;
    if (!v) return;
    const mede = () => { const t = Math.max(0, innerHeight - v.height); r.setProperty("--vista", v.height + "px"); r.setProperty("--desce", v.offsetTop + "px"); document.documentElement.classList.toggle("digitando", t > 120); };
    v.addEventListener("resize", mede);
    v.addEventListener("scroll", mede);
    mede();
  }

  /* ---------- começo ---------- */
  const COMPARTILHA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M8 7.2l4-3.9 4 3.9M7.5 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1.5"/></svg>', POR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';
  /** No Safari, os dados ficariam em outro lugar: por isso o app só abre pelo ícone. */
  function telaDeInstalar() {
    const chrome = /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent), dentro = !/Safari\//.test(navigator.userAgent) || /Instagram|FBAN|FBAV|WhatsApp/.test(navigator.userAgent);
    document.body.className = "por";
    document.body.innerHTML = `<main class="instala"><img src="icone-180.png" alt="" width="84" height="84"><h1>Meu Dinheiro</h1><p>O seu dinheiro, o salário e as metas, no iPhone. Os dados ficam só no aparelho.</p>
      ${dentro ? '<p class="caixa"><b>Abra no Safari primeiro.</b> Toque nos três pontos, ou no botão de compartilhar, e escolha Abrir no Safari.</p>' : ""}
      <ol><li><span>${COMPARTILHA}</span><div><b>Toque em Compartilhar</b><small>${chrome ? "Fica em cima, do lado do endereço" : "O quadrado com a seta, na barra do Safari. Se não aparecer, toque antes nos três pontos"}</small></div></li>
      <li><span>${POR}</span><div><b>Adicionar à Tela de Início</b><small>Desça a lista até achar. Depois, toque em Adicionar</small></div></li>
      <li><span><img src="icone-180.png" alt="" width="30" height="30"></span><div><b>Abra pelo ícone</b><small>Daí em diante, funciona até sem internet</small></div></li></ol></main>`;
  }
  const carrega = f => new Promise((ok, nao) => { const s = document.createElement("script"); s.src = f; s.onload = ok; s.onerror = () => nao(new Error(f)); document.body.append(s); });
  let saiu = 0;
  function vigia() {
    document.addEventListener("visibilitychange", async () => {
      const fora = document.visibilityState === "hidden";
      if (travado() && !PC) document.documentElement.classList.toggle("coberto", fora);
      if (fora) { saiu = Date.now(); guardaReserva(); if (window.saindo) saindo(); return; }
      if (travado() && Date.now() - saiu > (PC ? 600000 : 60000) && !el("#tranca")) await destranca();
      if (window.acordar) acordar();
      if (registro) registro.update().catch(() => {});
    });
    addEventListener("pagehide", guardaReserva);
    // mudou o tema do iPhone com o app aberto
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (window.aplicarTema) aplicarTema(); });
  }
  /** A página acabou de recarregar sozinha, já aberta, para trocar de versão? Então não pede a senha outra vez. Vale uma vez, por 15 segundos. */
  const trocouAgora = (() => { try { const x = +sessionStorage.getItem("mdtroca"); sessionStorage.removeItem("mdtroca"); return Date.now() - x < 15000; } catch (e) { return false; } })();
  let registro = null;
  function atualizaSozinho() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    let tinha = !!navigator.serviceWorker.controller, foi = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!tinha) { tinha = true; return; } // a primeira instalação não é versão nova
      if (foi) return;
      foi = true;
      const parada = () => { const x = el("#tranca, #entrada"); return x && x.id === "tranca" && !x.querySelector(".bolas .on") && el("h1", x).textContent === "Meu Dinheiro"; }; // só pedindo a senha, sem nada digitado
      const troca = () => { if (parada()) return location.reload(); if (el("#fundo.on") || el("#tranca, #entrada") || (typeof casca !== "undefined" && casca.state.folha)) return setTimeout(troca, 4000); guardaReserva(); try { sessionStorage.setItem("mdtroca", String(Date.now())); } catch (e) { /* pede a senha de novo */ } setTimeout(() => location.reload(), 150); };
      troca();
    });
    navigator.serviceWorker.register("sw.js").then(r => { registro = r; }, () => {});
  }
  (async () => {
    atualizaSozinho();
    if (!PC && ehIphone && !instalado && !/[?&]ver\b/.test(location.search)) return telaDeInstalar();
    window.Android = ponte;
    document.documentElement.classList.add("iphone");
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await acharDados();
    if (PC) await Entrada.comeca({ trocouAgora, pedir, local, reserva, fecha, abre, travado, semTrava, criaNumeros, comNumeros, zeraDados: async () => { dados = null; local.por("dados", null); ContaWeb.guardarBase(""); await reserva.por("dados", null); }, zera: async () => { clearTimeout(naFila); dados = null; ["dados", "trava", "banco", "email", "nuncaTrava", "painel", "fino"].forEach(k => local.por(k, null)); await Promise.all(["dados", "chaves", "sessao", "base", "antigo"].map(k => reserva.por(k, null))); } });
    else if (travado() && !trocouAgora) await destranca();
    vigia();
    acompanhaTeclado();
    for (const f of ["contas", "motor", "arte", "modelo", "telas", "conta", "app", "graficos", "agentes"]) await carrega(f + ".js");
    if (PC) { for (const f of ["mesa", "agenda", "rapido"]) await carrega(f + ".js"); Entrada.atalhos(); }
  })().catch(() => { document.body.insertAdjacentHTML("beforeend", '<p class="caixa" style="margin:80px 20px">Não deu para abrir. Feche o app e abra de novo, com internet.</p>'); });
})();
