"use strict";
/* As telas: cada uma é um instrumento no alto, para mexer com o dedo, e o que dá para fazer embaixo.
   Os números vêm de contas.js; as janelas e as ações, de app.js; o desenho, de desenho/modelo.html. */
const ANTES = 10, MARGEM = 60, TOPOG = 40, PISOG = 214, DIASG = 184;
const vibra = n => { if (nat) toque(); else if (navigator.vibrate) { try { navigator.vibrate(n || 6); } catch (e) { /* sem vibração */ } } };
const dn = d => diasEntre(hoje(), d), dd = n => C.somaDias(hoje(), n), css = d => `path("${d}")`;
/** Largura do desenho. No PC, com a janela larga, o alto da tela vai até 1180 pontos, ao lado do menu (pc/pc.css). */
const largura = () => { const w = document.documentElement.clientWidth || innerWidth; return window.Android && window.Android.pc && w >= 900 ? Math.min(1180, w - (document.documentElement.classList.contains("fino") ? 72 : 224) - 64) : Math.min(480, w); };
/* Com a letra do celular grande, o Android aumenta todo texto do app, e só o texto. O número do alto já é grande e gira
   em casas de altura certa: --un desfaz o aumento. Nos gráficos e nos botões estreitos, --ap deixa crescer só um pouco. */
let aumento = 1;
function medeAumento() {
  const p = document.createElement("div"), r = document.documentElement.style;
  p.style.cssText = "position: absolute; visibility: hidden; font-size: 100px; line-height: 1";
  p.textContent = "0";
  document.body.append(p);
  const a = p.offsetHeight / 100 || 1;
  p.remove();
  const mudou = Math.abs(a - aumento) > 0.01;
  aumento = a;
  r.setProperty("--un", (1 / a).toFixed(4));
  r.setProperty("--ap", Math.min(1, Math.max(1, 1.12 * largura() / 412) / a).toFixed(4)); // em tela estreita, nada cresce
  return mudou;
}
medeAumento();
/** Como R(), com o número de casas que couber. */
const Rn = (v, casas = 2) => (D.ui.oculto ? "R$\u00a0••••" : (v < 0 ? "−" : "") + "R$\u00a0" + Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }));
const inteiro = v => (D.ui.oculto ? "••" : Math.round(Math.abs(v)).toLocaleString("pt-BR"));
const Maiusc = t => t.replace(/^./, c => c.toUpperCase());
const passoBom = max => [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000].find(x => max / x <= 3.4) || 200000;
const larguraAba = n => `calc((100% - ${6 + (n - 1) * 4}px) / ${n})`, vaiX = i => `calc(${i} * (100% + 4px))`, noTopo = on => (on ? "#0f1a2e" : "var(--hs)");
const RISCA = "repeating-linear-gradient(135deg, var(--hl) 0 1.8px, transparent 1.8px 4.2px)", DEITA = "repeating-linear-gradient(0deg, var(--hl) 0 1.6px, transparent 1.6px 4px)";
/* cada categoria tem uma textura de gravura: a do gráfico (escuro), a da lista (claro) e a tinta do desenho */
const riscos = (g, cor, a, b) => `repeating-linear-gradient(${g}deg, ${cor} 0 ${a}px, transparent ${a}px ${b}px)`, ponto = cor => `radial-gradient(circle at 1.6px 1.6px, ${cor} 1.15px, transparent 1.35px) 0 0 / 4.2px 4.2px`;
const SUAS = [x => riscos(0, x, 3, 6), x => riscos(135, x, 1, 3), x => riscos(90, x, 3, 6), x => riscos(45, x, 2.4, 4.4)]; // as categorias que a pessoa criou
const TEXTURA = c => ({ Comida: x => x, Compras: x => riscos(135, x, 1.8, 4.2), Transporte: x => (x === "var(--hl)" ? "var(--hl-18)" : "var(--tom-38)"), Lazer: x => riscos(0, x, 1.6, 4), Contas: x => (x === "var(--hl)" ? "var(--hl-52)" : "var(--tom-60)"), Casa: x => ponto(x), "Saúde": x => riscos(90, x, 1.5, 3.8), Outros: x => riscos(45, x, 1.1, 5) }[c] || SUAS[Math.max(0, CATEGORIAS.indexOf(c) - 7) % SUAS.length]);
const TINTAS = { Comida: "var(--hl)", Compras: "url(#pro-risca)", Transporte: "var(--hl-18)", Lazer: "url(#pro-deitada)", Contas: "var(--hl-52)", Casa: "url(#pro-ponto)", "Saúde": "url(#pro-pe)", Outros: "url(#pro-volta)", Metas: "#ffffff", Sobrou: "url(#pro-ponto)" };
/* o carimbo: uma rosácea de duas voltas */
const SELO = [0, Math.PI / 12].map(f => Array.from({ length: 121 }, (_, i) => { const a = i / 120 * Math.PI * 2, r = 17.5 + 3.4 * Math.cos(12 * a + f * 12); return (i ? "L" : "M") + (24 + r * Math.cos(a)).toFixed(1) + " " + (24 + r * Math.sin(a)).toFixed(1); }).join("") + "Z").join("");
const DESENHOS = ["metas", "datas", "vista"]; // telas em que o desenho se imprime ao abrir
const NOMES_T = { inicio: "Meu Dinheiro", dinheiro: "Extrato", metas: "Metas", salario: "Horas", sobra: "Onde guardar", contas: "Contas fixas", datas: "Datas", holerite: "Holerite", ajustes: "Ajustes", mes: "Resumo do mês", direitos: "13º, férias e FGTS", deve: "Quem me deve", vista: "À vista ou parcelado", casa: "Simular a casa", habitos: "Guardar todo mês", guia: "Como usar", agentes: "Agentes" };
const DA_BARRA = { contas: "dinheiro", mes: "dinheiro", holerite: "salario", direitos: "salario", habitos: "metas", casa: "metas", sobra: "metas" };

class Casca extends Motor.Base {
  constructor() {
    super();
    this.state = { cursor: null, faixa: 0, foco: null, folha: null, aba: "extra", n100: 0, n70: 0, preco: 900, quando: 10, guardar: 0, dica: 0, digitado: "", cat: "Comida", escrito: "", pensa: "", pag: 0, de: null, vP: 1000, vD: 10, vN: 10 };
    this.r = {}; this.liga = {}; this.guardado = {};
    this.conversa = [{ texto: "Pergunte sobre o seu dinheiro ou anote um gasto. Eu respondo com os seus números." }];
    for (const n of ["pega", "leva", "solta", "sai", "rolaTrilho", "tocaTrilho", "pegaTrilho", "levaTrilho", "soltaTrilho", "leva2", "larga", "rolou"]) this[n] = this[n].bind(this);
  }
  ref(n) { return this.liga[n] || (this.liga[n] = el => { this.r[n] = el; }); }
  /** Guarda uma conta até os dados mudarem: passar o dedo não refaz tudo. */
  mem(k, f) { return k in this.guardado ? this.guardado[k] : (this.guardado[k] = f()); }
  nova() { this.guardado = {}; }
  componentDidMount() {
    addEventListener("scroll", this.rolou, { passive: true });
    addEventListener("resize", () => { if (medeAumento() || largura() !== this.W) this.forceUpdate(); });
    this.poeMira(); this.rolou(); this.fichas();
    if (document.fonts) document.fonts.ready.then(() => { letras = 1; this.forceUpdate(); });
  }
  componentDidUpdate() { this.poeMira(); this.rolou(); this.fichas(); }
  /** A ficha escolhida fica sempre à vista, mesmo com muitas metas ou pessoas. */
  fichas() {
    this.casa.querySelectorAll('.trilho[role="group"]').forEach(el => {
      const b = el.querySelector('[aria-pressed="true"]'), antes = el.__ficha;
      if (!b || antes === b) return;
      el.__ficha = b;
      const x = b.getBoundingClientRect(), y = el.getBoundingClientRect();
      if (x.left < y.left + 20 || x.right > y.right - 20) el.scrollTo({ left: el.scrollLeft + x.left - y.left - (y.width - x.width) / 2, behavior: antes && !calmo.matches ? "smooth" : "auto" });
    });
  }
  /** A barra de cima aparece quando o número grande sai da tela. */
  rolou() { const el = this.r.mini; if (!el) return; const on = scrollY > 138 && this.state.folha !== "simular" && !["ajustes", "guia"].includes(tela); if (on !== this.temMini) { this.temMini = on; el.style.transform = on ? "translateY(0)" : "translateY(-110%)"; } }
  /** Chamado quando a pessoa troca de tela. */
  entra() {
    this.curF = null; this.iT = null; this.tocou = false; this.temMini = null;
    this.setState({ cursor: null, foco: null, folha: null, de: DESENHOS.includes(tela) ? 0 : null, ...this.aoEntrar() });
    if (DESENHOS.includes(tela)) this.acende();
  }
  aoTrocar() { this.setState(this.aoEntrar()); }
  /** O desenho se imprime de baixo para cima. */
  acende() { const f = () => this.setState({ de: null }); if (calmo.matches) f(); else requestAnimationFrame(() => requestAnimationFrame(f)); }

  /* ---------- o livre, dia por dia ---------- */
  painel() {
    return this.mem("painel", () => {
      const h = hoje(), livre = C.totais(D).livre, pts = C.previsao(D, h, DIASG, livre), ag = C.agenda(D, h, h, dd(DIASG)), vence = {}, guarda = {}, evs = [], lugar = x => Math.max(1, Math.min(DIASG, dn(x.data)));
      ag.forEach(x => {
        const d = lugar(x), y = (x.t === "cai" || x.t === "vence") && evs.find(z => z.t === x.t && z.d === d);
        if (x.t === "vence") vence[d] = (vence[d] || 0) + x.v;
        if (x.t === "guarda") guarda[d] = (guarda[d] || 0) + x.v;
        if (y) { y.nomes.push(x.nome); y.ids.push(x.id); y.v = cent(y.v + x.v); y.tarde = y.tarde || x.tarde; } else evs.push({ ...x, d, nomes: [x.nome], ids: [x.id] });
      });
      let foi = 0;
      const l = pts.map((p, i) => { foi += guarda[i] || 0; const b = p.v - foi; return i ? [b - p.entra + (vence[i] || 0) + (guarda[i] || 0), b] : [livre, livre]; });
      return { livre, l, evs, passado: this.passado(ANTES, livre) };
    });
  }
  /** O livre no fim de cada um dos últimos n dias, pelo que entrou e saiu de lá para cá. */
  passado(n, livre) {
    const h = hoje(), ini = dd(-n), mov = {}, poe = (d, v) => { if (d > ini && d <= h) mov[d] = (mov[d] || 0) + v; };
    D.receb.forEach(r => { if (r.real != null) poe(r.data, r.real); });
    D.gastos.forEach(g => poe(g.data, -g.valor));
    D.metas.forEach(m => m.hist.forEach(x => poe(x.d, -x.v)));
    D.deve.forEach(x => { poe(x.data, -x.valor); x.pagos.forEach(p => poe(p.d, p.v)); });
    const l = [livre];
    let v = livre;
    for (let i = 0; i < n; i++) { v -= mov[dd(-i)] || 0; l.unshift(v); }
    return l; // l[0] é há n dias; l[n], hoje
  }
  faixas() {
    return this.mem("faixas", () => {
      const px = proximasDatas().find(x => dn(x.data) >= 7), n = px ? dn(px.data) : 0;
      return [n && n <= 75 ? ["Até " + entreDias(px.data), Math.max(20, Math.round(n * 1.15)), n, px] : ["1 mês", 35, 0, null], ["3 meses", 92, 0, null], ["6 meses", 182, 0, null]];
    });
  }
  simula(s = this.state) {
    const on = s.folha === "simular" && tela === "inicio", x = on && s.aba === "extra" && (s.n100 || s.n70) ? this.extras(s.n100, s.n70) : null;
    return { extra: x ? x.mais : 0, extraD: x ? Math.max(1, dn(x.data)) : 0, preco: on && s.aba === "compra" ? s.preco : 0, quando: s.quando, guardar: on && s.aba === "guardar" ? s.guardar : 0 };
  }
  extras(a, b) { const j = D.sal.jornada[0] || 8; return D.sal.bruto ? C.simulaExtras(D, C.folhaDoDia(D, hoje()), cent(a * j), cent(b * j)) : { mais: 0, data: hoje() }; }
  /** A mesma série, com o que a pessoa está simulando. */
  com(l, q) { if (!q.extra && !q.preco && !q.guardar) return l; return l.map(([a, b], i) => { const e = q.extra && i >= q.extraD ? q.extra : 0, e0 = q.extra && i > q.extraD ? q.extra : 0, p = q.preco && i >= q.quando ? q.preco : 0, p0 = q.preco && i > q.quando ? q.preco : 0; return [a + e0 - p0 - (i ? q.guardar : 0), b + e - p - q.guardar]; }); }
  comprando(s = this.state) { return s.folha === "simular" && s.aba === "compra" && s.preco > 0; }
  noDia(s = this.state) { return s.cursor == null && this.comprando(s) ? s.quando : s.cursor; }

  /* ---------- o dedo no gráfico ---------- */
  diaDe(e) { const q = this.r.quadro.getBoundingClientRect(), f = this.G.fim; return Math.max(-ANTES, Math.min(f, Math.round((e.clientX - q.left - MARGEM) / (q.width - MARGEM) * (f + ANTES)) - ANTES)); }
  marca(e) {
    const d = this.diaDe(e);
    this.curF = null;
    if (PC && e.pointerType === "mouse") { // o mouse só mostra o dia. Com o botão apertado, muda o dia da compra; o clique leva até o cartão
      if (d !== this.state.cursor) this.setState(this.comprando() && this.dedo ? { cursor: d, quando: Math.max(0, d) } : { cursor: d });
      return;
    }
    if (d === this.state.cursor) return;
    if (this.painel().evs.some(x => x.d === d)) vibra(6);
    this.setState(this.comprando() ? { cursor: d, quando: Math.max(0, d) } : { cursor: d, foco: null });
    this.levaTrilhoAte(d);
  }
  pega(e) { this.dedo = true; this.tocou = false; clearTimeout(this.tc); this.marca(e); if (PC) this.levaTrilhoAte(this.diaDe(e)); }
  leva(e) { if (this.dedo || e.pointerType === "mouse") this.marca(e); }
  solta() { this.dedo = false; if (!PC) this.espera(); }
  sai(e) { if (e.pointerType === "mouse" && !this.dedo) this.setState({ cursor: null }); }
  espera(n = 2400) { clearTimeout(this.tc); this.tc = setTimeout(() => { if (this.dedo) return; this.curF = null; this.tocou = false; this.setState({ cursor: null }); }, n); }
  poeMira() {
    const r = this.r, g = this.G;
    if (!r.mira || !r.bandeira || !g) return;
    const c = this.state.cursor != null && this.curF != null ? this.curF : this.noDia(), ve = c != null && c <= g.fim;
    r.mira.style.visibility = r.bandeira.style.visibility = ve ? "visible" : "hidden";
    if (!ve) return;
    const i = Math.floor(c), t = c - i, v = c < 0 ? g.pas[Math.max(0, ANTES + Math.round(c))] : t < 0.001 || !g.l[i + 1] ? g.l[i][1] : g.l[i][1] + (g.l[i + 1][0] - g.l[i][1]) * t;
    r.mira.setAttribute("transform", `translate(${g.X(c).toFixed(1)} 0)`);
    r.mira.lastElementChild.setAttribute("cy", g.Y(v).toFixed(1));
    const w = r.bandeira.offsetWidth;
    r.bandeira.style.left = Math.max(12, Math.min(this.W - w - 12, g.X(c) - w / 2)).toFixed(1) + "px";
  }

  /* ---------- os cartões do que vem e o gráfico andam juntos ---------- */
  casas() { const el = this.r.trilho, l = el ? [...el.querySelectorAll("article")] : []; return l.map(x => Math.min(el.scrollWidth - el.clientWidth, x.offsetLeft - l[0].offsetLeft)); }
  rolaTrilho() {
    if (PC || this.mando || !this.tocou) return;
    const p = this.casas(), E = this.diasTrilho || [], x = this.r.trilho.scrollLeft;
    if (p.length < 2 || p.length !== E.length) return;
    let i = 0;
    while (i < p.length - 2 && x >= p[i + 1]) i++;
    const t = p[i + 1] > p[i] ? Math.max(0, Math.min(1, (x - p[i]) / (p[i + 1] - p[i]))) : 0, d = E[i] + (E[i + 1] - E[i]) * t, n = Math.round(d), perto = Math.round(i + t);
    this.curF = d;
    if (perto !== this.iT) { this.iT = perto; vibra(6); }
    if ((n || null) !== this.state.cursor) this.setState({ cursor: n || null, foco: null }); else this.poeMira();
    this.espera();
  }
  levaTrilhoAte(d) {
    const E = this.diasTrilho || [], p = this.casas();
    if (!p.length || p.length !== E.length) return;
    let m = 0;
    E.forEach((x, i) => { if (Math.abs(x - d) <= Math.abs(E[m] - d)) m = i; });
    if (m !== this.iT) this.vaiCartao(m, p);
  }
  vaiCartao(m, p = this.casas()) { this.iT = m; this.mando = true; clearTimeout(this.tf); this.tf = setTimeout(() => { this.mando = false; }, 700); if (this.r.trilho) this.r.trilho.scrollTo({ left: p[m] || 0, behavior: calmo.matches ? "auto" : "smooth" }); }
  tocaTrilho() { this.tocou = true; this.mando = false; }
  pegaTrilho(e) { this.tocaTrilho(); if (e.pointerType === "mouse") this.arT = { x: e.clientX, l: this.r.trilho.scrollLeft, on: false }; }
  levaTrilho(e) { const a = this.arT; if (!a) return; if (!e.buttons) { this.soltaTrilho(); return; } const d = e.clientX - a.x, el = this.r.trilho; if (!a.on && Math.abs(d) < 6) return; if (!a.on) { a.on = true; el.style.scrollSnapType = "none"; } el.scrollLeft = a.l - d; }
  soltaTrilho() { const a = this.arT; this.arT = null; if (!a || !a.on) return; const el = this.r.trilho, p = this.casas(), x = el.scrollLeft; let m = 0; p.forEach((q, i) => { if (Math.abs(q - x) < Math.abs(p[m] - x)) m = i; }); el.scrollTo({ left: p[m], behavior: "smooth" }); setTimeout(() => { if (this.r.trilho) this.r.trilho.style.scrollSnapType = "x mandatory"; }, 420); }
  solto(e) { return e.pointerType === "mouse" && !e.buttons; }
  parte(e) { const q = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - q.left) / q.width)); }

  /* ---------- folhas que sobem ---------- */
  puxa(e, n, mais) { if (e.target.closest("button")) return; e.currentTarget.setPointerCapture(e.pointerId); this.arrasta = { y: e.clientY, el: this.r[n], mais, d: 0 }; this.arrasta.el.style.transition = "none"; }
  leva2(e) { const a = this.arrasta; if (!a) return; a.d = Math.max(0, e.clientY - a.y); a.el.style.transform = `translateY(${a.d}px)`; }
  larga() { const a = this.arrasta; if (!a) return; this.arrasta = null; a.el.style.transition = ""; if (a.d > 90) { a.el.style.transform = ""; this.fechaFolha(a.mais); } else a.el.style.transform = "translateY(0)"; }
  fechaFolha(mais) { if (this.state.folha === "assistente") cala(); this.setState({ folha: null, cursor: null, digitado: "", n100: 0, n70: 0, guardar: 0, ...mais }); }
  simular(aba, mais) {
    this.curF = null;
    const abre = () => { this.setState({ folha: "simular", aba, cursor: null, foco: null, ...mais }); requestAnimationFrame(() => { const q = this.r.quadro; if (!q) return; const y = q.getBoundingClientRect().bottom + scrollY - (innerHeight - 282); scrollTo({ top: Math.max(0, y), behavior: calmo.matches ? "auto" : "smooth" }); }); };
    if (tela !== "inicio") { A.ir("inicio"); setTimeout(abre, 60); } else abre();
  }

  /* ---------- a tela ---------- */
  renderVals() {
    const s = this.state, on = this["v_" + tela], x = on ? on.call(this, s) : {}, folhas = this.folhas(s), W = (this.W = largura());
    const barra = ["inicio", "dinheiro", "metas", "salario", "agentes"].includes(tela) ? tela : DA_BARRA[tela] || "inicio", cor = k => (barra === k ? "var(--tom)" : "var(--fraco)"), aqui = k => (barra === k ? "page" : null), v = x.v || 0, o = D.ui.oculto && !x.dias && !x.pct;
    const [int0, cent0] = Math.abs(v).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(","), nDias = x.dias ? (Math.abs(v) === 1 ? " dia" : " dias") : "", int = x.dias || x.pct ? String(Math.round(v)) : int0, cifra = (v < 0 && !o ? "−" : "") + "R$", dedo = this.dedo || this.tocou || this.dedoX, tam = o ? 4 : int.length;
    const corpoN = tam > 8 ? 34 : tam > 7 ? 38 : tam > 6 ? 43 : 50, alto = 54;
    return {
      raiz: this.ref("raiz"), mini: this.ref("mini"), gravura: this.ref("gravura"), folhaS: this.ref("folhaS"), folhaA: this.ref("folhaA"), folhaT: this.ref("folhaT"), rolo: this.ref("rolo"), quadro: this.ref("quadro"), mira: this.ref("mira"), bandeira: this.ref("bandeira"), trilho: this.ref("trilho"),
      titulo: PC && tela === "inicio" ? "Painel" : NOMES_T[tela], tituloT: tela === "vista" ? "16px" : "17px", tituloE: tela === "vista" ? "100%" : "114%", temVolta: !["inicio", "dinheiro", "metas", "salario", "agentes"].includes(tela), noPainel: tela === "inicio", temMes: !!x.mesAntes, antesFala: /^\d{4}$/.test(x.mesCurto) ? "Ano anterior" : "Mês anterior", depoisFala: /^\d{4}$/.test(x.mesCurto) ? "Próximo ano" : "Próximo mês", mesAntes: x.mesAntes, mesDepois: x.mesDepois, mesCurto: x.mesCurto || "",
      olhoOn: D.ui.oculto, olhoFala: D.ui.oculto ? "Mostrar os valores" : "Esconder os valores", riscoOlho: D.ui.oculto ? 1 : 0, verAssist: tela === "inicio" ? "none" : "grid", sobraTopo: tela === "inicio" ? "84px" : "20px", forcaRosa: x.semRosa ? 0 : 0.14,
      verNumero: x.semNumero ? "none" : "block", rotulo: x.rotulo || "", resumo: x.resumo || "", corValor: v < 0 ? "#ffab99" : "#ffffff", cifra, verCifra: x.dias || x.pct ? "none" : "inline", corpoN: corpoN + "px", numeroFalado: `${x.rotulo || ""}, ${o ? "valor escondido" : x.dias ? int + nDias : x.pct ? int + "%" : Rv(v)}`,
      miniValor: x.dias ? int + nDias : x.pct ? int + "%" : cifra + " " + (o ? "••••" : int + "," + cent0), rolagem: calmo.matches ? "0s" : dedo ? ".14s" : ".45s", centavos: x.dias ? "\u00a0" + nDias.trim() : x.pct ? "%" : o ? "" : "," + cent0,
      algarismos: [...(o ? "••••" : int)].reverse().map(c => (/\d/.test(c) ? { num: true, t0: "", y: -alto * Number(c) + "px", alto: "540px" } : { num: false, t0: c, y: "0", alto: alto + "px" })),
      temBanco: false, irTopo: () => scrollTo({ top: 0, behavior: calmo.matches ? "auto" : "smooth" }), corPainel: cor("inicio"), corExtrato: cor("dinheiro"), corMetas: cor("metas"), corHoras: cor("salario"), corAgentes: cor("agentes"), aquiAgentes: aqui("agentes"), agTem: agN > 0, agN: String(agN), agFala: plural(agN, "coisa para ver", "coisas para ver"), aquiPainel: aqui("inicio"), aquiExtrato: aqui("dinheiro"), aquiMetas: aqui("metas"), aquiHoras: aqui("salario"), navX: { inicio: 0, dinheiro: 1, metas: 3, salario: 4, agentes: 5 }[barra] * 100 + "%",
      selo: SELO, ...grupoDe(tela), ...x, ...folhas
    };
  }
}

/* ---------- painel ---------- */
const botao = (nome, a, id, cheio) => ({ nome, a, id: id == null ? "" : id, fundo: cheio ? "var(--tom)" : "var(--tom-f)", letra: cheio ? "var(--sobre)" : "var(--tom)" });
const nomeCai = l => juntaNomes(l.map(n => ({ nome: n })));
/** Largura de um texto do gráfico, medida de verdade e guardada. */
let regua, letras = 0;
const medidas = {}, mede = (t, peso) => { const k = letras + "|" + peso + t; if (!(k in medidas)) { regua = regua || document.createElement("canvas").getContext("2d"); regua.font = `${peso} 13px Archivo, sans-serif`; medidas[k] = regua.measureText(t).width; } return medidas[k]; };
Object.assign(Casca.prototype, {
  /** Os nomes do que cai e do que vence: escolhe os lugares em que cabem mais nomes, sem encostar um no outro nem na linha. */
  nomesG(evs, l, X, Y, W, fim) {
    const diaX = x => (x - MARGEM) / (W - MARGEM) * (fim + ANTES) - ANTES;
    const trecho = (a, b) => l.slice(Math.max(0, Math.floor(diaX(a))), Math.max(0, Math.min(fim, Math.ceil(diaX(b))) + 1)).flatMap(([i, j]) => [Y(i), Y(j)]);
    const acima = (x, y, w) => Math.min(y, ...trecho(x, x + w)) - 35, abaixo = (x, y, w) => Math.max(y, ...trecho(x, x + w)) + 8;
    const so = (x, y, w, h) => { if (x < 6 || x + w > W - 2 || y < 12 || y + h > PISOG - 4) return false; const p = trecho(x, x + w); return !p.length || Math.min(...p) > y + h || Math.max(...p) < y - 1; };
    const bate = (a, b) => a.bx < b.bx + b.w + 6 && b.bx < a.bx + a.w + 6 && a.b < b.b + b.h + 2 && b.b < a.b + a.h + 2;
    const pega = (t, n) => evs.filter(e => e.t === t && Math.abs(e.v) >= 1).sort((a, b) => b.v - a.v).slice(0, n);
    const lista = [...pega("cai", 4), ...pega("vence", 3)].map((e, i) => {
      const cai = e.t === "cai", nome = cai ? nomeCai(e.nomes).replace(/^(.{17}).{2,}$/, "$1…") : e.nomes.length > 1 ? "Contas" : e.nomes[0].replace(/^(.{14}).{2,}$/, "$1…"), valor = (cai ? "+" : "−") + Math.round(e.v).toLocaleString("pt-BR");
      const wn = mede(nome, 400), wv = mede(valor, 600), w = cai ? Math.max(wn, wv) : wn + 5 + wv, h = cai ? 30 : 16, x = X(e.d), y = Y(cai ? Math.max(l[e.d][0] + e.v, l[e.d][1]) : l[e.d][1]), esq = x - 10 - w;
      const jeitos = (cai ? [[x - 2, acima(x - 2, y, w), 0], [esq, y - 4, 1], [esq, y - 20, 1], [x - w + 2, acima(x - w + 2, y, w), 1], [x - w / 2, acima(x - w / 2, y, w), 0], [esq, acima(esq, 999, w + 6), 1]] : [[x + 8, abaixo(x + 8, y, w), 0], [x - 8 - w, abaixo(x - 8 - w, y, w), 0], [x + 8, abaixo(x + 8, y, w) + 18, 0]])
        .filter(([a, b]) => so(a, b, w, h)).map(([a, b, fim]) => ({ bx: a, b, w, h, r: { d: e.d, x: (cai && fim ? a + w : a).toFixed(1) + "px", y: (b + 11).toFixed(1) + "px", lado: cai && fim ? "end" : "start", nome, valor, vx: cai ? 0 : (wn + 5).toFixed(1), vy: cai ? 15 : 0, ve: 1 } }));
      return { jeitos, peso: (cai ? 12 : 4) - i * 0.5 };
    });
    const resto = lista.map((_, i) => lista.slice(i).reduce((a, x) => a + (x.jeitos.length ? x.peso : 0), 0));
    let melhor = { nota: -1, caixas: [] };
    const tenta = (i, caixas, nota) => {
      if (i === lista.length) { if (nota > melhor.nota) melhor = { nota, caixas }; return; }
      if (nota + resto[i] <= melhor.nota) return;
      lista[i].jeitos.forEach((j, k) => { if (!caixas.some(c => bate(c, j))) tenta(i + 1, [...caixas, j], nota + lista[i].peso - k * 0.3); });
      tenta(i + 1, caixas, nota);
    };
    tenta(0, [], 0);
    return melhor.caixas.map(c => ({ ...c.r, bx: c.bx, w: c.w, alto: c.b < 44 }));
  },
  /** O gráfico do livre: o que passou, o que vem e o que a pessoa está simulando. */
  grafico(s) {
    const P = this.painel(), q = this.simula(s), base = P.l, l = this.com(base, q), [, fim, alvoD] = this.faixas()[s.faixa], W = largura(), curta = fim <= 80;
    const todos = [...l.slice(0, fim + 1), ...base.slice(0, fim + 1)].flat().concat(P.passado), alto = Math.max(...todos, 60), fundo = Math.min(0, ...todos), passo = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000].find(x => alto / x <= 3.6) || 200000, max = Math.max(alto * 1.06, passo * 2.2), min = fundo * 1.15;
    const X = d => MARGEM + (d + ANTES) / (fim + ANTES) * (W - MARGEM), Y = v => PISOG - (v - min) / (max - min) * (PISOG - TOPOG), p2 = (x, y) => x.toFixed(1) + " " + y.toFixed(1), zero = Y(0);
    const traco = z => "M" + p2(X(0), Y(z[0][1])) + z.slice(1).map(([a, b], i) => "L" + p2(X(i + 1), Y(a)) + "L" + p2(X(i + 1), Y(b))).join("");
    const linhaD = traco(l), areaD = linhaD + "L" + p2(X(DIASG), zero) + "L" + p2(X(0), zero) + "Z", pas = P.passado, passadoD = "M" + p2(X(-ANTES), Y(pas[0])) + pas.slice(1).map((v, i) => "L" + p2(X(i + 1 - ANTES), Y(pas[i])) + "L" + p2(X(i + 1 - ANTES), Y(v))).join("");
    const evs = P.evs.filter(e => (e.t === "cai" || e.t === "vence" || e.t === "guarda") && e.d <= fim);
    this.G = { X, Y, l, pas, fim };
    const rotulos = curta && !D.ui.oculto ? this.mem("nomes" + [fim, W, max, min, q.extra, q.extraD, q.preco, q.preco ? q.quando : 0, q.guardar, letras], () => this.nomesG(evs.map(e => (q.extra && e.t === "cai" && e.d === q.extraD ? { ...e, v: cent(e.v + q.extra) } : e)), l, X, Y, W, fim)).map(r => ({ ...r })) : [];
    const c = this.noDia(s);
    // some o nome que ficaria debaixo do dedo
    if (c != null) rotulos.forEach(r => { const x = X(c), lado = r.alto ? 34 : 5; if (Math.abs(c - r.d) < 1.2 || (x > r.bx - lado && x < r.bx + r.w + lado)) r.ve = 0; });
    const eixo = [[0, "hoje"]], poeE = (d, nome) => { if (X(d) < W - 16 && eixo.every(e => Math.abs(X(e[0]) - X(d)) >= 46)) eixo.push([d, nome]); };
    if (curta) { if (alvoD) poeE(alvoD, entreDias(dd(alvoD))); evs.filter(e => e.t === "cai").sort((a, b) => b.v - a.v).forEach(e => poeE(e.d, entreDias(dd(e.d)))); evs.filter(e => e.t === "vence").forEach(e => poeE(e.d, entreDias(dd(e.d)))); } else for (let m = somaMes(mesHoje(), 1); dn(m + "-01") <= fim; m = somaMes(m, 1)) poeE(dn(m + "-01"), mesDe(m).slice(0, 3));
    const fo = s.foco === "entra" || s.foco === "sai" ? s.foco : null;
    return {
      l, fim, c, zeroY: zero.toFixed(1), linhaD, linhaC: css(linhaD), areaD, areaC: css(areaD), passadoD, passadoC: css(passadoD), baseD: l === base ? "M0 0" : traco(base), baseVe: l === base ? 0 : 1, hojeX: X(0).toFixed(1), hojeY: Y(l[0][1]).toFixed(1), hojeYc: Y(l[0][1]).toFixed(1) + "px", tempoG: calmo.matches ? "0s" : s.folha === "simular" ? ".22s" : ".45s",
      escalaG: [0, 1, 2, 3].map(i => ({ y: Y(i * passo).toFixed(1) + "px", ve: Y(i * passo) < 24 ? 0 : 1, cor: i ? "var(--hg)" : "var(--hs-40)", nome: !i || D.ui.oculto ? "" : passo * i >= 1000 ? (passo * i / 1000).toLocaleString("pt-BR") + " mil" : passo * i })),
      nosD: curta ? evs.filter(e => e.t !== "guarda").map(e => "M" + p2(X(e.d), Y(l[e.d][1])) + "h0").join("") || "M0 0" : "M0 0", focoCor: fo === "entra" ? "#62e0ab" : "#ff9f8a", focoD: fo ? evs.filter(e => (fo === "entra") === (e.t === "cai")).map(e => "M" + p2(X(e.d), Y(l[e.d][0])) + "L" + p2(X(e.d), Y(l[e.d][1]))).join("") || "M0 0" : "M0 0",
      rotulosG: rotulos, eixoG: eixo.map(([d, nome]) => ({ x: X(d).toFixed(1), nome }))
    };
  },
  v_inicio(s) {
    const g = this.grafico(s), P = this.painel(), { l, fim, c } = g, livre = P.livre, q = this.simula(s), compra = this.comprando(s), fx = this.faixas(), novo = !D.sal.bruto && !D.receb.length && !D.gastos.length, b = temBanco();
    const prox = P.evs.find(e => e.t === "cai"), longe = !PC && c != null && c !== 0, dataDoDia = px => D.datas.find(x => x.data === dd(px));
    let v = livre - q.guardar, rotulo = q.guardar ? "Livre depois de guardar" : "Livre para gastar", resumo = !prox ? (novo ? "Vamos começar pelo salário" : b ? `No banco: ${R(saldoBanco())}` : "Nada marcado para cair") : b ? `No banco: ${R(saldoBanco())}. ${prox.nomes.length === 1 && prox.nomes[0].length < 15 ? prox.nomes[0] : "Cai mais"} ${quando(prox.data)}` : `${nomeCai(prox.nomes)}: ${R(prox.v)} ${quando(prox.data)}`;
    if (longe) {
      v = c < 0 ? P.passado[Math.max(0, ANTES + c)] : l[Math.min(c, DIASG)][1];
      rotulo = (c < 0 ? "Livre em " : compra ? "Com a compra, em " : "Previsto para ") + diaMes(dd(c));
      const e = P.evs.filter(x => x.d === c && x.t !== "guarda"), cai = e.find(x => x.t === "cai"), ven = e.find(x => x.t === "vence"), dt = dataDoDia(c), dif = v - livre;
      resumo = compra && c === s.quando ? "Compra de " + R(s.preco) : cai ? `Cai: ${nomeCai(cai.nomes)}, ${R(cai.v)}` : ven ? `Vence: ${ven.nomes.length > 1 ? plural(ven.nomes.length, "conta", "contas") : ven.nomes[0]}, ${R(ven.v)}` : dt ? dt.nome : Math.abs(dif) < 1 ? "Igual a hoje" : R(Math.abs(dif)) + (dif > 0 ? " a mais que hoje" : " a menos que hoje");
    }
    /* os cartões: primeiro o que fazer agora, depois o que vem */
    const passos = this.mem("passos", () => (novo ? [] : passosDeAgora())), cartoes = passos.map((p, i) => ({
      d: 0, passo: p.a, quando: passos.length > 1 ? `Agora, ${i + 1} de ${passos.length}` : "Agora", falta: "", nome: p.nome, valor: "", cor: "", depois: p.sub,
      botoes: p.a === "trabalhei" ? [botao(p.nao[0], p.nao[1], p.id, false), botao("A 70%", "trabalhei70", p.id, true), botao("A 100%", "trabalhei", p.id, true)] : [...(p.nao ? [botao(p.nao[0], p.nao[1], p.id)] : []), botao(p.botao, p.a, p.id, true)]
    }));
    const h = hoje();
    P.evs.filter(e => e.data > h && e.d <= 75).slice(0, 14).forEach(e => {
      const sinal = e.t === "cai" || e.t === "volta" ? "+ " : e.t === "data" ? "" : "− ", m = e.meta && acha(D.metas, e.meta), ids = e.ids.filter(Boolean), fica = l[e.d][1];
      const nome = e.t === "cai" ? nomeCai(e.nomes) : e.t === "vence" ? (e.nomes.length > 1 ? plural(e.nomes.length, "conta", "contas") : e.nomes[0]) : e.t === "guarda" ? "Guardar em " + nomeMeta(m) : e.t === "volta" ? e.nome + " devolve" : e.nome;
      cartoes.push({
        d: e.d, passo: "", quando: diaMes(e.data), falta: quando(e.data), nome, valor: e.t === "data" ? "" : sinal + R(e.v), cor: sinal === "+ " ? "var(--entra)" : "var(--tinta)", depois: e.t === "data" ? (e.v ? `${R(e.v)} separados para gastar. ` : "") + `Você chega com ${R(fica)} livres` : e.t === "volta" ? "Combinou para este dia" : `Depois fica ${R(fica)}`,
        botoes: e.t === "cai" ? [ids.length === e.ids.length ? botao("Já caiu", "caiuDia", ids.join(" "), false) : botao("Ver a conta", "verFolha", e.data)] : e.t === "vence" ? [e.ids.length === 1 ? botao("Já paguei", "pagar", e.ids[0]) : botao("Ver", "ir", "contas")] : e.t === "guarda" ? [botao("Ver", "ir", "habitos")] : e.t === "volta" ? [botao("Lembrar", "lembrar", e.id)] : [botao("Ver", "verData", e.id)]
      });
    });
    this.diasTrilho = cartoes.map(x => x.d);
    /* entra, sai e menor saldo do período */
    let entra = 0, sai = 0, menor = Infinity, menorD = 0;
    for (let i = 0; i <= fim; i++) { if (l[i][1] < menor) { menor = l[i][1]; menorD = i; } if (i) { const pr = l[i - 1][1]; const ev = P.evs.filter(e => e.d === i); ev.forEach(e => { if (e.t === "cai") entra += e.v; else if (e.t === "vence" || e.t === "guarda") sai += e.v; }); sai += Math.max(0, pr - l[i][0]); } }
    if (q.extra && q.extraD <= fim) entra += q.extra;
    if (q.preco && q.quando <= fim) sai += q.preco;
    const ate = "até " + entreDias(dd(fim)), dicas = this.dicas(), iD = s.dica % Math.max(1, dicas.length), vivas = metasVivas(), guardado = soma(D.metas.filter(m => !m.feita), m => C.resta(m));
    const lendoB = b && lendo, tt = C.totais(D), inv = investido(), onde = [["Livre", livre, "dinheiro", "var(--tom)"], ["Nas metas", soma(D.metas, C.naConta), "metas", RISCAT], ["Investido", inv, "sobra", "var(--tom-38)"], ["Emprestado", tt.fora, "deve", "repeating-linear-gradient(0deg, var(--tom) 0 1.6px, transparent 1.6px 4px)"]].filter(x => Math.abs(x[1]) >= 0.005);
    return {
      temOnde: !novo && (onde.length > 1 || b), ondeTotal: `${b ? "No banco" : "Na conta"}: ${R(quantoTem())}`, onde: onde.map(([nome, x, id, cor]) => ({ nome, id, cor, valor: R(x), parte: Math.max(0, x), letra: x < 0 ? "var(--sai)" : "var(--tinta)" })),
      ...g, v, rotulo, resumo, temBanco: b && !longe, atualiza: () => { if (D.banco.erro) A.banco(); else { atualizaBanco(); this.forceUpdate(); } }, banco: lendoB ? "Lendo o banco…" : b && D.banco.erro ? `${D.banco.nome} parou` : b ? `${D.banco.nome}, ${bancoQuando()}` : "", bancoFala: "Ler o banco agora", bancoGira: lendoB ? "gira" : "",
      falaGrafico: `Gráfico do dinheiro livre: ${R(livre)} hoje e ${R(l[fim][1])} previstos para ${diaMes(dd(fim))}`, pega: this.pega, leva: this.leva, solta: this.solta, sai: this.sai,
      bandeiraTexto: c == null ? "" : PC ? this.diaNoMouse(c, l) : compra ? "Comprar em " + entreDias(dd(Math.max(0, c))) : c === 0 ? "hoje" : entreDias(dd(c)),
      faixas: fx.map(([nome], i) => ({ nome, on: i === s.faixa, letra: noTopo(i === s.faixa), vai: () => this.setState({ faixa: i, cursor: null }) })), faixaX: vaiX(s.faixa),
      temComeco: novo, comeco: novo ? cartaoComeco() : "", temVem: !novo, rolaTrilho: this.rolaTrilho, tocaTrilho: this.tocaTrilho, pegaTrilho: this.pegaTrilho, levaTrilho: this.levaTrilho, soltaTrilho: this.soltaTrilho,
      cartoes: cartoes.length ? cartoes : [{ d: 0, passo: "", quando: "Agora", falta: "", nome: "Nada para receber", valor: "", cor: "", depois: "Calcule o salário e lance as datas", botoes: [botao("Calcular", "ir", "salario", true)] }],
      medidas: [["entra", "Entra", entra, ate], ["sai", "Sai", sai, ate], ["menor", "Menor saldo", menor, menorD ? "em " + entreDias(dd(menorD)) : "hoje"]].map(([id, nome, x, sub], i) => ({ nome, valor: Rn(x, 0), sub, on: s.foco === id, recuo: i ? "14px" : "0px", marca: s.foco === id ? ["var(--entra)", "var(--sai)", "var(--tom)"][i] : "transparent", risco: i ? "1px solid var(--linha)" : "0 solid transparent", vai: () => { this.curF = null; const lig = s.foco !== id; this.setState({ foco: lig ? id : null, cursor: id === "menor" && lig ? menorD : null }); scrollTo({ top: 0, behavior: calmo.matches ? "auto" : "smooth" }); } })),
      verVoz: podeOuvir ? "grid" : "none", temFolga: !!C.folgaDe(D, h), daFolga: this.mem("folga", cartaoFolga), temHoje: !novo && !C.folgaDe(D, h), doDia: this.mem("doDia", cartaoHoje), guardadoTotal: guardado ? Rn(guardado, 0) + " guardados" : "", semMetas: !vivas.length,
      alvos: vivas.slice(0, 4).map(m => this.alvoDe(m)), renderCurto: this.renderCurto(),
      acoes: [["Trabalhar mais", "M2 26L20 28.5V18L44 21V13L70 16.5", "M2 26L20 28.5V18L44 21V3.5L70 7", "extra"], ["Comprar algo", "M2 18L20 20.5V10L44 13V5L70 8.5", "M2 18L20 20.5V10L32 11.5V21L44 22.5V14.5L70 18", "compra"], ["Guardar agora", "M2 16L20 18.5V8L44 11V3L70 6.5", "M2 25L20 27.5V17L44 20V12L70 15.5", "guardar"]].map(([nome, base, traco, aba]) => ({ nome, base, traco, vai: () => (aba === "extra" && !D.sal.bruto ? A.cfgSalario() : this.simular(aba)) })),
      temDica: dicas.length > 0, dicaTexto: dicas.length ? dicas[iD][0] : "", dicaBotao: dicas.length ? dicas[iD][1] : "", dicaVai: dicas.length ? dicas[iD][2] : null, dicaN: dicas.length > 1 ? `${iD + 1} de ${dicas.length}` : "", verOutra: dicas.length > 1 ? "grid" : "none", outraDica: () => this.setState({ dica: iD + 1 }), abreClaude: () => A.claude()
    };
  },
  /** No PC, o que o mouse mostra em cima do dia: a data, o livre e o que cai ou vence nele. */
  diaNoMouse(c, l) {
    const P = this.painel(), v = c < 0 ? P.passado[Math.max(0, ANTES + c)] : l[Math.min(c, DIASG)][1], e = P.evs.filter(x => x.d === c && c > 0), cai = e.find(x => x.t === "cai"), ven = e.find(x => x.t === "vence"), nota = cai ? `cai ${nomeCai(cai.nomes)}, ${R(cai.v)}` : ven ? `vence ${ven.nomes.length > 1 ? plural(ven.nomes.length, "conta", "contas") : ven.nomes[0]}, ${R(ven.v)}` : "";
    return `${c === 0 ? "Hoje" : diaMes(dd(c))}: ${R(v)} ${v < 0 ? "" : "livres"}${nota ? " (" + nota + ")" : ""}`.replace(" (", "(").replace("(", " (");
  },
  renderCurto() { const g = soma(D.metas.filter(m => !m.feita), m => C.resta(m)); return g >= 1 ? `Perto de ${Rn(C.rende(g, 1, taxasHoje()).cdi, 0)} por mês no CDB` : "CDB, Tesouro, poupança, dólar e euro"; },
  /** O desenho e o andamento de uma meta. */
  alvoDe(m) {
    const p = m.alvo ? parteDe(m) : 0.62, a = arteDe(m), fim = this.mem("plano", () => C.plano(D, hoje())).fim[m.id];
    return { id: m.id, nome: esc(nomeMeta(m)) && nomeMeta(m), g: a, quadro: a.quadro, corte: `inset(${((1 - p) * 100).toFixed(1)}% 0 0 0)`, acesa: p >= 1 && m.alvo ? 1 : 0, pctTexto: m.alvo ? pct(m) : Rn(m.guardado, 0), quandoCurto: !m.alvo ? "guardados" : cheia(m) ? "completa" : fim ? (fim <= hoje() ? "dá para completar hoje" : "em " + (dn(fim) < 300 ? diaMes(fim) : nomeMes(fim.slice(0, 7)))) : `faltam ${Rn(faltaMeta(m), 0)}` };
  },
  /** Dicas com os números da pessoa. Não mandam comprar nada nem prometem o que vai acontecer. */
  dicas() {
    return this.mem("dicas", () => {
      const l = [], h = hoje(), t = C.totais(D), m = metasAbertas()[0], fim = m && this.mem("plano", () => C.plano(D, h)).fim[m.id], cats = C.porCategoria(D, mesHoje()), tot = soma(cats, x => x.v), guardado = soma(D.metas.filter(x => !x.feita), x => C.naConta(x)), folga = cent(t.livre - C.deixar(D, mesHoje()));
      if (m && fim && folga >= 50) { const v = Math.min(folga, faltaMeta(m)), novoFim = (() => { const S = JSON.parse(JSON.stringify(D)), y = S.metas.find(x => x.id === m.id); y.guardado = cent(y.guardado + v); return C.plano(S, h).fim[m.id]; })(); if (v >= faltaMeta(m)) l.push([`Guardar ${Rn(v, 2)} hoje completa ${nomeMeta(m)}.`, "Simular", () => this.simular("guardar", { meta: m.id, guardar: v })]); else if (novoFim && novoFim < fim) l.push([`Guardando ${Rn(Math.floor(v / 10) * 10, 0)} hoje, ${nomeMeta(m)} fica pronta em ${quandoFica(novoFim)}, em vez de ${quandoFica(fim)}.`, "Simular", () => this.simular("guardar", { meta: m.id, guardar: Math.floor(v / 10) * 10 })]); }
      if (D.sal.bruto) { const x = this.extras(0, 2); if (x.mais > 0) l.push([`Dois dias a 70% dão mais ${R(x.mais)} limpos em ${diaMes(x.data)}.`, "Simular", () => this.simular("extra", { n100: 0, n70: 2 })]); }
      if (D.sal.bruto && m && faltaMeta(m) >= 50 && faltaMeta(m) <= 5000) { const f = C.folhasAbertas(D, h, 1)[0].f, r = C.paraGanhar(D, faltaMeta(m), f, h), j = r.chega && r.jeitos[0]; if (j) l.push([`Faltam ${R(faltaMeta(m))} para ${nomeMeta(m)}. Esse valor cai a mais em ${diaMes(r.data)} com ${C.nomeDias(j.dias)}.`, "Ver os dias", () => fGanhar({ v: faltaMeta(m), f })]); }
      const peq = C.pequenos(D, mesHoje());
      if (peq.n >= 5) l.push([`Neste mês, ${peq.n} gastos de até R$\u00a0${peq.ate} somaram ${R(peq.v)}.`, "Ver", () => A.verResumo(mesHoje())]);
      if (cats[0] && tot >= 50) l.push([`${cats[0].cat} foi o que mais pesou em ${mesDe(mesHoje())}: ${R(cats[0].v)}, ${Math.round(cats[0].v / tot * 100)}% dos gastos.`, "Ver", () => { this.filtro = cats[0].cat; A.verGastos(); }]);
      if (guardado >= 100) l.push([`Rendendo no CDB, os ${Rn(guardado, 0)} que você já guardou dariam perto de ${Rn(C.rende(guardado, 1, taxasHoje()).cdi, 0)} por mês. Se tiver interesse, compare as opções.`, "Comparar", () => { D.ui.sobra = sobraV = cent(Math.round(guardado)); salvar(); A.ir("sobra"); }]);
      if (!D.limite && tot) l.push(["Com um limite para o mês, o app mostra quanto dá para gastar por dia.", "Pôr um limite", () => A.limite()]);
      if (D.metas.some(x => !x.feita && !x.hab) && D.sal.bruto) l.push(["Escolha uma parte de cada pagamento para guardar, e o app lembra você no dia.", "Escolher", () => A.ir("habitos")]);
      return l;
    });
  }
});

/* ---------- folhas: simulador, teclado, assistente, tudo, dica e semana ---------- */
const fatia = (a, b) => { const P = (r, x) => (110 + r * Math.sin(x)).toFixed(1) + " " + (110 - r * Math.cos(x)).toFixed(1), g = b - a > Math.PI ? 1 : 0; b = Math.min(b, a + 6.28); return "M" + P(106, a) + "A106 106 0 " + g + " 1 " + P(106, b) + "L" + P(60, b) + "A60 60 0 " + g + " 0 " + P(60, a) + "Z"; };
Object.assign(Casca.prototype, {
  folhas(s) {
    const aberta = f => (s.folha === f ? "translateY(0)" : "translateY(106%)"), ve = f => (s.folha === f ? "visible" : "hidden"), fecha = () => this.fechaFolha();
    const x = {
      temFundo: !!s.folha && s.folha !== "simular", fecha, ySimular: aberta("simular"), vSimular: ve("simular"), yGasto: aberta("gasto"), vGasto: ve("gasto"), yDica: aberta("dica"), vDica: ve("dica"), yAssistente: aberta("assistente"), vAssistente: ve("assistente"), yTudo: aberta("tudo"), vTudo: ve("tudo"), ySemana: aberta("semana"), vSemana: ve("semana"),
      puxaS: e => this.puxa(e, "folhaS"), puxaA: e => this.puxa(e, "folhaA"), puxaT: e => this.puxa(e, "folhaT"), leva2: this.leva2, larga: this.larga
    };
    // o que está fechado fica como estava, para sumir inteiro
    for (const f of ["Simular", "Teclado", "Assistente", "Tudo", "Dica", "Semana"]) { const k = f === "Teclado" ? "gasto" : f.toLowerCase(); if (s.folha === k || !this["f" + f]) this["f" + f] = this["folha" + f](s); Object.assign(x, this["f" + f]); }
    return x;
  },
  folhaSimular(s) {
    const y = {}, livre = C.totais(D).livre, vivas = metasVivas(), m = acha(vivas, s.meta) || metasAbertas()[0] || vivas[0], max = Math.max(10, Math.floor(Math.max(0, livre) / 10) * 10), liga2 = on => ({ risco: on ? "var(--tom)" : "var(--linha)", fundo: on ? "var(--tom-f)" : "transparent", letra: on ? "var(--tom)" : "var(--tinta)" });
    let resposta = "", respostaMais = "", corResposta = "var(--tinta)", melhorD = -1;
    if (s.folha === "simular" && s.aba === "compra") {
      const P = this.painel().l, fim = this.faixas()[s.faixa][1], ate = Math.max(fim, 60);
      for (let d = 0; d <= DIASG - 2 && melhorD < 0; d++) if (P.slice(d, DIASG).every(z => z[1] >= s.preco)) melhorD = d;
      const dep = P.slice(0, ate + 1).map((z, d) => (d >= s.quando ? z[1] - s.preco : Infinity)), mn = Math.min(...dep), md = dep.indexOf(mn);
      if (!s.preco) resposta = "Escolha o preço.";
      else if (mn >= 0) { resposta = "Cabe."; corResposta = "var(--entra)"; respostaMais = `O menor livre fica ${R(mn)}, em ${entreDias(dd(md))}.`; } else { resposta = "Não cabe."; corResposta = "var(--sai)"; respostaMais = `Em ${entreDias(dd(md))} faltariam ${R(-mn)}.`; }
    }
    const temMelhor = s.aba === "compra" && s.preco > 0 && melhorD >= 0 && melhorD !== s.quando && resposta[0] === "N", ex = this.extras(s.n100, s.n70), j = D.sal.jornada[0] || 8, um = k => { const a = this.extras(s.n100 + (k === "n100" ? 1 : 0), s.n70 + (k === "n70" ? 1 : 0)); return cent(a.mais - ex.mais); }, guardar = Math.min(s.guardar, max);
    return Object.assign(y, {
      abas: [["extra", "Hora extra"], ["compra", "Compra"], ["guardar", "Guardar"]].map(([id, nome]) => ({ nome, on: id === s.aba, letra: id === s.aba ? "var(--tinta)" : "var(--fraco)", risco: id === s.aba ? "var(--tom)" : "transparent", vai: () => this.setState({ aba: id, cursor: null }) })),
      naExtra: s.aba === "extra", naCompra: s.aba === "compra", naGuardar: s.aba === "guardar", fechaSimular: () => this.fechaFolha(),
      passos: [["n100", "Dias a 100%"], ["n70", "Dias a 70%"]].map(([k, nome]) => ({ nome, sub: D.ui.oculto ? fmtHoras(j) + " horas cada" : `+ ${R(um(k))} limpos`, n: s[k], menosFala: "Menos " + nome, maisFala: "Mais " + nome, menos: () => this.setState({ [k]: Math.max(0, s[k] - 1) }), mais: () => this.setState({ [k]: Math.min(20, s[k] + 1) }) })),
      seiValor: () => { this.fechaFolha(); fGanhar(); }, caiTexto: `Cai em ${diaMes(ex.data)}`, caiFev: R(ex.com ? ex.com.resto : 0),
      compraDia: "Comprar " + (s.quando ? "em " + diaMes(dd(s.quando)) : "hoje"), compraValor: Rn(s.preco, 0), preco: s.preco, precoP: s.preco / 60 + "%", mudaPreco: e => this.setState({ preco: Number(e.target.value) }),
      resposta, respostaMais, corResposta, temMelhor, semMelhor: !temMelhor, melhor: "Primeiro dia que cabe: " + (melhorD > 0 ? diaMes(dd(melhorD)) : "hoje"), vaiMelhor: () => this.setState({ quando: melhorD, cursor: null, faixa: melhorD > this.faixas()[0][1] ? (melhorD > 90 ? 2 : 1) : s.faixa }), verParcelas: () => { const v = s.preco; this.fechaFolha(); fPosso({ v, vezes: 1 }); },
      alvosS: vivas.slice(0, 6).map(z => ({ nome: nomeMeta(z), on: z === m, ...liga2(z === m), vai: () => this.setState({ meta: z.id }) })), guardar, guardarMax: max, guardarP: guardar / max * 100 + "%", guardarValor: Rn(guardar, 0), mudaGuardar: e => this.setState({ guardar: Number(e.target.value) }),
      guardarFrase: !m ? "Crie uma meta primeiro" : livre < 1 ? "Não tem dinheiro livre agora" : guardar ? (m.alvo ? `${nomeMeta(m)} chega a ${Math.min(100, Math.round((m.guardado + doFgts(m) + guardar) / m.alvo * 100))}%` : `${nomeMeta(m)} fica com ${R(cent(m.guardado + guardar))}`) : "Arraste para escolher quanto",
      guardarFundo: guardar && m ? "var(--tom)" : "var(--campo)", guardarLetra: guardar && m ? "var(--sobre)" : "var(--fraco)", guardarTexto: guardar && m ? "Guardar " + Rn(guardar, 0) : "Guardar",
      confirmaGuardar: () => { if (!guardar || !m || livre < guardar) return; const v = m.alvo ? Math.min(guardar, faltaMeta(m)) : guardar; this.fechaFolha(); muda(() => guardaNa(m, v), `${R(v)} em ${nomeMeta(m)}`); toque(); }
    });
  },
  /** Um gasto em poucos toques: o valor, a categoria e pronto. */
  folhaTeclado(s) {
    const v = Number(s.digitado || 0) / 100, livre = C.totais(D).livre, rep = s.folha === "gasto" ? C.repetidos(D, hoje()).slice(0, 4) : [];
    return {
      digitado: fmt(v), corDigitado: v ? "var(--tinta)" : "var(--fraco)", ficaLivre: !v ? "" : D.ui.oculto ? "" : v > livre ? `Passa ${R(cent(v - livre))} do livre` : `Ficam ${R(cent(livre - v))} livres`,
      categorias: CATEGORIAS.map(nome => ({ nome, on: nome === s.cat, risco: nome === s.cat ? "var(--tom)" : "var(--linha)", fundo: nome === s.cat ? "var(--tom-f)" : "transparent", letra: nome === s.cat ? "var(--tom)" : "var(--tinta)", vai: () => this.setState({ cat: nome }) })),
      teclas: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", ""].map(t => ({ t, apaga: !t, fala: t || "Apagar", vai: () => { vibra(3); this.setState(q => ({ digitado: !t ? q.digitado.slice(0, -1) : (q.digitado + t).replace(/^0+/, "").slice(0, 9) })); } })),
      temRep: rep.length > 0 && !v, repetidos: rep.map(r => ({ nome: r.nome, valor: Rn(r.valor), vai: () => { this.fechaFolha(); anotar({ nome: r.nome, valor: r.valor, data: hoje(), cat: r.cat }, `Gasto anotado: ${r.nome}, ${R(r.valor)}`); } })),
      anota: () => { if (!v) return; const c = s.cat; this.fechaFolha(); anotar({ nome: c, valor: v, data: hoje(), cat: c }, `${c}, ${R(v)}`); }, maisOpcoes: () => { const e = { tipo: "gasto", valor: v || null, cat: s.cat }; this.fechaFolha(); fNovo(e); }, recebi: () => { this.fechaFolha(); fNovo({ tipo: "receb", valor: v || null }); },
      semQuanto: !v, anotaFundo: v ? "var(--tom)" : "var(--campo)", anotaLetra: v ? "var(--sobre)" : "var(--fraco)", anotaTexto: v ? "Anotar " + Rv(v) : "Digite o valor"
    };
  },
  folhaAssistente(s) {
    return {
      conversa: this.conversa.map((m, i) => ({ lado: m.eu ? "flex-end" : "flex-start", larg: m.eu ? "82%" : "100%", todo: m.eu ? "auto" : "100%", fundo: m.eu ? "var(--tom)" : "transparent", letra: m.eu ? "var(--sobre)" : "var(--tinta)", margem: m.eu ? "10px 14px" : "0", texto: m.eu ? m.texto : escondeR(m.texto), temRot: !!m.rot, rot: escondeR(m.rot || ""), temValor: m.valor != null, valor: typeof m.valor === "number" ? R(m.valor) : m.valor || "", linhas: (m.linhas || []).map(([n, v]) => ({ n, v: R(v) })), temLinhas: !!(m.linhas && m.linhas.length > 1),
        botoes: [...(m.fala && podeFalar() && !D.ui.oculto ? [{ nome: falando && this.fala === i ? "Parar" : "Ouvir", vai: () => { if (falando) cala(); else { this.fala = i; diz(m.fala); } this.forceUpdate(); } }] : []), ...(m.botoes || [])] })),
      temPensa: !!s.pensa, pensa: s.pensa, escrito: s.escrito, escreve: e => this.setState({ escrito: e.target.value }), envia: e => { e.preventDefault(); const t = s.escrito.trim(); if (!t) return; this.setState({ escrito: "" }); entende(t, veioDaVoz); },
      prontasLado: this.conversa.length > 1 ? "row" : "column", prontasAlto: this.conversa.length > 1 ? "44px" : "48px", prontas: ideiasDePergunta().slice(0, this.conversa.length > 1 ? 9 : 6).map(nome => ({ nome, vai: () => entende(nome) })), temVoz: !!(nat && nat.ouvir), dicaCaixa: IPHONE && veioDaVoz ? "Toque no microfone do teclado" : "Pergunte ou anote"
    };
  },
  /** O iPhone só abre o teclado se a caixa ganhar o foco dentro do mesmo toque: por isso a folha aparece sem deslizar. */
  focaPergunta() {
    this.agora();
    const f = this.r.folhaA, i = f && f.querySelector("input");
    if (!i) return;
    f.style.transition = "none"; f.style.visibility = "visible";
    i.focus({ preventScroll: true });
    requestAnimationFrame(() => { f.style.transition = ""; });
  },
  desce() { requestAnimationFrame(() => requestAnimationFrame(() => { const el = this.r.rolo; if (el) el.scrollTo({ top: el.scrollHeight, behavior: calmo.matches ? "auto" : "smooth" }); })); }
});
/** Uma resposta na conversa. "r" vem de contas.js; sem ele, procura no guia. */
function fPergunta(q = "", r = null) {
  if (F) fecha();
  if (!q) { casca.setState({ folha: "assistente", cursor: null, foco: null }); return; }
  const g = r ? null : noGuia(q), l = [...casca.conversa, { eu: true, texto: q }], fechaE = (a, id) => () => { casca.fechaFolha(); A[a](id === undefined ? "" : id); };
  l.push(r ? { texto: r.fala, fala: r.fala, rot: r.v != null || r.n != null ? r.rot || "" : "", valor: r.n != null ? String(r.n) : r.v != null ? r.v : null, linhas: r.linhas, botoes: r.ver ? [{ nome: r.ver.nome, vai: fechaE(r.ver.a, r.ver.id) }] : [] }
    : g ? { texto: g[2].replace(/<[^>]+>/g, ""), rot: g[1], botoes: [{ nome: "Abrir", vai: fechaE(g[3], g[4] || "") }] }
      : { texto: "Essa eu não sei responder com os seus números. Pergunte sobre gastos, pagamentos, metas, datas ou horas extras. Se quiser, mande a pergunta para o Claude, com um resumo dos seus números.", botoes: [{ nome: "Perguntar ao Claude", vai: () => A.claude(q) }] });
  casca.conversa = l.slice(-40);
  casca.fala = casca.conversa.length - 1; // a que está sendo falada, se for
  casca.setState({ folha: "assistente", cursor: null, foco: null });
  casca.desce();
}
Object.assign(Casca.prototype, {
  folhaTudo() {
    const barras = (l, larg) => l.map(([x, y, h]) => (h > 0.3 ? `M${x.toFixed(1)} ${(y - h).toFixed(1)}h${larg}v${h.toFixed(1)}h-${larg}z` : "")).join("") || "M0 0", vz = "M0 0", m0 = mesHoje();
    const T = Array.from({ length: 12 }, (_, i) => C.contasDe(D, somaMes(m0, i))).map(l => [soma(l.filter(c => !c.vezes), c => c.valor), soma(l.filter(c => c.vezes), c => c.valor)]), M = Math.max(1, ...T.map(x => x[0] + x[1])), falta = soma(C.contasDe(D, m0).filter(c => !c.gasto), c => c.valor), cf = D.sal.bruto ? conta(C.folhaDoDia(D, hoje())) : null, px = proximasDatas()[0], sem = C.semana(D, semanaDoResumo()), mS = Math.max(1, ...sem.dias.map(d => d.v)), hk = v => (cf ? v / Math.max(1, cf.total) * 36 : 0);
    const guardado = soma(D.metas.filter(m => !m.feita), m => C.resta(m)), fm = C.fechamento(D, m0), sobrou = cent(fm.entrou - fm.gastou - fm.guardou), bola2 = (x, r) => `M${x - r} ${32 - r}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, dv = D.deve.filter(x => C.devem(x) > 0);
    return {
      tudo: [
        { nome: "Contas fixas", info: !D.contas.length ? "Com aviso no vencimento" : falta ? `Faltam ${R(falta)} em ${mesDe(m0)}` : `Tudo pago em ${mesDe(m0)}`, claro: barras(T.map((x, i) => [i * 10, 36 - x[0] / M * 36, x[1] / M * 35]), 7), cheio: barras(T.map((x, i) => [i * 10, 37, x[0] / M * 36]), 7), a: "ir", id: "contas" },
        { nome: "Holerite", info: cf ? `Cai ${R(cf.resto)} em ${diaMes(cf.dataR)}` : "Coloque o seu salário", claro: cf ? barras([[20, 37 - hk(D.sal.bruto), hk(cf.total - D.sal.bruto)], [40, 37 - hk(cf.total - cf.inss - cf.ir), hk(cf.inss + cf.ir)], [60, 37 - hk(cf.resto), hk(cf.adiant)]], 15) : vz, cheio: cf ? barras([[0, 37, hk(D.sal.bruto)], [80, 37, hk(cf.resto)]], 15) : vz, a: cf ? "ir" : "cfgSalario", id: cf ? "holerite" : "" },
        { nome: "Datas", info: px ? `${px.nome} ${quando(px.data)}` : "Folga, viagem, feriados", traco: "M1 35h118M52 35a8 8 0 0 1 16 0M45 35a15 15 0 0 1 30 0M38 35a22 22 0 0 1 44 0M31 35a29 29 0 0 1 58 0", grosso: 2.2, a: "ir", id: "datas" },
        { nome: "Onde guardar", info: "CDB, Tesouro, poupança, dólar e euro", ponto: "M2 36C40 33 84 24 118 17", traco: "M2 36C40 31 84 17 118 4", grosso: 2.6, a: "ir", id: "sobra" },
        { nome: "Sua semana", info: `${R(sem.gastou)} em gastos`, claro: barras(sem.dias.map((d, i) => [i * 17, 37, d.v === mS ? 0 : d.v / mS * 36]), 13), cheio: barras(sem.dias.map((d, i) => [i * 17, 37, d.v === mS ? 36 : 0]), 13), a: "semana", id: "" },
        { nome: "Ajustes", info: "Cores, avisos, senha e cópia", claro: "M0 13h36v23H0zM84 13h36v23H84z", cheio: "M42 13h36v23H42z", a: "ir", id: "ajustes" }
      ].map(x => ({ claro: vz, cheio: vz, ponto: vz, traco: vz, grosso: 2, ...x })),
      outras: [
        ["Resumo do mês", !fm.entrou ? "O que entrou e para onde foi" : sobrou > 0 ? `Sobraram ${Rn(sobrou, 0)} em ${mesDe(m0)}` : `Entraram ${Rn(fm.entrou, 0)} em ${mesDe(m0)}`, { claro: "M5 7C20 7 22 2 38 2V11C22 11 20 16 5 16zM5 17C20 17 22 14 38 14V21C22 21 20 24 5 24zM5 25C20 25 22 24 38 24V32C22 32 20 29 5 29z", cheio: "M1 7h4v22H1zM38 2h4v9h-4zM38 14h4v7h-4zM38 24h4v8h-4z" }, "ir", "mes"],
        ["13º, férias e FGTS", D.sal.bruto ? `13º de ${Rn(C.decimo(D, ano13()).liquido, 0)} em ${ano13()}` : "Quanto e quando cai", { traco: "M22 2.5A14.5 14.5 0 1 1 7.5 17M22 7.5A9.5 9.5 0 1 1 12.5 17M22 12.5A4.5 4.5 0 1 1 17.5 17" }, "ir", "direitos"],
        ["Quem me deve", dv.length ? `${Rn(C.emprestado(D), 0)} com ${plural(dv.length, "pessoa", "pessoas")}` : "Com a mensagem pronta para mandar", { claro: bola2(8, 6.5) + bola2(34, 8.5), cheio: bola2(20.5, 5) }, "ir", "deve"],
        ["Simular a casa", "Entrada, parcela e renda", { claro: "M1 4h5v12H1zM8 7h5v10H8zM15 10h5v8h-5zM22 13h5v6h-5zM29 16h5v4h-5zM36 19h5v2h-5z", cheio: "M1 17h5v15H1zM8 18h5v14H8zM15 19h5v13h-5zM22 20h5v12h-5zM29 21h5v11h-5zM36 22h5v10h-5z" }, "ir", "casa"],
        ["Gráficos", "Toque em um, e os outros mudam", { claro: "M9 6h5v26H9zM29 15h5v17h-5z", cheio: "M1 18h5v14H1zM17 11h5v21h-5zM37 2h5v30h-5z" }, "ir", "graficos"],
        ["Limites", Object.keys(D.tetos).length ? `Em ${plural(Object.keys(D.tetos).length, "categoria", "categorias")}` : "Um para cada categoria", { claro: "M1 5h41v5H1zM1 15h41v5H1zM1 25h41v5H1z", cheio: "M1 5h25v5H1zM1 15h36v5H1zM1 25h14v5H1z" }, "ir", "limites"],
        ["Simular o futuro", "Gastar menos, trabalhar mais, comprar", { traco: "M2 30C14 29 28 22 41 4M31 4h10v10", claro: "M2 31.500h40v1.500H2z" }, "ir", "futuro"],
        ["Preços e juros", (x => (x ? `Alta de ${pc(x.v * 100, 1)} em 12 meses` : "Quanto subiu cada coisa"))(C.subiu(C.precosDe(D).ipca, 12)), { traco: "M2 30h40M4 24l10-6 8 4L40 6M31 6h9v9" }, "ir", "precos"],
        ["Desejos", D.desejos.length ? `${plural(D.desejos.length, "coisa", "coisas")}, ${Rn(soma(D.desejos, x => x.valor), 0)}` : "O que quer comprar, e quando cabe", { traco: "M22 30C10 22 5 17 5 11a8 8 0 0 1 17-2 8 8 0 0 1 17 2c0 6-5 11-17 19z" }, "ir", "desejos"]
      ].map(([nome, sub, d, a, id]) => ({ nome, sub, claro: vz, cheio: vz, traco: vz, ...d, a, id })),
      ferramentas: `<h3 class="larga" style="margin:26px 0 4px;font-size:17px;font-weight:600">Para fazer agora</h3>` + [["etiqueta", "Posso comprar?", "Se dá, quando dá e o que atrasa", "posso"], ["resumo", "Anotar vários", "Um em cada linha, com o dia", "varios"], ["pessoas", "Rachar a conta", "Anota a sua parte e cobra os outros", "rachar"], ["ponto", "Simular extras", "Quanto cai com mais horas", "simular"], ["recibo", "Conferir o holerite", "Veio tudo certo?", "conferir"], ["conversa", "Pedir ao Claude", "Uma dica com os seus números", "claude"], ["habito", "Guardar todo mês", "Uma parte de cada pagamento", "ir", "habitos"], ...(D.troco ? [["porco", "Cofrinho do troco", "Arredonda e guarda a sobra", "cofrinho"]] : []), ["plano", "Plano das metas", "Quando cada uma fica pronta", "plano"], ["tabela", "Planilha do Excel", "Uma aba para cada assunto", "planilha"], ["livro", "Como usar", "Cada coisa, explicada", "ir", "guia"]].map(([i, n, d, a, id = ""]) => menu(i, n, d, a, id)).join("")
    };
  },
  /** O resumo que vai para o Claude: só números gerais, sem nome de meta, de pessoa nem de compra. */
  folhaDica(s) {
    const duvida = s.duvida || "", t = C.totais(D), cats = C.porCategoria(D, mesHoje()), g = soma(cats, x => x.v), ab = metasAbertas(), px = this.painel().evs.find(e => e.t === "cai"), guardado = soma(D.metas.filter(m => !m.feita), m => C.resta(m));
    const texto = [`Tenho ${Rv(t.livre)} livres${guardado ? ` e ${Rv(guardado)} guardados` : ""}.`, g ? `Neste mês gastei ${Rv(g)}, a maior parte com ${cats[0].cat.toLowerCase()} (${Rv(cats[0].v)}).` : "", px ? `O próximo dinheiro cai em ${diaMes(px.data)}: ${Rv(px.v)}.` : "", ab.length ? `Tenho ${plural(ab.length, "meta aberta", "metas abertas")}, e ainda faltam ${Rv(soma(ab, faltaMeta))} no total.` : "", D.contas.length ? `As contas fixas somam ${Rv(soma(C.contasDe(D, mesHoje()), c => c.valor))} por mês.` : "", duvida ? `Minha pergunta: ${duvida}` : "Me dê três dicas simples para este mês, sem me mandar comprar nada e sem prometer rendimento."].filter(Boolean).join(" ");
    return { tituloDica: duvida ? "Perguntar ao Claude" : "Pedir uma dica ao Claude", textoDica: texto, mandaDica: () => { this.setState({ folha: null, duvida: "" }); if (nat && nat.abrirClaude) nat.abrirClaude(texto); else compartilha(texto); } };
  },
  /** A semana em quatro páginas: gastos, o que mais pesou, horas extras e a meta. */
  folhaSemana(s) {
    if (s.folha !== "semana") return { sem0: false, sem1: false, sem2: false, sem3: false, semRotulo: "", semNumero: "", semFrase: "", semPassos: [], semRosa: 0, fechaSemana: null, semVai: null, semVolta: null };
    const seg = semanaDoResumo(), x = C.semana(D, seg), a = C.semana(D, C.somaDias(seg, -7)), dif = cent(x.gastou - a.gastou), max = Math.max(1, ...x.dias.map(d => d.v)), L = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"], h = hoje();
    const cat = {}; D.gastos.filter(g => g.data >= seg && g.data <= x.fim).forEach(g => { cat[g.cat] = (cat[g.cat] || 0) + g.valor; });
    const ord = Object.entries(cat).sort((p, q) => q[1] - p[1]), ex = x.dias.map(d => { const w = D.sal.meses[d.data.slice(0, 7)]; return w && w.modo !== "horas" ? w.dias[d.data.slice(8)] : null; }), hs = soma(ex.filter(Boolean), e => e.h), semEx = JSON.parse(JSON.stringify(D)), m = metasAbertas()[0] || metasVivas()[0], fim = m && this.mem("plano", () => C.plano(D, h)).fim[m.id];
    x.dias.forEach(d => { const w = semEx.sal.meses[d.data.slice(0, 7)]; if (w && w.dias) delete w.dias[d.data.slice(8)]; });
    const f1 = C.folhaDoDia(D, seg), vh = hs && D.sal.bruto ? cent(soma([...new Set([f1, C.folhaDoDia(D, x.fim)])], f => C.folha(D, f).resto - C.folha(semEx, f).resto)) : 0, pags = [0, ...(ord.length ? [1] : []), ...(hs ? [2] : []), ...(m ? [3] : [])], p = pags[Math.min(s.pag, pags.length - 1)], ult = s.pag >= pags.length - 1, a2 = m ? arteDe(m) : null, pr = m ? (m.alvo ? parteDe(m) : 0.62) : 0;
    let ang = 0;
    return {
      sem0: p === 0, sem1: p === 1, sem2: p === 2, sem3: p === 3, semRosa: p === 3 ? 0 : 0.12, semPassos: pags.map((_, i) => (i <= s.pag ? "#ffffff" : "rgba(255, 255, 255, .28)")), fechaSemana: () => this.fechaFolha({ pag: 0 }), semVolta: () => s.pag && this.setState({ pag: s.pag - 1 }), semVai: () => { if (ult) return this.fechaFolha({ pag: 0 }); vibra(5); this.setState({ pag: s.pag + 1, de: pags[s.pag + 1] === 3 ? 0 : null }); if (pags[s.pag + 1] === 3) this.acende(); },
      semRotulo: [`De ${entre(seg, x.fim > h ? h : x.fim)}, você gastou`, "O que mais pesou", `${fmtHoras(hs)} horas extras na semana`, m ? `Sua meta: ${nomeMeta(m)}` : ""][p], semNumero: [R(x.gastou), ord[0] ? ord[0][0] : "", "+ " + R(vh), m ? (m.alvo ? pct(m) : R(m.guardado)) : ""][p],
      semFrase: [!a.gastou || Math.abs(dif) < 1 ? (x.gastou ? "" : "Nada anotado nesta semana") : `${R(Math.abs(dif))} ${dif > 0 ? "a mais" : "a menos"} que na semana anterior`, ord[0] ? `${R(ord[0][1])}, ${Math.round(ord[0][1] / x.gastou * 100)}% da semana` : "", hs ? `Cai em ${diaMes(C.folha(D, f1).dataR)}` : "", m ? (cheia(m) ? "Completa" : fim ? Maiusc(prontaEm(fim)) : m.alvo ? `Faltam ${R(faltaMeta(m))}` : "Sem valor certo: é só ir juntando") : ""][p],
      semDias: x.dias.map((d, i) => ({ nome: L[i], valor: d.v ? inteiro(d.v) : "", h: (d.v ? Math.max(3, d.v / max * 210) : 0) + "px", fundo: d.v === max ? "var(--hl)" : RISCA, espera: 120 + i * 70 + "ms", letra: d.v === max ? "#ffffff" : "var(--hs)", peso: d.v === max ? 700 : 400 })),
      semFatias: ord.map(([k, v]) => { const b = ang + v / Math.max(1, x.gastou) * Math.PI * 2, d = fatia(ang, b); ang = b; return { d, cor: TINTAS[k] || "var(--hl)" }; }), semCats: ord.slice(0, 6).map(([nome, v]) => ({ nome, valor: R(v), cor: TEXTURA(nome)("var(--hl)") })),
      semHoras: ex.map((e, i) => ({ nome: L[i], h: e ? e.t + "%" : "0%", fundo: e && e.t === 70 ? RISCA : "var(--hl)", horas: e ? fmtHoras(e.h) + " h" : "", espera: 120 + i * 70 + "ms" })),
      semArte: a2 || ARTES.alvo, semCorte: `inset(${((1 - (s.de != null ? 0 : pr)) * 100).toFixed(1)}% 0 0 0)`, semFimT: m ? "Ver a meta" : "Fechar", semFim: () => { this.fechaFolha({ pag: 0 }); if (m) A.verMeta(m.id); }, semDetalhe: () => { this.fechaFolha({ pag: 0 }); fSemana(); }, verDetalhe: ult ? "block" : "none"
    };
  }
});

/* ---------- extrato ---------- */
const doisDigitos = n => String(n).padStart(2, "0");
/** Telas do mesmo assunto, com abas para ir de uma à outra. O ano só existe no PC. */
const GRUPOS = [[["graficos", "Gráficos"], ["mes", "Mês"], ["ano", "Ano"], ["precos", "Preços"]], [["limites", "Limites"], ["futuro", "Simular"], ["desejos", "Desejos"]]];
function grupoDe(t) {
  const g = GRUPOS.map(l => l.filter(x => PC || x[0] !== "ano")).find(l => l.some(x => x[0] === t));
  if (!g) return { temGrupo: false, grupoE: [] };
  const i = g.findIndex(x => x[0] === t);
  return { temGrupo: true, grupoE: seg(g, i, id => { if (id === tela) return; tela = id; desenha(true); if (id === "precos") lerMercado(); if (id === "mes") viuMes(); }), grupoX: vaiX(i), grupoW: larguraAba(g.length) };
}
const seg = (lista, i, vai) => lista.map(([id, nome], j) => ({ nome, on: j === i, letra: noTopo(j === i), vai: () => vai(id) }));
const segClaro = (lista, i, vai) => lista.map(([id, nome], j) => ({ nome, on: j === i, letra: j === i ? "var(--tinta)" : "var(--fraco)", vai: () => vai(id) }));
const RISCAT = "repeating-linear-gradient(135deg, var(--tom) 0 1.8px, transparent 1.8px 4.2px)";
const mesAno = m => `${mesDe(m).slice(0, 3)} ${m.slice(0, 4)}`;
Object.assign(Casca.prototype, {
  aoEntrar() { clearTimeout(this.tx); this.dedoX = false; this.mesK = null; return { hol: null, dataI: null, lugar: null, tipoC: 0, abaD: 0, mesD: 12, tipoD: 0, diaF: null, mesM: 0, dataK: 0, cK: null, degrau: null, fluxo: null, quem: null, indo: null, busca: "", rM: null, oI: null }; },
  v_dinheiro(s) {
    if (PC && aba === "cal") aba = "gastos"; // no PC, o calendário tem a tela dele
    const ab = [["gastos", "Gastos"], ["receb", "Entradas"], ...(PC ? [] : [["cal", "Calendário"]])], n = ab.findIndex(x => x[0] === aba), base = { noExtrato: true, abasE: seg(ab, n, id => A.aba(id)), abaEX: vaiX(n), abaEW: larguraAba(ab.length), nosGastos: aba === "gastos", nasEntradas: aba === "receb", noCalendario: aba === "cal" };
    return { ...base, temCorpo: aba !== "gastos", ...(aba === "gastos" ? this.gastos(s) : aba === "receb" ? this.entradas(s) : this.calendario(s)) };
  },
  gastos(s) {
    const m = mesG, h = hoje(), este = m === mesHoje(), n = C.ultimoDia(m), todos = gastosDe(m), f = this.filtro && todos.some(g => g.cat === this.filtro) ? this.filtro : "Tudo", busca1 = (s.busca || "").trim(), total = soma(todos, g => g.valor), cats = C.porCategoria(D, m), diaF = s.diaF && s.diaF.startsWith(m) ? s.diaF : null;
    const doF = todos.filter(g => f === "Tudo" || g.cat === f), lista = diaF ? doF.filter(g => g.data === diaF) : doF, v = soma(lista, g => g.valor), porDia1 = Array.from({ length: n }, () => ({}));
    doF.forEach(g => { const d = porDia1[+g.data.slice(8) - 1]; d[g.cat] = (d[g.cat] || 0) + g.valor; });
    const max = Math.max(50, ...porDia1.map(d => soma(Object.values(d), x => x))), passo = passoBom(max), teto = Math.max(max * 1.05, passo * 1.4), alto = x => x / teto * 188, ordemC = CATEGORIAS.slice().reverse(), foram = este ? +h.slice(8) : n, media = total / foram, posE = diaF ? (+diaF.slice(8) - 0.5) / n * 100 : 0;
    const g1 = C.gastosDia(D, m), restaL = cent(D.limite - g1), faltam = C.ultimoDia(m) - +h.slice(8) + 1;
    const resumo = diaF ? (lista.length ? plural(lista.length, "gasto", "gastos") : "Nenhum gasto") : f !== "Tudo" ? `${plural(lista.length, "gasto", "gastos")}, ${Math.round(v / Math.max(1, total) * 100)}% do mês` : !total ? "Nada anotado neste mês" : D.limite && este && restaL > 0 ? `Ainda dá para gastar ${R(cent(restaL / faltam))} por dia` : `Média de ${R(cent(media))} por dia`;
    const tudo = f === "Tudo", contas = C.contasDe(D, m), faltaC = soma(contas.filter(c => !c.gasto), c => c.valor), t = tudo ? D.limite : D.tetos[f], vF = tudo ? g1 : soma(todos.filter(g => g.cat === f), g => g.valor), seis = C.ultimosMeses(D, m > mesHoje() ? m : mesHoje() > somaMes(m, 5) ? somaMes(m, 2) : mesHoje(), 6), altoM = Math.max(1, ...seis.map(x => x.v)), entrouHoje = d => soma(D.receb.filter(r => r.real != null && r.data === d), r => r.real);
    const itens = [...lista.map((g, i) => ({ d: g.data, i, x: g })), ...(f === "Tudo" ? D.receb.filter(r => r.real != null && r.data.startsWith(m) && (!diaF || r.data === diaF)).map((r, i) => ({ d: r.data, i: 1e5 + i, r })) : [])].sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : b.i - a.i));
    const dias = [...new Set(itens.map(x => x.d))], item = ({ x, r }) => (r ? { nome: r.nome, cat: "Entrada", icone: ico("baixar"), fundo: "var(--tom-f)", valor: "+ " + R(r.real), cor: "var(--entra)", a: "editReceb", id: r.id } : { nome: x.nome, cat: [x.nome === x.cat ? "" : x.cat, x.conta ? "conta fixa" : "", x.mov ? "do banco" : "", x.imp ? "por impulso" : ""].filter(Boolean).join(", "), icone: ico(COR[x.cat][0]), fundo: "var(--campo)", valor: "− " + R(x.valor), cor: "var(--tinta)", a: "editGasto", id: x.id });
    return {
      v, rotulo: diaF ? "Gastos de " + diaMes(diaF) : f === "Tudo" ? "Gastos de " + mesDe(m) : `${f} em ${mesDe(m)}`, resumo, mesCurto: mesAno(m), mesAntes: () => A.mesG(-1), mesDepois: () => A.mesG(1), falaBarras: `Gastos por dia em ${mesDe(m)}, total de ${R(total)}`,
      pegaE: e => { const d = this.diaE(e, n); this.arE = { antes: diaF, d, mexeu: false }; if (d !== diaF) this.setState({ diaF: d }); }, levaE: e => { const a = this.arE; if (!a) return; if (this.solto(e)) { this.arE = null; return; } const d = this.diaE(e, n); if (d === a.d) return; a.d = d; a.mexeu = true; vibra(4); this.setState({ diaF: d }); },
      soltaE: () => { const a = this.arE; this.arE = null; if (a && !a.mexeu && a.d === a.antes) this.setState({ diaF: null }); }, largaE: () => { const a = this.arE; this.arE = null; if (a) this.setState({ diaF: a.antes }); },
      escala: [0, 1, 2, 3].filter(i => i * passo <= teto).map(i => ({ y: 26 + alto(i * passo) + "px", yt: 18 + alto(i * passo) + "px", cor: i ? "var(--hg)" : "var(--hs-40)", nome: i && !D.ui.oculto ? (i * passo).toLocaleString("pt-BR") : "" })), nDias: `repeat(${n}, minmax(0, 1fr))`,
      colunas: porDia1.map((d, i) => { const k = `${m}-${doisDigitos(i + 1)}`, on = diaF === k; return { fundo: on ? "rgba(255, 255, 255, .13)" : "transparent", forca: !diaF || on ? 1 : 0.34, espera: i * 9 + "ms", partes: ordemC.map(c => ({ h: d[c] ? Math.max(1.5, alto(d[c]) - 1.5) + "px" : "0px", m: d[c] ? "1.5px" : "0px", cor: TEXTURA(c)("var(--hl)") })) }; }),
      mediaY: 26 + alto(media) + "px", mediaVe: total && f === "Tudo" && !diaF ? 0.9 : 0, eixoE: [1, 8, 15, 22, este && +h.slice(8) > 24 ? 0 : 29].filter(d => d && d <= n && !(este && Math.abs(d - +h.slice(8)) < 4 && d !== +h.slice(8))).concat(este ? [+h.slice(8)] : []).map(d => ({ nome: este && d === +h.slice(8) ? "hoje" : d, x: (d - 0.5) / n * 100 + "%" })),
      bandeiraE: !diaF ? "" : diaF === h ? "hoje" : entreDias(diaF), bandeiraEx: posE + "%", bandeiraEt: -posE + "%", bandeiraEv: diaF ? "visible" : "hidden",
      filtros: ["Tudo", ...cats.map(c => c.cat)].map(k => ({ nome: k === "Tudo" ? "Tudo" : `${k} ${D.ui.oculto ? "" : Math.round(cats.find(c => c.cat === k).v / Math.max(1, total) * 100) + "%"}`, on: f === k, verCor: k === "Tudo" ? "none" : "block", cor: k === "Tudo" ? "" : TEXTURA(k)(f === k ? "var(--sobre)" : "var(--tom)"), risco: f === k ? "var(--sobre)" : "var(--tom)", fundo: f === k ? "var(--tom)" : "var(--campo)", letra: f === k ? "var(--sobre)" : "var(--tinta)", vai: () => { this.filtro = k; this.setState({ diaF: null }); } })), temFiltros: cats.length > 1,
      temContas: f === "Tudo" && !diaF && !busca1, contasT: "Contas fixas", contasS: !D.contas.length ? "Internet, celular: o app avisa no vencimento" : !contas.length ? "Nenhuma neste mês" : faltaC ? `Faltam ${R(faltaC)}, ${contas.filter(c => c.gasto).length} de ${contas.length} pagas` : `Tudo pago em ${mesDe(m)}`,
      temTeto: !diaF && !busca1 && (!tudo || todos.length > 0 || D.limite > 0), tetoA: tudo ? "limite" : "teto", tetoT: t ? (vF > t ? `Passou ${R(cent(vF - t))} do limite de ${R(t)}` : `Restam ${R(cent(t - vF))} de ${R(t)}`) : tudo ? "Sem limite para o mês" : `${f} sem limite`, tetoW: t ? Math.min(100, vF / t * 100) + "%" : "0%", tetoCor: t && vF > t ? "var(--sai)" : "var(--tom)", tetoCat: tudo ? "" : f, tetoB: t ? "Mudar" : "Pôr limite",
      temMeses: !busca1 && !diaF && tudo && seis.filter(x => x.v).length > 1, mesesG: seis.map(x => ({ nome: mesDe(x.m).slice(0, 3), on: x.m === m, valor: x.v ? inteiro(x.v) : "", fala: `${mesDe(x.m)}: ${R(x.v)}`, h: Math.max(x.v ? 3 : 0, x.v / altoM * 112) + "px", cor: x.m === m ? "var(--tom)" : RISCAT, letra: x.m === m ? "var(--tinta)" : "var(--fraco)", vai: () => A.verGastosDe(x.m) })), mesId: m, resumoT: "Resumo de " + mesDe(m),
      buscaV: s.busca || "", mudaBusca: e => this.setState({ busca: e.target.value, diaF: null }), temBusca: D.gastos.length > 5 || !!busca1, achou: !!busca1, achados: busca1 ? procura(busca1) : "", semNada: !itens.length && !busca1, semNadaTexto: diaF ? `Nada em ${diaMes(diaF)}.` : `Nenhum gasto em ${mesDe(m)}. Toque no + para anotar.`,
      diasExtrato: busca1 ? [] : dias.map(d => { const x = itens.filter(i => i.d === d), g = soma(x.filter(i => i.x), i => i.x.valor), t2 = entrouHoje(d); return { quando: d === h ? "Hoje" : d === C.somaDias(h, -1) ? "Ontem, " + diaMes(d) : `${diaMes(d)}, ${DIAS[dataDe(d).getDay()]}`, total: x.length > 1 && g && !t2 ? "− " + R(g) : "", itens: x.map(item) }; })
    };
  },
  diaE(e, n) { return `${mesG}-${doisDigitos(Math.max(1, Math.min(n, Math.floor(this.parte(e) * n) + 1)))}`; },
  /** O que já caiu e o que falta cair, mês a mês. */
  entradas() {
    const a = mesG.slice(0, 4), M = Array.from({ length: 12 }, (_, i) => `${a}-${doisDigitos(i + 1)}`), de = m => D.receb.filter(r => r.data.startsWith(m)), T = M.map(m => { const l = de(m); return [soma(l.filter(r => r.real != null), r => r.real), soma(l.filter(r => r.real == null), r => r.prev)]; }), max = Math.max(1, ...T.map(x => x[0] + x[1])) * 1.06, l = ordem().filter(r => r.data.startsWith(mesG)), caiu = soma(l, r => r.real || 0), falta = soma(l.filter(r => r.real == null), r => r.prev), h = hoje(), velhos = pendentes().filter(r => r.data < h && !r.data.startsWith(mesG)), px = ordem().find(r => r.data.slice(0, 7) > mesG), pm = px && px.data.slice(0, 7), pl = pm ? de(pm) : [];
    return {
      v: cent(caiu + falta), rotulo: "Entradas de " + mesDe(mesG), resumo: !l.length ? "Nada lançado neste mês" : falta && caiu ? `Caíram ${R(caiu)}, faltam ${R(falta)}` : falta ? `Tudo previsto, ${plural(l.length, "recebimento", "recebimentos")}` : "Já caiu tudo", mesCurto: a, mesAntes: () => A.mesG(-12), mesDepois: () => A.mesG(12), ...this.doze(M, T, max, mesG, m => A.verEntradas(m), ["já caiu", "previsto"]),
      corpo: (velhos.length ? `<section class="cartao"><div class="topo"><h2>Era para ter caído</h2></div>${porDia(velhos, linhaReceb, r => r.prev)}</section>` : "") + (l.length ? `<section class="cartao"><div class="topo"><h2>${Maiusc(nomeMes(mesG))}</h2><small>${l.every(r => r.real != null) ? "tudo caiu" : `${l.filter(r => r.real != null).length} de ${l.length} caíram`}</small></div>${porDia(l, linhaReceb, r => (r.real == null ? r.prev : r.real))}</section>` : `<section class="cartao vazio"><h2>Nada em ${mesDe(mesG)}</h2><p>Lance o salário ou adicione um recebimento.</p><button class="bot" data-a="ir" data-id="salario">Calcular salário</button></section>`) + (pm ? `<div class="menus">${menu("calendario", `Em ${mesDe(pm)}${pm.slice(0, 4) === a ? "" : " de " + pm.slice(0, 4)}`, `${R(soma(pl, r => (r.real == null ? r.prev : r.real)))} em ${plural(pl.length, "recebimento", "recebimentos")}`, "verEntradas", pm)}</div>` : "") + `<button class="bot leve larg" data-a="novoReceb">${ico("mais")}Adicionar recebimento</button>`
    };
  },
  /** Doze colunas do ano, com duas partes: a de baixo cheia e a de cima riscada. */
  doze(M, T, max, sel, vai, nomes) {
    return {
      pegaH: e => { this.arH = { x: e.clientX, on: false }; }, levaH: e => { const a = this.arH; if (!a) return; if (this.solto(e)) { this.arH = null; return; } if (!a.on && Math.abs(e.clientX - a.x) < 8) return; a.on = true; const m = M[Math.min(11, Math.floor(this.parte(e) * 12))]; if (m !== sel && m !== a.m) { a.m = m; vibra(4); vai(m); } }, soltaH: () => { this.arH = null; }, risca: RISCA,
      mesesC: M.map((m, i) => { const [a, b] = T[i], on = m === sel, muda = !i || Math.abs(a + b - T[i - 1][0] - T[i - 1][1]) > 0.5; return { nome: mesDe(m).slice(0, 3), on, fala: `${mesDe(m)}, ${R(a + b)}${nomes ? ` ${b && !a ? nomes[1] : nomes[0]}` : ""}`, topo: a + b && (on || muda) ? (a + b >= 9999.5 ? Math.round((a + b) / 1000) + "k" : inteiro(a + b)) : "", h1: a / max * 164 + "px", h2: b / max * 164 + "px", vao: a > 0.5 && b > 0.5 ? "1.5px" : "0px", espera: i * 28 + "ms", fundo: on ? "rgba(255, 255, 255, .13)" : "transparent", letra: on ? "#ffffff" : "var(--hs)", peso: on ? 700 : 400, vai: () => vai(m) }; })
    };
  },
  /** O mês em um calendário: o que entra, o que sai e quanto deve ter em cada dia. */
  calendario() {
    const h = hoje(), x = this.mem("cal" + mesC, () => C.diaADia(D, mesC, h)), y = x[diaC], n = dn(diaC), mais = d => (x[d] ? cent(x[d].entrou + x[d].cai + x[d].volta) : 0), menos = d => (x[d] ? cent(x[d].saiu + x[d].vence) : 0), fer = C.feriados(+mesC.slice(0, 4)), max = Math.max(1, ...Object.keys(x).map(d => Math.max(mais(d), menos(d)))), P = this.painel();
    const v = n > DIASG ? null : n >= 0 ? P.l[n][1] : this.mem("p" + diaC, () => this.passado(-n, P.livre))[0], larg = q => Math.max(5, Math.sqrt(q / max) * 26), folga = d => D.datas.find(z => z.data <= d && d <= C.fimDaData(z));
    return {
      v: v == null ? 0 : v, rotulo: n === 0 ? "Livre hoje" : (n > 0 ? "Previsto para " : "Livre em ") + diaMes(diaC), resumo: v == null ? "Muito longe para prever" : [fer[diaC], mais(diaC) ? `entra ${R(mais(diaC))}` : "", menos(diaC) ? `sai ${R(menos(diaC))}` : ""].filter(Boolean).map((t, i) => (i ? t : Maiusc(t))).join(", ") || Maiusc(DIAS[dataDe(diaC).getDay()]),
      mesCurto: mesAno(mesC), mesAntes: () => A.mesC(-1), mesDepois: () => A.mesC(1),
      semanaC: ["D", "S", "T", "Q", "Q", "S", "S"].map((l, i) => ({ l, c: i ? "var(--hs)" : "#ffab99" })),
      diasC: [...Array.from({ length: dataDe(mesC + "-01").getDay() }, () => ({ ve: "hidden", n: "", a: "diaC", id: "", fala: "", on: false, e: "0px", s: "0px", corE: "transparent", corS: "transparent", fundo: "transparent", letra: "", anel: "0 transparent" })), ...Array.from({ length: C.ultimoDia(mesC) }, (_, i) => { const d = C.noMes(mesC, i + 1), on = d === diaC, y2 = x[d]; return { ve: "visible", n: i + 1, a: "diaC", id: d, on, fala: `${diaMes(d)}${mais(d) ? `, entra ${R(mais(d))}` : ""}${menos(d) ? `, sai ${R(menos(d))}` : ""}${folga(d) ? `, ${folga(d).nome}` : ""}`, e: mais(d) ? larg(mais(d)) + "px" : y2 && (y2.guarda || y2.data) ? "4px" : "0px", s: menos(d) ? larg(menos(d)) + "px" : "0px", corE: mais(d) ? (on ? "#0a7547" : "#62e0ab") : on ? "#0f1a2e" : "#ffffff", corS: on ? "#b0361d" : "#ff9f8a", fundo: on ? "#ffffff" : folga(d) ? "var(--hc)" : "transparent", letra: on ? "#0f1a2e" : dataDe(d).getDay() === 0 || fer[d] ? "#ffab99" : "#ffffff", anel: d === h && !on ? "1.5px var(--hl)" : "0 transparent" }; })],
      corpo: doDia(y)
    };
  }
});

/* ---------- metas ---------- */
Object.assign(Casca.prototype, {
  v_metas(s) {
    const vivas = D.metas.filter(m => !m.feita), feitas = D.metas.filter(m => m.feita), livre = C.totais(D).livre, h = hoje(), plano = this.mem("plano", () => C.plano(D, h)), sep = soma(this.mem("sug", () => C.sugestao(D, livre, C.deixar(D, mesHoje()))), x => x.v), m = acha(vivas, s.meta) || metasAbertas()[0] || vivas[0];
    if (!m) return { v: 0, rotulo: "Nenhuma meta aberta", resumo: "Crie a primeira e veja o desenho se completar", semMeta: true, comMeta: false, nasMetas: true, semRosa: true, obra: ARTES.alvo, obraQ: "0 44 1648 920", obraLuz: 0, obraCorte: "inset(100% 0 0 0)", obraTempo: "0s", falaObra: "Desenho de um alvo, à espera da primeira meta", obraIni: "", miraMv: "hidden", corpoM: `<section class="cartao vazio"><h2>Para que você quer guardar?</h2><p>Uma viagem, a casa, uma reserva. Com valor ou só para ir juntando.</p><button class="bot larg" data-a="novaMeta">${ico("mais")}Criar meta</button></section>${this.metasFeitas(feitas)}` };
    /* do que já tem até ficar pronta, pelos pagamentos que vêm */
    const tem = cent(m.guardado + doFgts(m)), passos = plano.passos.map(x => ({ d: Math.max(0, dn(x.data)), v: soma(x.separa.filter(y => y.id === m.id), y => y.v) })).filter(x => x.v), fim = plano.fim[m.id], ate = fim ? Math.max(1, dn(fim)) : Math.min(720, Math.max(60, ...passos.map(x => x.d))), k = Math.min(ate, s.mesM || 0), em = d => { const v = cent(tem + soma(passos.filter(x => x.d <= d), x => x.v)); return m.alvo ? (fim && d >= ate ? m.alvo : Math.min(m.alvo, v)) : v; }, v = k ? em(k) : tem, p = m.alvo ? Math.min(1, v / m.alvo) : 1, a = arteDe(m), pos = k / ate * 100, dq = n => (ate < 70 ? entreDias(dd(n)) : mesAno(dd(n).slice(0, 7)));
    const poe = e => { const q = e.currentTarget.getBoundingClientRect(), n = Math.round(Math.max(0, Math.min(1, (e.clientX - q.left - 20) / (q.width - 40))) * ate); if (n !== this.state.mesM) { if (Math.floor(n / 30) !== Math.floor((this.state.mesM || 0) / 30)) vibra(4); this.setState({ mesM: n }); } }, solta = () => { this.dedoX = false; clearTimeout(this.tx); this.tx = setTimeout(() => { if (!this.dedoX) this.setState({ mesM: 0 }); }, 2600); };
    const pt = C.partesDe(m), falta = faltaMeta(m), pm = C.porMes({ ...m, alvo: C.alvoEm(D, m, m.ate || h) }, h), dev = C.habitosDevidos(D, h).filter(x => x.id === m.id), ano = +h.slice(0, 4), H = m.hab, carne = H ? this.mem("carne" + m.id, () => { const pj = C.projeta(D, m, H, h, taxasHoje()), de = a => C.carne(D, H, a, h).map(x => (x.estado === "vem" && (cheia(m) || (pj.pronta && x.m > pj.pronta.slice(0, 7))) ? { ...x, estado: "fora" } : x)), l = [...de(ano - 1), ...de(ano), ...de(ano + 1)], i = l.findIndex(x => x.estado !== "fora"), ini = Math.max(0, Math.min(l.length - 12, Math.max(i, l.findIndex(x => x.m === mesHoje()) - 3))); return i < 0 ? de(ano) : l.slice(ini, ini + 12); }) : [], feitos = H ? Object.values(H.feitos).filter(x => x > 0).length : 0;
    const prontaT = !m.alvo ? "Guardado até hoje" : cheia(m) ? "Situação" : "Fica pronta", pronta = !m.alvo ? R(m.guardado) : cheia(m) ? "Completa" : fim ? (fim <= h ? "Dá para completar hoje" : `em ${quandoFica(fim)}`) : `Faltam ${R(falta)}`, prox = H && !cheia(m) ? C.proximoHabito(D, m, H, h) : null;
    const linhas = [sep >= 1 ? `<button class="bot larg" data-a="separar">Separar ${R(sep)} do livre</button>` : "", falta && m.ate ? `<p class="nota" style="margin:12px 0 0">${pm == null ? `O prazo era ${diaMes(m.ate)}.` : `Guarde <b>${R(pm)}</b> por mês até ${nomeMes(m.ate.slice(0, 7))}.${!fim ? " Pelo previsto, não fica pronta no prazo." : fim > m.ate ? ` No plano, só fica pronta em ${quandoFica(fim)}.` : " No plano, dá tempo."}`}</p>` : "", [m.fgts ? `Conta ${R(doFgts(m))} do FGTS` : "", ondeFica(m)].filter(Boolean).length ? `<p class="nota" style="margin:12px 0 0">${[m.fgts ? `Conta ${R(doFgts(m))} do FGTS` : "", ondeFica(m)].filter(Boolean).join(". ")}.</p>` : ""].join("");
    const menus = `<div class="menus">${pt.n || (m.alvo && IDEIAS[chaveIcone(m)]) ? menu("grade", "Partes da meta", pt.n ? `${pt.pagas} de ${plural(pt.n, "parte paga", "partes pagas")}${pt.falta ? `, faltam ${R(pt.falta)}` : ""}` : "Divida em partes e pague uma por vez", "partes", esc(m.id)) : ""}${D.troco && D.troco.meta === m.id ? menu("porco", "Cofrinho do troco", `${R(C.troco(D).v)} juntando`, "cofrinho") : ""}${metasAbertas().length ? menu("plano", "Plano das metas", plano.falta ? `Pelo previsto, ainda faltam ${R(plano.falta)}` : `${metasAbertas().length > 1 ? "Todas prontas" : "Fica pronta"} em ${quandoFica(Object.values(plano.fim).sort().pop() || h)}`, "plano") : ""}${menu("ajustes", "Mudar esta meta", "Nome, valor, prazo, ordem e onde o dinheiro fica", "editMeta", esc(m.id))}</div>`;
    return {
      nasMetas: true, comMeta: true, semMeta: false, semRosa: true, v, rotulo: k ? `Previsto para ${ate < 70 ? diaMes(dd(k)) : nomeMes(dd(k).slice(0, 7))}` : `Guardado: ${nomeMeta(m)}`, resumo: !m.alvo ? "Sem valor certo: é só ir juntando" : `${Math.floor(p * 100)}% de ${R(m.alvo)}${k || cheia(m) || !fim ? "" : `, ${prontaEm(fim)}`}`,
      pegaM: e => { this.dedoX = true; clearTimeout(this.tx); poe(e); }, levaM: e => { if (!this.dedoX) return; if (this.solto(e)) return solta(); poe(e); }, soltaM: solta, obra: a, obraQ: a.palco || "0 44 1648 920", obraLuz: m.alvo && p >= 1 && s.de == null ? 1 : 0, obraCorte: `inset(${((1 - (s.de != null ? s.de : p)) * 100).toFixed(1)}% 0 0 0)`, obraTempo: s.de != null || calmo.matches ? "0s" : this.dedoX ? ".2s" : "1s", falaObra: `Desenho da meta ${nomeMeta(m)}, ${Math.round(p * 100)}% pronto`, obraIni: "hoje", obraMeio: ate > 100 ? dq(Math.round(ate / 2)) : "", obraFim: dq(ate),
      miraMv: k ? "visible" : "hidden", miraMx: pos + "%", miraMt: -pos + "%", miraMn: `${dq(k)}${m.alvo ? `, ${Math.floor(p * 100)}%` : ""}`,
      chipsM: vivas.map(x => ({ nome: nomeMeta(x), on: x === m, fundo: x === m ? "#ffffff" : "var(--hc)", letra: x === m ? "#0f1a2e" : "#ffffff", vai: () => { if (x === m) return; this.setState({ meta: x.id, mesM: 0, de: 0 }); this.acende(); } })),
      prontaT, pronta, guardaA: cheia(m) ? "concluir" : "guardar", guardaT: cheia(m) ? "Concluir" : "Guardar agora", metaId: m.id, linhasM: linhas, menusM: menus,
      temHab: !!H, semHab: !H && !cheia(m), habT: H ? textoHabito(H) : "", carneConta: feitos ? plural(feitos, "carimbo", "carimbos") : "", deve: dev.length > 0, deveT: dev.length ? `Guarde ${R(dev[0].v)}` : "", deveS: dev.length ? `${juntaNomes([{ nome: dev[0].de }])} caiu ${quando(dev[0].data)}` : "", deveId: dev.length ? `${m.id}@${dev[0].ref}` : "", proxH: prox ? `Próximo: ${R(prox.v)} em ${diaMes(prox.data)}` : "Quando o pagamento cai, o app lembra.",
      carne: carne.map(x => { const on = x.estado === "vem" || x.estado === "tarde", feito = x.estado === "feito", este = x.m === mesHoje(); return { a: "papel", fora: x.estado === "fora", id: `${m.id}@${x.m}`, fala: `${mesDe(x.m)}: ${x.estado === "fora" ? "fora do hábito" : feito ? "guardou " + R(x.v) : x.estado === "pulou" ? "pulou" : R(x.v)}`, mes: mesDe(x.m).slice(0, 3), valor: x.estado === "fora" ? "" : x.estado === "pulou" ? "pulou" : inteiro(x.v), selo: feito, anima: this.selado === `${m.id}@${x.m}` ? "carimba" : "", fundo: feito ? "var(--tom-f)" : on ? "var(--campo)" : "transparent", letra: feito ? "var(--tom)" : x.estado === "tarde" ? "var(--sai)" : "var(--tinta)", corMes: feito ? "var(--tom)" : "var(--fraco)", furo: feito || on ? "var(--papel)" : "var(--linha)", anel: este && on ? "1.5px var(--tom)" : feito || on ? "0 transparent" : "1px var(--linha)" }; }),
      outrasM: vivas.length > 1 ? vivas.map(x => { const z = this.alvoDe(x); return { ...z, vai: () => { this.setState({ meta: x.id, mesM: 0, de: 0 }); this.acende(); scrollTo({ top: 0, behavior: calmo.matches ? "auto" : "smooth" }); } }; }) : [], temOutras: vivas.length > 1, ordemT: "A ordem é a prioridade na hora de separar.", corpoM: this.metasFeitas(feitas), renderCurto: this.renderCurto()
    };
  },
  metasFeitas(l) { return l.length ? `<details class="cartao" style="margin-top:14px"><summary>${plural(l.length, "meta concluída", "metas concluídas")}</summary>${l.map(m => `<button class="item menu" data-a="editMeta" data-id="${esc(m.id)}">${icMeta(m)}<span class="meio"><b>${esc(nomeMeta(m))}</b><small>${R(m.guardado)}</small></span>${ico("dir")}</button>`).join("")}</details>` : ""; }
});

/* ---------- horas ---------- */
Object.assign(Casca.prototype, {
  v_salario(s) {
    const x = dadosMes(mes), a = mes.slice(0, 4), M = doAno(mes), H = M.map(m => C.horas(dadosMes(m))), max = Math.max(24, ...H.map(z => z.h100 + z.h70)) * 1.04, f = folhaDe(mes), c = conta(f), ini = dataDe(mes + "-01").getDay(), n = C.ultimoDia(mes), fer = C.feriados(+a), hj = hoje(), F1 = D.sal.fecha, digita = x.modo === "horas", h0 = C.horas(x), dias = Object.keys(x.dias).sort(), temFer = Object.keys(fer).some(d => d.startsWith(mes) && dataDe(d).getDay() !== 0);
    const anoH = +hj.slice(0, 4), anos1 = +a >= anoH ? [Math.max(anoH, +a - 1), Math.max(anoH, +a - 1) + 1] : [+a, +a + 1], T = H.map(z => [z.h100, z.h70]), d12 = this.doze(M, T, max, mes, m => A.verMes(m)), hf = c.h100 + c.h70;
    const cel = d => { const v = x.dias[d.slice(8)], dom = dataDe(d).getDay() === 0 || fer[d], dep = F1 && +d.slice(8) > F1; return { n: +d.slice(8), ve: "visible", d, sub: v ? `${v.t}%` : F1 && +d.slice(8) === F1 ? "fecha" : "", fala: `${DIAS[dataDe(d).getDay()]}, ${diaMes(d)}${fer[d] ? ", " + fer[d] : ""}${v ? `, ${v.t}%, ${fmtHoras(v.h)} horas` : ""}`, on: !!v, fundo: v ? (v.t === 100 ? "var(--tom)" : "var(--tom-f)") : dep ? "var(--campo)" : "transparent", letra: v ? (v.t === 100 ? "var(--sobre)" : "var(--tom)") : dom ? "var(--sai)" : "var(--tinta)", peso: v || d === hj ? 700 : 500, anel: d === hj ? "2px var(--tom)" : v && v.t === 70 ? "1px var(--tom)" : "1px transparent" }; };
    return {
      nasHoras: true, v: c.resto, rotulo: `${c.dataR < hj ? "Caiu" : "Cai"} em ${diaMes(c.dataR)}`, resumo: !D.sal.bruto ? "Coloque o seu salário para calcular" : hf ? `Com ${somaHoras(c)}` : "Sem hora extra nesta folha", mesCurto: a, mesAntes: () => A.ano(-1), mesDepois: () => A.ano(1), ...d12, mesesC: d12.mesesC.map((z, i) => ({ ...z, topo: H[i].h100 + H[i].h70 ? Math.round(H[i].h100 + H[i].h70) + (M[i] === mes ? " h" : "") : "", fala: `${mesDe(M[i])}, ${fmtHoras(H[i].h100 + H[i].h70)} horas extras` })),
      anos: seg(anos1.map(y => [y, y]), anos1.indexOf(+a), y => A.ano(y - +a)), anoX: vaiX(anos1.indexOf(+a)), mesNome: Maiusc(mesDe(mes)), dicaH: digita ? "Total de horas" : D.ui.todos ? "O ano todo" : "Toque ou passe o dedo",
      pinceis: [[100, "100%", "var(--tom)"], [70, "70%", "var(--tom-f)"], ["horas", "Digitar", ""]].map(([id, nome, cor]) => ({ nome, cor, verCor: cor ? "block" : "none", on: (digita ? "horas" : pincel) === id, letra: (digita ? "horas" : pincel) === id ? "var(--tinta)" : "var(--fraco)", vai: () => A.pincel(String(id)) })), pincelX: vaiX(digita ? 2 : pincel === 100 ? 0 : 1),
      noAno: !!D.ui.todos, noMesH: !D.ui.todos && !digita, temPincel: !D.ui.todos, digita: !D.ui.todos && digita, anoTodo: D.ui.todos ? anoTodo() : "", semana: ["D", "S", "T", "Q", "Q", "S", "S"], grade: this.ref("grade"),
      calendario: [...Array.from({ length: ini }, () => ({ n: "", ve: "hidden", d: "", sub: "", fala: "", on: false, fundo: "", letra: "", peso: 500, anel: "0 transparent" })), ...Array.from({ length: n }, (_, i) => cel(`${mes}-${doisDigitos(i + 1)}`))].map(z => ({ ...z, vai: () => { if (!z.d || performance.now() - (this.pintou || -1e9) < 400) return; A.dia(z.d); } })),
      pegaD: e => { this.arD = { x: e.clientX, de: this.celula(e, ini, n), on: false, ja: {} }; }, levaD: e => this.pintaDias(e, ini, n, x), soltaD: () => { const z = this.arD; this.arD = null; if (z && z.on) { this.pintou = performance.now(); salvar(); desenha(); } },
      atalhosH: `<div class="fichas">${[["dom", "Domingos"], ["sab", "Sábados"], ...(temFer ? [["fer", "Feriados"]] : [])].map(([id, t]) => `<button class="ficha" data-a="marcarTodos" data-id="${id}">${t}</button>`).join("")}${dias.length ? `<button class="ficha apaga" data-a="limparDias">Limpar</button>` : ""}</div>`,
      campos: [["h100", "Horas a 100%"], ["h70", "Horas a 70%"]].map(([k, t]) => ({ nome: t, k, v: s["d" + k] != null ? s["d" + k] : x[k] ? fmtHoras(x[k]) : "", muda: e => { const t2 = e.target.value; C.mudaRegra(D, () => { garante(mes)[k] = valor(t2) || 0; }); salvar(); this.nova(); this.setState({ ["d" + k]: t2 }); } })), notaH: `${dias.length ? "Os dias que você marcou continuam guardados." : "Em 100% e 70%, você toca nos dias e o app soma as horas da sua jornada."}${F1 ? ` Some os dias de ${deAte(folhaDe(mes))}.` : ""}`,
      embaixoH: `${!D.ui.todos && !digita ? (F1 ? cortes(x) : `<div class="contagem"><div><small>A 100%</small><b class="num">${fmtHoras(h0.h100)} h</b><small>${plural(h0.d100, "dia", "dias")}</small></div><div><small>A 70%</small><b class="num">${fmtHoras(h0.h70)} h</b><small>${plural(h0.d70, "dia", "dias")}</small></div></div>`) + (dias.length ? `<details id="verDias" ${verDias ? "open" : ""}><summary>Mudar as horas de um dia</summary>${dias.map(k => `<button class="item menu" data-a="editDia" data-id="${mes}-${k}"><span class="meio"><b>${curto(mes + "-" + k)}</b></span><span class="selo">${x.dias[k].t}%</span><b class="num" style="min-width:52px;text-align:right">${fmtHoras(x.dias[k].h)} h</b></button>`).join("")}</details>` : "") + `<button class="bot leve larg" data-a="todos" data-id="sim">Ver todos os meses</button>` : ""}<div id="lancar">${D.sal.bruto ? botaoLancar() : `<button class="bot larg" data-a="cfgSalario">Colocar o meu salário</button>`}</div><div class="menus">${menu("recibo", "Holerite", `A conta de ${mesDe(f)}, e conferir com o papel`, "verHolerite", f)}${menu("ponto", "Simular extras", "Quanto cai com mais horas", "simular")}${menu("cofre", "13º, férias e FGTS", D.sal.bruto ? `13º de ${ano13()}: ${R(C.decimo(D, ano13()).liquido)}` : "Quanto e quando cai", "ir", "direitos")}${menu("nota", "Meu salário e jornada", D.sal.bruto ? `${R(D.sal.bruto)} por ${C.divisorEm(D.sal, hoje())} horas` : "Para o app calcular", "cfgSalario")}</div>`
    };
  },
  celula(e, ini, n) { const q = this.r.grade.getBoundingClientRect(), c = Math.floor((e.clientX - q.left) / q.width * 7), l = Math.floor((e.clientY - q.top + 2) / 52), i = l * 7 + c - ini; return c < 0 || c > 6 || i < 0 || i >= n ? null : i + 1; },
  /** Passar o dedo no calendário marca vários dias de uma vez. */
  pintaDias(e, ini, n, x) {
    const a = this.arD;
    if (!a) return;
    if (this.solto(e)) { this.arD = null; return; }
    if (!a.on) { if (a.de == null || Math.abs(e.clientX - a.x) < 10) return; a.on = true; const v = x.dias[doisDigitos(a.de)]; a.apaga = !!v && v.t === pincel; a.ult = a.de; this.pinta(a.de, a); }
    const d = this.celula(e, ini, n), linhaDe = k => Math.floor((k - 1 + ini) / 7);
    if (d == null || d === a.ult) return;
    if (linhaDe(d) === linhaDe(a.ult)) { const p = Math.sign(d - a.ult); for (let k = a.ult + p; k !== d + p; k += p) this.pinta(k, a); } else this.pinta(d, a);
    a.ult = d;
  },
  pinta(k, a) {
    if (a.ja[k]) return;
    a.ja[k] = 1;
    vibra(4);
    const d = `${mes}-${doisDigitos(k)}`, dia = doisDigitos(k), w = garante(mes), v = w.dias[dia];
    C.mudaRegra(D, () => { if (a.apaga) { if (v && v.t === pincel) delete w.dias[dia]; } else w.dias[dia] = { t: pincel, h: v ? v.h : D.sal.jornada[dataDe(d).getDay()] }; });
    this.nova();
    this.forceUpdate();
  }
});

/* ---------- onde guardar ---------- */
const tempoDe = m => { if (m < 1) return plural(Math.max(1, Math.round(m * 30)), "dia", "dias"); const a = Math.floor(m / 12), r = m % 12, anos = a === 1 ? "1 ano" : a + " anos"; return !a || (a === 1 && r && r !== 6) ? (m === 1 ? "1 mês" : m + " meses") : !r ? anos : r === 6 ? anos + " e meio" : anos + " e " + (r === 1 ? "1 mês" : r + " meses"); };
const semTags = t => t.replace(/<[^>]+>/g, ""), largoDe = t => { const v = t || "0,00", p = (v.match(/[.,]/g) || []).length; return (v.length - p + p * 0.5 + 0.35).toFixed(2) + "ch"; };
const CORL = { cdb: "var(--tom)", selic: RISCAT, poup: "var(--tom-38)" };
Object.assign(Casca.prototype, {
  /** Salva um pouco depois do último movimento do dedo. */
  guardaDepois() { clearTimeout(this.tg); this.tg = setTimeout(salvar, 400); },
  /** Um dedo que anda pelo desenho e volta sozinho depois de um tempo. */
  anda(poe, volta, ms = 2600) {
    const solta = () => { this.dedoX = false; clearTimeout(this.tx); this.tx = setTimeout(() => { if (!this.dedoX) volta(); }, ms); };
    return [e => { this.dedoX = true; clearTimeout(this.tx); poe(e); }, e => { if (!this.dedoX) return; if (this.solto(e)) return solta(); poe(e); }, solta];
  },
  v_sobra(s) {
    const v = sobraV || 0, T = tempo12, tx = taxasHoje(), N = 24, folga = cent(C.totais(D).livre - C.deixar(D, mesHoje())), prim = metasAbertas()[0], P = Array.from({ length: N + 1 }, (_, i) => (i ? C.rende(v, i / N * T, tx) : { cdi: 0, poup: 0 })), fim = P[N], teto = Math.max(fim.cdi, fim.poup, 0.01) * 1.16, passo = passoBom(teto), Y = x => x / teto * 100, traco = k => P.map((x, i) => (i ? "L" : "M") + (i / N * 100).toFixed(2) + " " + (100 - Y(x[k])).toFixed(2)).join(""), k = s.rM || T, g = C.rende(v, k, tx), pos = k / T * 100;
    this.rMax = Math.max(this.rMax || 5000, Math.ceil(Math.max(folga, v) / 1000) * 1000);
    const poe = e => { const u = T > 1 ? 1 : 1 / 30, m = Math.max(u, Math.round(this.parte(e) * T / u) * u); if (m !== this.state.rM) { vibra(4); this.setState({ rM: m }); } }, [pegaR, levaR, soltaR] = this.anda(poe, () => this.setState({ rM: null })), cdi = traco("cdi"), poup = traco("poup"), rE = C.rende(v, T, tx);
    /* a meta vem antes de deixar rendendo */
    let meta = "";
    if (prim && v) {
      const falta = faltaMeta(prim), vai = Math.min(v, falta), t0 = this.mem("plano", () => C.plano(D, hoje())).fim[prim.id], sem = this.mem("semS" + v, () => C.plano(D, hoje(), v)).fim[prim.id];
      meta = `<div class="caixa1"><b>Primeiro, a sua meta</b><p>${vai === falta ? `${R(falta)} completam ${esc(nomeMeta(prim))}.` : `Com ${R(vai)}, ${esc(nomeMeta(prim))} chega a ${Math.min(100, Math.floor((prim.guardado + doFgts(prim) + vai) / prim.alvo * 100))}%. Ainda faltam ${R(cent(falta - vai))}.`}${t0 && sem && sem > t0 ? ` Se gastar em outra coisa, ela passa de ${quandoFica(t0)} para ${quandoFica(sem)}.` : ""}</p>${C.totais(D).livre >= 1 ? `<button class="bot larg" data-a="guardarSobra" data-id="${esc(prim.id)}">Guardar nesta meta</button>` : ""}</div>`;
    }
    const mo = this.mem("moeda" + moedaQ, () => C.moeda(tx[moedaQ])), nome = moedaQ === "dolar" ? "dólar" : "euro", sinal = moedaQ === "dolar" ? "US$" : "€", n4 = x => "R$\u00a0" + x.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let cot = { temMoeda: false, semMoedaX: true, moedaSem: lendoM ? "Buscando a cotação no Banco Central…" : "A cotação vem do Banco Central. Abra com internet para ver." };
    if (mo) {
      const S = mo.serie, n = S.length - 1, i = s.oI == null ? n : Math.min(n, s.oI), mn = mo.min[1], mx = mo.max[1], y = x => 92 - (x - mn) / (mx - mn || 1) * 84, fio = S.map((x, j) => (j / n * 100).toFixed(2) + " " + y(x[1]).toFixed(2)), c = C.troca(v, mo.hoje), poeO = e => { const j = Math.round(this.parte(e) * n); if (j !== this.state.oI) this.setState({ oI: j }); };
      cot = { temMoeda: true, semMoedaX: false, moedaV: n4(S[i][1]), moedaD: `em ${diaMes(S[i][0])}${s.oI == null ? "" : " de " + S[i][0].slice(0, 4)}`, falaMoeda: `Preço do ${nome} nos últimos 12 meses`, pegaO: e => { this.dedoO = true; poeO(e); }, levaO: e => { if (!this.dedoO) return; if (this.solto(e)) { this.dedoO = false; return; } poeO(e); }, soltaO: () => { this.dedoO = false; this.setState({ oI: null }); },
        oArea: "polygon(" + fio.map(x => x.replace(" ", "% ") + "%").join(", ") + ", 100% 100%, 0% 100%)", oLinha: "M" + fio.join("L"), oX: i / n * 100 + "%", oY: y(S[i][1]) * 1.2 + "px", oVe: s.oI == null ? "hidden" : "visible", oIni: mesAno(S[0][0].slice(0, 7)), oFim: entreDias(mo.dia),
        moedaTexto: `Em 12 meses, o ${nome} ${Math.abs(mo.mudou) < 0.001 ? "ficou igual" : `${mo.mudou > 0 ? "subiu" : "caiu"} ${pc(Math.abs(mo.mudou) * 100, 1)}`}. Isso já aconteceu: ninguém sabe o próximo ano.`, moedaTroca: `Só no longo prazo, e com uma parte pequena: o preço sobe e desce, e parado não rende juros. Só para empatar, precisa subir ${pc(c.empata * 100, 1)}. O mínimo é ${sinal} ${C.CAMBIO.minimo}.`,
        moedaL: v ? [{ nome: `${R(v)} viram, no C6`, valor: D.ui.oculto ? "••••" : `${sinal} ${fmt(c.compra)}` }, { nome: "Se trocar de volta no mesmo dia", valor: R(c.volta) }] : [] };
    }
    const txt = sobraV ? fmt(sobraV) : "";
    return {
      noRender: true, v: cent(v + g.cdi), rotulo: v ? `${R(v)} viram, em ${tempoDe(k)}` : "Quanto sobrou?", resumo: v ? `+ ${R(g.cdi)}, já sem o imposto` : "Digite o valor aqui embaixo", pegaR, levaR, soltaR, falaRender: `${R(v)} rendem ${R(fim.cdi)} em ${tempoDe(T)} no CDB ou no Tesouro, e ${R(fim.poup)} na poupança`,
      escalaR: [0, 1, 2, 3].filter(i => i * passo <= teto).map(i => ({ y: 26 + Y(i * passo) * 1.7 + "px", yt: 18 + Y(i * passo) * 1.7 + "px", cor: i ? "var(--hg)" : "var(--hs-40)", nome: i && !D.ui.oculto && v ? "+" + (i * passo).toLocaleString("pt-BR") : "" })),
      rArea: "polygon(" + P.map((x, i) => (i / N * 100).toFixed(2) + "% " + (100 - Y(x.cdi)).toFixed(2) + "%").join(", ") + ", 100% 100%, 0% 100%)", rCdi: cdi, rPoup: poup, rCdiD: css(cdi), rPoupD: css(poup), rCdiY: Y(fim.cdi) + "%", rPoupY: `calc(${Y(P[18].poup)}% - 25px)`,
      rMira: s.rM != null, rVe: s.rM == null ? "hidden" : "visible", rX: pos + "%", rXt: -pos + "%", rY1: Y(g.cdi) + "%", rY2: Y(g.poup) + "%", rQuando: tempoDe(k), rMeio: tempoDe(T / 2), rFim: tempoDe(T), tempos: seg(TEMPOS, TEMPOS.findIndex(x => x[0] === T), n => { this.setState({ rM: null }); A.tempo(n); }), tempoX: vaiX(TEMPOS.findIndex(x => x[0] === T)),
      rTexto: txt, rLargo: largoDe(txt), rV: v, rMax: this.rMax, rPasso: this.rMax > 20000 ? 100 : 50, rP: Math.min(100, v / this.rMax * 100) + "%", mudaR: e => { sobraV = +e.target.value; D.ui.sobra = sobraV; this.guardaDepois(); this.setState({ rM: null }); }, temSobra: folga >= 1 && folga !== v, usaSobra: () => A.sobraV(folga), sobraT: `Usar tudo que sobra: ${R(folga)}`, rMeta: meta, rTaxa: `Com o CDI de ${pc(tx.cdi)} ao ano e a poupança de ${pc(tx.poup)} ao mês, em ${diaMes(tx.dia)}. Se os juros mudarem, muda também.`,
      lugares: ["cdb", "selic", "poup"].map(q => { const x = q === "poup" ? rE.poup : rE.cdi, on = s.lugar === q; return { id: q, nome: LUGARES[q][0], curta: PRAZOS[q][0], fatos: [PRAZOS[q][1](rE), LUGARES[q][1] + ".", ...LUGARES[q][2].map(semTags), ...(q === "poup" ? [] : [`Tirando em ${tempoDe(T)}, o imposto é de ${pc(rE.ir * 100, 1)} do que rendeu.`])], cor: CORL[q], ganho: "+ " + R(x), w: x / Math.max(rE.cdi, rE.poup, 0.01) * 100 + "%", aberto: on, gira: on ? "180deg" : "0deg", vai: () => this.setState({ lugar: on ? null : q }) }; }),
      longos: [["ipca", "Tesouro IPCA+"], ["acoes", "Ações"]].map(([id, n]) => ({ id, nome: n, texto: `${PRAZOS[id][0]}. ${PRAZOS[id][1]()}` })), moedas: seg([["dolar", "Dólar"], ["euro", "Euro"]], moedaQ === "dolar" ? 0 : 1, id => { this.setState({ oI: null }); A.moeda(id); }), moedaX: vaiX(moedaQ === "dolar" ? 0 : 1), moedaV: "", moedaD: "", moedaSem: "", moedaL: [], ...cot
    };
  }
});

/* ---------- contas fixas ---------- */
Object.assign(Casca.prototype, {
  v_contas(s) {
    const h = hoje(), m0 = mesHoje(), sel = this.mesK || m0, ini = somaMes(m0, Math.floor(C.mesesEntre(m0, sel) / 12) * 12), M = Array.from({ length: 12 }, (_, i) => somaMes(ini, i)), tp = s.tipoC || 0, vale = c => !tp || (tp === 2) === !!c.vezes, de = m => C.contasDe(D, m).filter(vale), T = M.map(m => { const l = de(m); return [soma(l.filter(c => !c.vezes), c => c.valor), soma(l.filter(c => c.vezes), c => c.valor)]; }), max = Math.max(1, ...T.map(x => x[0] + x[1])) * 1.04, l = de(sel), pago = c => (c.gasto ? c.gasto.valor : c.valor), falta = soma(l.filter(c => !c.gasto), c => c.valor), nf = l.filter(c => !c.vezes).length, np = l.length - nf, vai = m => { this.mesK = m; this.forceUpdate(); };
    const ult = D.contas.filter(c => c.vezes && vale(c)).map(c => ({ c, fim: somaMes(c.desde, c.vezes - 1) })).filter(x => x.fim >= sel && x.c.desde <= sel).sort((a, b) => (a.fim < b.fim ? -1 : 1)), acaba = ult.filter(x => x.fim === ult[0].fim);
    const frase = !D.contas.length ? "Internet, celular, aluguel ou uma parcela: ponha uma vez, e o app avisa no vencimento." : acaba.length ? `${juntaNomes(acaba.map(x => ({ nome: x.c.nome })))} ${acaba.length > 1 ? "acabam" : "acaba"} em ${mesDe(acaba[0].fim)}. De ${mesDe(somaMes(acaba[0].fim, 1))} em diante, sobram ${R(soma(acaba, x => x.c.valor))} por mês.` : l.length ? "O pagamento entra nos gastos do mês, e a previsão já conta com ele." : D.contas.every(c => c.desde > sel) ? `Começam em ${mesDe(D.contas.map(c => c.desde).sort()[0])}.` : "Nenhuma conta neste mês.";
    return {
      nasContas: true, v: soma(l, pago), rotulo: `${["Contas", "Fixas", "Parcelas"][tp]} de ${mesDe(sel)}`, resumo: [nf ? plural(nf, "fixa", "fixas") : "", np ? plural(np, "parcela", "parcelas") : ""].filter(Boolean).join(" e ") || "Nenhuma conta", mesCurto: mesAno(sel), mesAntes: () => vai(somaMes(sel, -1)), mesDepois: () => vai(somaMes(sel, 1)), ...this.doze(M, T, max, sel, vai),
      tipos: [["Tudo", "none", ""], ["Fixas", "block", "var(--hl)"], ["Parcelas", "block", RISCA]].map(([nome, ver, cor], i) => ({ nome, on: i === tp, letra: noTopo(i === tp), verCor: i === tp ? "none" : ver, cor, vai: () => this.setState({ tipoC: i }) })), tipoX: vaiX(tp),
      contaMes: Maiusc(mesDe(sel)), contaPagas: l.length ? `${l.filter(c => c.gasto).length} de ${l.length} pagas` : "",
      contasL: l.map(c => {
        const n = diasEntre(h, c.data), prazo = c.gasto ? "paga" : n < 0 ? "venceu " + quando(c.data) : n < 2 ? "vence " + quando(c.data) : `vence em ${diaMes(c.data)}`;
        return { id: c.id, ref: `${c.id}@${c.mes}`, nome: c.nome, valor: R(pago(c)), sub: [c.vezes ? `${c.parcela} de ${c.vezes}` : "", prazo].filter(Boolean).join(", "), corSub: !c.gasto && n < 0 ? "var(--sai)" : "var(--fraco)", temPartes: !!c.vezes && c.vezes <= 36, partes: c.vezes ? Array.from({ length: c.vezes }, (_, i) => (i < c.parcela - 1 || (i === c.parcela - 1 && c.gasto) ? "var(--tom)" : i === c.parcela - 1 ? "var(--tom-45)" : "var(--linha)")) : [], on: !!c.gasto, feito: c.gasto ? 1 : 0, fala: "Paguei: " + c.nome, risco: c.gasto ? "var(--tom)" : "var(--borda)", fundo: c.gasto ? "var(--tom)" : "transparent" };
      }), temTotalC: l.length > 1, totalCT: falta ? "Falta pagar" : "Tudo pago", totalCV: R(falta || soma(l, pago)), contaFrase: frase, temPesoC: D.contas.length > 0, pesoC: this.mem("peso" + sel + tp, () => {
        const ms = Array.from({ length: 12 }, (_, i) => somaMes(sel, i)), ano = soma(ms.flatMap(de), pago), liq = D.sal.bruto ? C.salario(D.sal, sel, C.mesNovo(), C.tabelaDe(D, +sel.slice(0, 4))).liquido : 0, mesV = soma(l, pago), p = liq ? Math.round(mesV / liq * 100) : 0;
        return `<div class="pesoC"><p><span>Em 12 meses</span><b>${Rn(ano, 0)}</b></p><p><span>Por dia</span><b>${Rn(cent(ano / 365), 2)}</b></p>${liq ? `<p><span>Do salário</span><b>${p}%</b></p>` : ""}</div>`;
      })
    };
  }
});

/* ---------- datas ---------- */
Object.assign(Casca.prototype, {
  v_datas(s) {
    const h = hoje(), P = this.painel(), livreEm = n => (n >= 0 && n <= DIASG ? P.l[n][1] : null), a0 = +h.slice(0, 4), FER = this.mem("fer", () => [a0, a0 + 1].flatMap(a => Object.entries(C.feriados(a))).filter(([d]) => d >= h && dn(d) <= 366).sort((x, y) => (x[0] < y[0] ? -1 : 1)));
    const L = [...proximasDatas().map(x => ({ id: x.id, nome: x.nome, d: dn(x.data) })), ...FER.slice(0, 1).map(([d, nome]) => ({ id: "fer", nome, d: dn(d) }))], x = L.find(y => y.id === s.dataI) || L[0], n = x.d, kF = Math.min(n, s.dataK || 0), resta = n - kF, lv = livreEm(kF || n), sol = s.de != null ? 0 : 1 - Math.min(1, resta / 60), pos = n ? kF / n * 100 : 0, f = resta === 1 ? "falta" : "faltam";
    const poe = e => { const q = e.currentTarget.getBoundingClientRect(), k = Math.round(Math.max(0, Math.min(1, (e.clientX - q.left - 20) / (q.width - 40))) * n); if (k !== this.state.dataK) { if (k === n) vibra(16); this.setState({ dataK: k }); } }, [pegaF, levaF, soltaF] = this.anda(poe, () => this.setState({ dataK: 0 }));
    const temValor = !!(D.sal.bruto || pendentes().length);
    return {
      nasDatas: true, semRosa: true, dias: true, v: resta, rotulo: !n ? "É hoje" : kF ? `Em ${diaMes(dd(kF))}, ${f}` : `${x.nome}: ${f}`, resumo: !n ? x.nome : kF ? (lv == null ? diaMes(dd(kF)) : `Você deve ter ${R(lv)} livres`) : `${diaMes(dd(n))}, ${DIAS[dataDe(dd(n)).getDay()]}${lv == null || !temValor ? "" : `, com ${Rn(lv, 0)} livres`}`,
      praia: ARTES.viagem, aneis: ANEIS, sol: (-368 * sol).toFixed(0) + "px", solBrilho: (0.1 + 0.9 * sol).toFixed(2), solTempo: s.de != null || calmo.matches ? "0s" : this.dedoX ? ".2s" : "1s", pegaF, levaF, soltaF, dataFim: entreDias(dd(n)), dataVe: kF ? "visible" : "hidden", dataX: pos + "%", dataT: -pos + "%", dataN: entreDias(dd(kF)),
      datasH: L.map(y => ({ nome: y.nome, on: y === x, fundo: y === x ? "#ffffff" : "var(--hc)", letra: y === x ? "#0f1a2e" : "#ffffff", vai: () => { this.setState({ dataI: y.id, dataK: 0, de: 0 }); this.acende(); } })),
      temMarcadas: D.datas.length > 0, marcaT: D.datas.length ? "Marcar outra data" : "Marcar uma data", marcadas: [...D.datas].sort((p, q) => (p.data < q.data ? -1 : 1)).map(y => { const k = dn(y.data), fim = C.fimDaData(y), l = livreEm(k); return { id: y.id, n: k > 0 ? k : k ? "já" : "é", u: k > 0 ? (k === 1 ? "dia" : "dias") : k ? "foi" : "hoje", nome: y.nome, sub: (fim > y.data ? entre(y.data, fim) : diaMes(y.data) + (y.data.slice(0, 4) === h.slice(0, 4) ? "" : " de " + y.data.slice(0, 4))) + (y.v ? `, ${R(y.v)} para gastar` : ""), valor: k > 0 && l != null && temValor ? R(l) : "", valorT: k > 0 && l != null && temValor ? "deve ter livres" : "" }; }),
      feriados: FER.slice(0, 12).map(([d, nome]) => {
        const m = d.slice(0, 7), w = D.sal.meses[m], v = w && w.modo !== "horas" ? w.dias[d.slice(8)] : null, on = !!v, pg = on && D.sal.bruto ? this.mem("fer" + d, () => this.extraDoDia(d)) : null;
        return { nome, dia: +d.slice(8), mes: mesDe(m).slice(0, 3), on, ver: w && w.modo === "horas" ? "none" : "block", sub: pg ? `+ ${R(pg.v)} em ${entreDias(pg.data)}` : `${DIAS[dataDe(d).getDay()]}, ${fmtHoras(D.sal.jornada[dataDe(d).getDay()] || 8)} horas`, corSub: pg ? "var(--entra)" : "var(--fraco)", botao: on ? "Marcado" : "Vou trabalhar", fundo: on ? "var(--tom)" : "var(--tom-f)", letra: on ? "var(--sobre)" : "var(--tom)", vai: () => { if (on) { toque(); muda(() => C.mudaRegra(D, () => { delete garante(m).dias[d.slice(8)]; }), `${nome}: desmarcado`); } else marcaExtra({ data: d }); } };
      })
    };
  },
  /** Quanto um dia marcado soma, limpo, e em que data cai. */
  extraDoDia(d) { const f = C.folhaDoDia(D, d), S = JSON.parse(JSON.stringify(D)); delete S.sal.meses[d.slice(0, 7)].dias[d.slice(8)]; const c = conta(f); return { v: cent(c.resto - C.folha(S, f).resto), data: c.dataR }; }
});

/* ---------- holerite ---------- */
/** A conta de uma folha, linha por linha. */
function contaDe(f) {
  const c = conta(f), m = C.horasDe(D, f), de = D.sal.depois && !D.sal.fecha ? " de " + mesDe(m) : "", l = linha;
  return `<section><div class="topo"><h2>A conta de ${mesDe(f)}</h2>${c.liquido < c.adiant ? '<span class="selo tarde">Confira os descontos</span>' : ""}</div>${l("Salário", D.sal.bruto)}${c.e100 ? l(`${fmtHoras(c.h100)} h a 100%${de}`, c.e100) : ""}${c.e70 ? l(`${fmtHoras(c.h70)} h a 70%${de}`, c.e70) : ""}${c.dsr ? l("Descanso (DSR)", c.dsr) : ""}${l("INSS", c.inss, "menos")}${l("Imposto de Renda", c.ir, "menos")}${c.vt ? l("Vale-transporte", c.vt, "menos") : ""}${c.outros ? l("Outros descontos", c.outros, "menos") : ""}${l("Líquido", c.liquido, "total")}${l(`Adiantamento, em ${diaMes(c.dataA)}`, c.adiant, "menos")}${l(`Cai em ${diaMes(c.dataR)}`, c.resto)}
    ${c.tabelaVelha ? `<div class="alerta" style="margin-top:12px">Esta conta usa o INSS de ${tabela().ano}. A tabela nova costuma sair em janeiro. <button data-a="tabInss">Atualizar os limites</button></div>` : ""}${c.partes.length > 1 ? `<p class="nota" style="margin-top:10px">Até 15/12, a hora é o salário por ${c.partes[0].div}. Depois, por ${c.partes[1].div}. <button class="link" data-a="verLei">Entender</button></p>` : ""}${c.tabela.previa ? `<p class="nota" style="margin-top:10px">INSS de ${c.tabela.ano} em prévia. O número final entra sozinho em janeiro.</p>` : ""}
    <div class="quando"><span>${D.sal.fecha ? `Os dias de ${deAte(f)} caem em` : `As horas de ${mesDe(m)} caem em`} <b>${diaMes(c.dataR)}</b></span><button class="link" data-a="quandoCai">Mudar</button></div>
    <p class="nota" style="margin-top:10px">${c.e100 || c.e70 ? (c.dsr ? `DSR com ${c.uteis} dias úteis e ${c.descanso} domingos e feriados nacionais. ` : "Sem o descanso (DSR) das horas extras. Dá para somar em Meu salário e jornada. ") : ""}O holerite é que vale.</p></section>
    <div class="menus">${menu("ponto", "Ver os dias", D.sal.fecha ? deAte(f) : "Os dias de " + mesDe(m), "verDias", m)}${menu("nota", "Meu salário e jornada", `${R(D.sal.bruto)} por ${C.divisorEm(D.sal, hoje())} horas`, "cfgSalario")}${menu("tabela", "Tabela do INSS", "Limites de " + c.tabela.ano + (c.tabela.previa ? ", em prévia" : ""), "tabInss")}${menu("cofre", "13º, férias e FGTS", `13º de ${ano13()}: ${R(C.decimo(D, ano13()).liquido)}`, "ir", "direitos")}</div>`;
}
Object.assign(Casca.prototype, {
  v_holerite(s) {
    const h = hoje();
    if (!D.sal.bruto) return { noHolerite: true, semHol: true, v: 0, rotulo: "Holerite", resumo: "Coloque o seu salário para calcular", degraus: [], holerites: [], holX: vaiX(0), confere: false, confereFundo: "var(--campo)", confereT: "Falta o seu salário", confereX: "Com ele, o app faz a conta dos descontos e das extras.", confereB: "Colocar o meu salário", holF: "", contaH: "" };
    let f0 = C.folhaDoDia(D, h);
    for (let i = 0; i < 3 && conta(somaMes(f0, -1)).dataR >= h; i++) f0 = somaMes(f0, -1);
    const f = s.hol || holeriteNovo() || f0, L0 = [-1, 0, 1].map(i => somaMes(f0, i)), L = L0.includes(f) ? L0 : [-1, 0, 1].map(i => somaMes(f, i)), c = conta(f), b = D.sal.bruto, ex = cent(c.e100 + c.e70 + c.dsr), out = cent(c.vt + c.outros), cai = Math.max(0, c.resto);
    let y = c.total;
    const desce = v => { const a = Math.max(0, cent(y - v)), t = [a, y]; y = a; return t; }, dI = desce(c.inss), dR = c.ir ? desce(c.ir) : null, dO = out ? desce(out) : null, dA = desce(c.adiant);
    const G = [
      { id: "bruto", nome: "salário", v: b, a: 0, b, cor: "var(--hl)", t: "Salário antes dos descontos", x: `Por ${C.divisorEm(D.sal, hoje())} horas no mês` },
      ex && { id: "extra", nome: "extras", v: ex, mais: 1, a: b, b: c.total, cor: RISCA, t: c.dsr ? "Horas extras e descanso" : "Horas extras", x: somaHoras(c) },
      { id: "inss", nome: "INSS", v: -c.inss, a: dI[0], b: dI[1], cor: DEITA, t: "Desconto do INSS", x: "Conta para a aposentadoria e o auxílio" },
      dR && { id: "ir", nome: "imposto", v: -c.ir, a: dR[0], b: dR[1], cor: DEITA, t: "Imposto de Renda", x: "Só entra acima de R$\u00a05.000 no mês" },
      dO && { id: "outros", nome: "outros", v: -out, a: dO[0], b: dO[1], cor: DEITA, t: "Outros descontos", x: c.vt ? "Com o vale-transporte" : "Os que você cadastrou" },
      { id: "adi", nome: "adiant.", v: -c.adiant, a: dA[0], b: dA[1], cor: DEITA, t: "Adiantamento", x: `${c.dataA <= h ? "Já veio antes" : "Vem antes"}, em ${diaMes(c.dataA)}` },
      { id: "cai", nome: "cai", v: c.resto, a: 0, b: cai, cor: "#ffffff", t: `${c.dataR < h ? "Caiu" : "Cai"} em ${diaMes(c.dataR)}`, x: ex ? `Com ${somaHoras(c)}` : "Já com os descontos" }
    ].filter(Boolean), sel = G.find(x => x.id === s.degrau) || G[G.length - 1], k = 166 / Math.max(1, c.total), hol = dadosMes(C.horasDe(D, f)).hol, r = hol && Object.keys(hol).length ? C.confere(D, f, hol) : null;
    return {
      temHol: true, semHol: false, noHolerite: true, v: Math.abs(sel.v) * (c.resto < 0 && sel.id === "cai" ? -1 : 1), rotulo: sel.t, resumo: sel.x, holF: f, holerites: seg(L.map(x => [x, entreDias(conta(x).dataR)]), L.indexOf(f), x => this.setState({ hol: x, degrau: null })), holX: vaiX(L.indexOf(f)),
      degraus: G.map((x, i) => { const on = x === sel && !!s.degrau; return { nome: x.nome, on, fala: `${x.t}, ${R(Math.abs(x.v))}`, y: 33 + x.a * k + "px", h: Math.max(2, (x.b - x.a) * k) + "px", yt: 37 + x.b * k + "px", liga: 33 + (x.v < 0 ? x.a : x.b) * k + "px", temLiga: i === G.length - 1 ? 0 : 0.7, cor: x.cor, valor: (D.ui.oculto ? "" : x.v < 0 ? "−" : x.mais ? "+" : "") + inteiro(x.v), fundo: on ? "rgba(255, 255, 255, .13)" : "transparent", letra: on || x.id === "cai" ? "#ffffff" : "var(--hs)", peso: on ? 700 : 400, vai: () => this.setState({ degrau: on ? null : x.id }) }; }),
      confere: !!(r && r.bate), confereFundo: r && r.bate ? "var(--tom-f)" : "var(--campo)", confereT: !r ? (c.dataR > h ? `Deve cair ${R(c.resto)}` : "Já tem o holerite?") : r.bate ? "Veio certo" : r.falta ? `Faltam ${R(r.falta)}` : "Tem diferença", confereX: !r ? (c.dataR > h ? "Quando o papel chegar, copie as linhas e o app compara." : "Copie as linhas do papel, e o app compara com os dias que você marcou.") : r.bate ? "O holerite bate com a conta do app." : r.falta ? "Veio menos do que você marcou. A mensagem para a empresa já está pronta." : "Veja em que linha, e o que pode ser.", confereB: r ? "Ver a comparação" : "Conferir com o papel",
      contaH: contaDe(f)
    };
  }
});

/* ---------- resumo do mês ---------- */
Object.assign(Casca.prototype, {
  v_mes(s) {
    const m = mesDoResumo(), x = C.fechamento(D, m), nome = mesDe(m), guardou = Math.max(0, x.guardou), sobra = cent(x.entrou - x.gastou - guardou), max = 8 - (guardou ? 1 : 0) - (sobra > 0 ? 1 : 0), vis = x.cats.length > max ? x.cats.slice(0, max - 1) : x.cats, resto = x.cats.slice(vis.length), q = [...vis.map(c => [c.cat, c.v, TINTAS[c.cat]]), ...(resto.length ? [[`Mais ${resto.length}`, soma(resto, c => c.v), "url(#pro-volta)"]] : []), ...(guardou ? [["Metas", guardou, TINTAS.Metas]] : []), ...(sobra > 0 ? [["Sobrou", sobra, TINTAS.Sobrou]] : [])];
    const total = q.reduce((t, y) => t + y[1], 0), esc = 180 / Math.max(total, x.entrou, 1), a0 = 31 + (180 - Math.max(total, x.entrou) * esc) / 2, F = y => y.toFixed(1), vazio = !x.entrou && !x.gastou && !guardou;
    let a = a0, b = 10;
    const vao = Math.min(7, q.length > 1 ? (220 - total * esc) / (q.length - 1) : 7), nos = q.map(([k, v, tinta]) => { const h = v * esc, n = { k, v, tinta, a0: a, a1: a + h, b0: b, b1: b + Math.max(1.5, h) }; a += h; b += h + vao; return n; }), ys = nos.map(n => Math.max(15, (n.b0 + n.b1) / 2)), N = nos.length;
    for (let i = 1; i < N; i++) ys[i] = Math.max(ys[i], ys[i - 1] + 27);
    let lim = 226;
    for (let i = N - 1; i >= 0; i--) { ys[i] = Math.min(ys[i], lim); lim = ys[i] - 27; }
    const fonte = x.entrou ? "M20 " + F(a0) + "L29 " + F(a0) + "L29 " + F(a0 + x.entrou * esc) + "L20 " + F(a0 + x.entrou * esc) + "Z" : "M0 0Z", sel = nos.find(n => n.k === s.fluxo), pcE = v => (x.entrou ? `${Math.round(v / x.entrou * 100)}% do que entrou` : "");
    const m0 = mesHoje(), u3 = [-2, -1, 0].map(i => somaMes(m0, i)), M = u3.includes(m) ? u3 : [-1, 0, 1].map(i => somaMes(m, i)), ant = somaMes(m, -1), cA = Object.fromEntries(C.porCategoria(D, ant).map(c => [c.cat, c.v])), cN = Object.fromEntries(x.cats.map(c => [c.cat, c.v])), cmp = [...new Set([...Object.keys(cN), ...Object.keys(cA)])].map(k => [k, cN[k] || 0, cA[k] || 0]), mx = Math.max(1, ...cmp.map(c => Math.max(c[1], c[2]))) * 1.02, temA = Object.keys(cA).length > 0;
    const evo = this.mem("evo", () => C.evolucao(D, hoje(), 12)), alto = Math.max(1, ...evo.map(e => e.v)), de100 = (v, um, mais) => { const n = Math.round(v / x.entrou * 100); return n ? `R$\u00a0${n} ${n === 1 ? um : mais}` : ""; }, partes = [de100(x.gastou, "saiu", "saíram"), de100(guardou, "foi para as metas", "foram para as metas"), de100(Math.max(0, sobra), "sobrou", "sobraram")].filter(Boolean);
    return {
      noMes: true, v: sel ? sel.v : x.entrou, rotulo: sel ? `${{ Metas: "Guardado", Sobrou: "Sobrou" }[sel.k] || sel.k} em ${nome}` : `Entrou em ${nome}`, resumo: sel ? pcE(sel.v) : vazio ? (m > m0 ? "Este mês ainda não chegou" : "Nada anotado neste mês") : sobra > 0 ? `${m === m0 ? "Sobram, até agora," : "Sobraram"} ${R(sobra)}` : sobra < 0 ? `Saíram ${R(-sobra)} a mais do que entrou` : "Tudo que entrou teve destino", mesCurto: mesAno(m), mesAntes: () => A.mesR(-1), mesDepois: () => A.mesR(1),
      semFluxo: vazio, semFluxoT: m > m0 ? "Este mês ainda não chegou." : "Marque o que caiu e anote os gastos para ver o caminho do dinheiro.", fonteD: fonte, fonteC: css(fonte), mesesR: seg(M.map(y => [y, Maiusc(mesDe(y))]), M.indexOf(m), y => { this.setState({ fluxo: null }); A.verResumo(y); }), mesRX: vaiX(M.indexOf(m)),
      fluxos: nos.map((n, i) => { const h = n.a1 - n.a0, d = Array.from({ length: 14 }, (_, w) => { const y = (w + 0.5) / 14 * h, A1 = (n.a0 + y).toFixed(2), B = (n.b0 + y).toFixed(2); return "M29 " + A1 + "C125 " + A1 + " 130 " + B + " 226 " + B; }).join(""), p = "M226 " + F(n.b0) + "L236 " + F(n.b0) + "L236 " + F(n.b1) + "L226 " + F(n.b1) + "Z", on = sel === n; return { nome: n.k, d, dc: css(d), p, pc: css(p), tinta: n.tinta, fio: on ? "#ffffff" : "var(--hl)", grosso: Math.max(0.12, h / 14 * (on ? 0.6 : 0.46)).toFixed(2) + "px", forca: !sel || on ? 1 : 0.28, on, letra: !sel || on ? "#ffffff" : "var(--hs)", y: F(ys[i]) + "px", valor: inteiro(n.v), fala: `${n.k}, ${R(n.v)}`, vai: () => { vibra(5); this.setState({ fluxo: on ? null : n.k }); } }; }),
      temMudou: x.cats.length > 0 || temA, mesCompara: temA ? `Em relação a ${mesDe(ant)}` : "O que mais pesou", mesTraco: temA ? `A barra é ${nome}. O traço marca ${mesDe(ant)}.` : `Os gastos de ${nome}, do maior para o menor.`,
      mudou: cmp.map(([k, v, w]) => [k, v, cent(v - w), w]).sort((p, r) => (temA ? Math.abs(r[2]) - Math.abs(p[2]) : r[1] - p[1])).slice(0, 7).map(([k, v, d, w]) => ({ nome: k, valor: Rn(v, 0), w: v / mx * 100 + "%", antes: temA ? w / mx * 100 + "%" : "0%", temAntes: temA ? 1 : 0, dif: !temA ? Math.round(v / Math.max(1, x.gastou) * 100) + "%" : Math.abs(d) < 1 ? "igual" : `${Rn(Math.abs(d), 0)} a ${d < 0 ? "menos" : "mais"}`, cor: temA && d < -1 ? "var(--entra)" : "var(--tinta)", vai: () => { this.filtro = k; A.verGastosMes(m); } })),
      mesFrase: x.entrou && partes.length ? `De cada R$\u00a0100 que entraram, ${partes.join(", ").replace(/, ([^,]*)$/, " e $1")}.` : `Saíram ${R(x.gastou)} em ${nome}.`, mesMaior: x.maior ? `O maior gasto foi ${x.maior.nome}, ${R(x.maior.valor)}, no dia ${+x.maior.data.slice(8)}. ${x.n > 1 ? "Foram" : "Foi"} ${plural(x.n, "gasto", "gastos")} em ${plural(x.dias, "dia", "dias")}.` : "", mesSegura: this.mem("segura", seguraMeses), ...(q => ({ temPeq: q.n > 2, peqFrase: `Os ${q.n} gastos de até R$\u00a0${q.ate} deram ${R(q.v)}, ${Math.max(1, Math.round(q.v / Math.max(1, x.gastou) * 100))}% do que saiu.`, peq: q.nomes.slice(0, 5).map(y => ({ nome: y.nome, vezes: plural(y.n, "vez", "vezes"), valor: R(y.v), fala: `${y.nome}, ${plural(y.n, "vez", "vezes")}, ${R(y.v)}. Procurar`, vai: () => A.procurar(y.nome) })) }))(C.pequenos(D, m)), ...((q, a) => ({ temImp: q.n > 0, impFrase: `${q.n === 1 ? "Foi 1 gasto" : `Foram ${q.n} gastos`} que não ${q.n === 1 ? "estava" : "estavam"} nos planos: ${R(q.v)}, ${Math.max(1, Math.round(q.v / Math.max(1, x.gastou) * 100))}% do que saiu.${!a.n ? "" : Math.abs(q.v - a.v) < 1 ? ` O mesmo que em ${mesDe(ant)}.` : ` ${R(Math.abs(cent(q.v - a.v)))} a ${q.v < a.v ? "menos" : "mais"} que em ${mesDe(ant)}.`}`, imps: q.l.slice(0, 5).map(g => ({ nome: g.nome, dia: diaMes(g.data), valor: R(g.valor), id: g.id, fala: `${g.nome}, ${diaMes(g.data)}, ${R(g.valor)}. Editar` })) }))(C.impulsos(D, m), C.impulsos(D, ant)),
      temTinha: evo.length > 1, falaTinha: "No fim de cada mês: " + evo.map(e => `${mesDe(e.m)} ${R(e.v)}`).join(", "), tinhaN: `repeat(${Math.max(1, evo.length)}, minmax(0, 1fr))`, tinhaG: evo.length > 7 ? "5px" : "10px", tinha: evo.map((e, i) => ({ id: e.m, on: e.m === m, fala: `${mesDe(e.m)}: ${R(e.v)}`, nome: mesDe(e.m).slice(0, 3), valor: evo.length < 7 || e.m === m ? (e.v < 0 && !D.ui.oculto ? "−" : "") + inteiro(e.v) : "", h1: Math.max(2, Math.max(0, e.v) / alto * 136) + "px", cor: e.m === m ? "var(--tom)" : RISCAT, espera: i * 40 + "ms", letra: e.m === m ? "var(--tinta)" : "var(--fraco)" }))
    };
  }
});

/* ---------- 13º, férias e FGTS ---------- */
Object.assign(Casca.prototype, {
  v_direitos(s) {
    const ano = ano13(), m = s.mesD || 12, tp = s.tipoD || 0, X = this.mem("direitos", () => { const x = C.decimo(D, ano), ini = somaMes(mesHoje(), 1) + "-01", fe = C.ferias(D, ini, 30).liquido, fg = [0]; for (let i = 1; i <= 12; i++) fg.push(cent(fg[i - 1] + C.folha(D, `${ano}-${doisDigitos(i)}`).total * 0.08)); return { x, fe, fg }; }), conta1 = X.x.meses || 12, v13 = cent(X.x.liquido * Math.min(m, conta1) / conta1), vFe = cent(X.fe * m / 12), vFg = X.fg[m], ate = MESES[m - 1], fim = m === 12, T = ["Tudo", "13º", "Férias", "FGTS"], sem = !D.sal.bruto;
    const topo = [[cent(v13 + vFe + vFg), `Juntado até ${ate} de ${ano}`, "13º, um terço de férias e FGTS"], [v13, fim ? `13º de ${ano}, já com os descontos` : `13º formado até ${ate}`, fim ? `Cai em ${diaMes(X.x.data1)} e ${diaMes(X.x.data2)}` : `${m} de 12 meses trabalhados`], [vFe, fim ? "Um terço das férias, já limpo" : `Um terço formado até ${ate}`, fim ? "Cai dois dias antes de sair" : `${m} de 12 meses trabalhados`], [vFg, `FGTS depositado até ${ate}`, "São 8% de cada folha, todo mês"]][tp];
    const poe = e => { const q = e.currentTarget.getBoundingClientRect(), g = Math.atan2(e.clientX - q.left - q.width / 2, q.top + q.height / 2 - e.clientY), n = Math.floor(((g < 0 ? g + Math.PI * 2 : g) / Math.PI * 6)) % 12 + 1; if (n !== this.state.mesD) { vibra(4); this.setState({ mesD: n }); } }, tipo = i => this.setState({ tipoD: i });
    return {
      nosDireitos: true, v: topo[0], rotulo: topo[1], resumo: sem ? "Coloque o seu salário para calcular" : topo[2], pegaA: e => { this.dedoA = true; e.currentTarget.setPointerCapture(e.pointerId); poe(e); }, levaA: e => { if (!this.dedoA) return; if (this.solto(e)) { this.dedoA = false; return; } poe(e); }, soltaA: () => { this.dedoA = false; }, falaRoda: `Roda de doze meses. Até ${ate}: 13º ${R(v13)}, férias ${R(vFe)}, FGTS ${R(vFg)}`,
      avos: RODA.flatMap((l, r) => l.map((d, i) => ({ d, cor: i < m ? ["var(--hl)", "url(#pro-risca)", "url(#pro-deitada)"][r] : "var(--hc)", forca: !tp || tp === r + 1 ? 1 : 0.25, espera: i * 38 + r * 60 + "ms" }))), letrasA: [..."JFMAMJJASOND"].map((t, i) => { const g = (i + 0.5) * Math.PI / 6; return { t, x: (120 + 107.5 * Math.sin(g)).toFixed(1), y: (124.3 - 107.5 * Math.cos(g)).toFixed(1), cor: i < m && tp < 2 ? "var(--hp)" : "var(--hs)" }; }),
      ponteiro: m * 30 + "deg", avoMes: ate.slice(0, 3), avoN: m + " de 12", avosV: [["13º", v13, "var(--hl)"], ["Férias", vFe, RISCA], ["FGTS", vFg, DEITA]].map(([nome, v, cor], i) => ({ nome, valor: Rn(v, 0), cor, on: tp === i + 1, forca: !tp || tp === i + 1 ? 1 : 0.45, vai: () => tipo(tp === i + 1 ? 0 : i + 1) })), tiposD: seg(T.map((x, i) => [i, x]), tp, tipo), tipoDX: vaiX(tp), temCorpo: true, corpo: this.mem("corpoD", corpoDireitos)
    };
  }
});

/* ---------- quem me deve ---------- */
Object.assign(Casca.prototype, {
  v_deve(s) {
    const h = hoje(), ab = D.deve.filter(x => C.devem(x) > 0).sort((a, b) => ((a.volta || "9") < (b.volta || "9") ? -1 : 1)), pg = D.deve.filter(x => !C.devem(x)), no = s.abaD === 1, L = no ? pg : ab, val = x => (no ? x.valor : C.devem(x)), tot = soma(L, val), mx = Math.max(1, ...L.map(val)), lado = L.length < 4 ? 122 : L.length === 4 ? 92 : L.length === 5 ? 74 : 66, tarde = y => !!y.volta && y.volta < h, prazo = y => (tarde(y) ? `atrasou ${plural(diasEntre(y.volta, h), "dia", "dias")}` : y.volta ? (y.volta === h ? "combinou para hoje" : "combinou " + diaMes(y.volta)) : "desde " + diaMes(y.data)), sel = !no && ab.find(y => y.id === s.quem), x = sel || ab[0], nT = ab.filter(tarde).length, tom = s.tomD || 0, nome1 = x ? x.nome.split(" ")[0] : "";
    const texto = V => (!x ? "" : tom === 0 ? `Oi, ${nome1}! Tudo bem? Passando para lembrar ${x.de ? `da sua parte em ${x.de}, ${V}` : `dos ${V} que te emprestei em ${diaMes(x.data)}`}. Quando der, me avisa. Valeu!` : tom === 1 ? `Oi, ${nome1}. ${tarde(x) ? `Os ${V} eram para ${diaMes(x.volta)}. Consegue me passar esta semana?` : x.volta ? `Combinamos os ${V} para ${x.volta === h ? "hoje" : diaMes(x.volta)}. Está de pé?` : `Consegue me passar os ${V} até o fim do mês?`}` : `Oi, ${nome1}! Pode mandar os ${V} no meu Pix? Obrigado!`), pago = x ? cent(x.valor - C.devem(x)) : 0;
    return {
      noDeve: true, deveAberto: !no, devePagos: no, v: sel ? C.devem(sel) : tot, rotulo: no ? "Já pagaram para você" : sel ? `${sel.nome} deve para você` : "Devem para você", resumo: no ? (pg.length ? plural(pg.length, "pessoa", "pessoas") : "Ninguém ainda") : sel ? Maiusc(prazo(sel)) : ab.length ? plural(ab.length, "pessoa", "pessoas") + (nT ? `, ${plural(nT, "atrasada", "atrasadas")}` : "") : "Ninguém te deve", serrilha: SERRILHA, renda: RENDA, semMoeda: !L.length, semMoedaT: no ? "Quem pagar aparece aqui." : "Emprestou dinheiro? Anote aqui embaixo, e o app lembra no dia.",
      moedasD: L.slice(0, 12).map((y, i) => ({ nome: y.nome.split(" ")[0], valor: Rn(val(y), val(y) % 1 ? 2 : 0), sigla: (y.nome.trim()[0] || "?").toUpperCase(), t: Math.round(lado * Math.max(0.6, Math.sqrt(val(y) / mx))), on: sel === y, sobe: sel === y ? "-9px" : "0px", anel: sel === y ? "#ffffff" : "var(--hl)", letras: no ? 0 : 1, pago: no ? 1 : 0, letra: !no && tarde(y) ? "#ffab99" : "var(--hs)", anima: "rola", espera: i * 90 + "ms", fala: `${y.nome}, ${R(val(y))}, ${prazo(y)}`, vai: () => { if (no) return A.editDeve(y.id); vibra(8); this.setState({ quem: sel === y ? null : y.id }); } })),
      abasD: seg([[0, "Devem"], [1, "Já pagaram"]], no ? 1 : 0, i => this.setState({ abaD: i, quem: null })), abaDX: vaiX(no ? 1 : 0), temQuem: !!x, quemId: x ? x.id : "", quemT: x ? "Lembrar " + nome1 : "", quemS: x ? (x.de ? `${x.de}, ` : "") + prazo(x) : "", quemCor: x && tarde(x) ? "var(--sai)" : "var(--fraco)", tons: segClaro([[0, "Leve"], [1, "Direta"], [2, "Com Pix"]], tom, i => this.setState({ tomD: i })), tomX: vaiX(tom), quemM: x ? texto(R(C.devem(x))) : "", quemManda: () => fMandar("Lembrar " + x.nome, texto(Rv(C.devem(x)))), quemMuda: pago ? `Já pagou ${R(pago)} de ${R(x.valor)}. Ver ou mudar` : "Mudar este empréstimo",
      pagosL: pg.map(y => ({ id: y.id, nome: y.nome, sub: y.pagos.length ? "pagou em " + diaMes(y.pagos[y.pagos.length - 1].d) : "", valor: "+ " + R(y.valor) }))
    };
  }
});

/* ---------- à vista ou parcelado ---------- */
const linhas2 = l => l.filter(Boolean).map(([nome, valor]) => ({ nome, valor }));
Object.assign(Casca.prototype, {
  v_vista(s) {
    const P = s.vP, n = s.vN, dc = s.vD, tx = taxasHoje(), vista = cent(P * (1 - dc / 100)), parc = cent(P / n), c = C.comparaParcelas(vista, parc, n, tx), g = c.ganho, emp = Math.max(0, (1 - c.precisa / P) * 100), th = s.de != null ? 0 : 11 * Math.tanh((c.precisa - vista) / P / 0.055), r = th * Math.PI / 180, dx = 472 - 472 * Math.cos(r), dy = 472 * Math.sin(r), F = y => y.toFixed(1) + "px", V = [3, 6, 10, 12], topo = g < -1 ? [-g, "À vista você economiza", dc ? `Com ${dc}% de desconto` : ""] : g > 1 ? [g, "Parcelado sobra para você", "Se o dinheiro ficar rendendo no CDB"] : [Math.abs(g), "Dá quase no mesmo", "Escolha o que for mais fácil"], solta = () => { if (!this.arV) return; this.arV = null; this.forceUpdate(); };
    this.vMax = Math.max(this.vMax || 6000, Math.ceil(P / 1000) * 1000);
    return {
      naVista: true, semRosa: true, v: topo[0], rotulo: topo[1], resumo: topo[2], balanca: BALANCA, pegaV: e => { this.arV = { x: e.clientX, d: this.state.vD, w: e.currentTarget.clientWidth }; }, levaV: e => { const a = this.arV; if (!a) return; if (this.solto(e)) return solta(); const d = Math.max(0, Math.min(20, a.d + Math.round((e.clientX - a.x) / (a.w / 26)))); if (d !== this.state.vD) { vibra(4); this.setState({ vD: d }); } }, soltaV: solta, balGira: th.toFixed(2) + "deg", balE: `translate(${F(-472 + dx)}, ${F(-dy)})`, balD: `translate(${F(472 - dx)}, ${F(dy)})`, balTempo: s.de != null || calmo.matches ? "0s" : this.arV ? ".3s" : "1s",
      pilhaV: Array.from({ length: n }, (_, k) => `translate(${((k >> 2) - ((n - 1) >> 2) / 2) * 96} ${(-60 - (k % 4) * 17.6).toFixed(1)})`), falaBalanca: `Balança. À vista, ${R(vista)}. Parcelado, ${R(P)}. ${topo[1]}`, vistaT: dc ? `À vista, −${dc}%` : "À vista", vistaV: R(vista), parceT: `${n}x de ${Rn(parc, parc % 1 ? 2 : 0)}`, parceV: R(cent(parc * n)), vezes: seg(V.map(y => [y, y + "x"]), V.indexOf(n), y => this.setState({ vN: y })), vezesX: vaiX(V.indexOf(n)),
      vP: P, vPv: Rn(P, 0), vMax: this.vMax, vPasso: 50, vPp: (P - 50) / (this.vMax - 50) * 100 + "%", mudaVP: e => this.setState({ vP: Number(e.target.value) }), vD: dc, vDv: dc + "%", vDp: dc * 5 + "%", mudaVD: e => this.setState({ vD: Number(e.target.value) }), vFrase: `Peça desconto para pagar à vista. Em ${n} vezes, acima de ${pc(emp, 1)} já compensa.`,
      vLinhas: linhas2([["À vista", R(vista)], [`${n} parcelas de ${R(parc)}`, R(cent(parc * n))], c.juros > 0.0005 && ["Juros escondidos na parcela", pc(c.juros * 100, 2) + " ao mês"], ["Empata com", pc(emp, 1) + " de desconto"]]), vNota: `Contando o que o dinheiro renderia no CDB, a ${pc(tx.cdi)} ao ano, já sem o imposto. A primeira parcela vence em 30 dias.`, vDigita: () => fVista({ v: vista, p: parc, n })
    };
  }
});

/* ---------- a casa ---------- */
Object.assign(Casca.prototype, {
  /** A simulação guardada, ou uma para começar. */
  daCasa() { const k = D.casa || {}, m = D.metas.find(x => !x.feita && chaveIcone(x) === "casa"), V = k.valor || 180000; return { cV: V, cE: k.entrada != null ? k.entrada : Math.min(V * 0.8, m ? m.alvo || m.guardado : 20000), cR: Math.round((D.sal.bruto || 3000) / 100) * 100, cA: k.anos || 35, cT: k.tipo || "sac", cJ: k.juros || null, cK: null }; },
  v_casa(s0) {
    const s = s0.cV ? s0 : { ...s0, ...this.daCasa() }, fx = FAIXAS.find(y => s.cR <= y[0]), J = s.cJ || fx[1], A1 = s.cA, V = s.cV, eMax = Math.max(1000, Math.floor(V * 0.95 / 1000) * 1000), E = Math.min(s.cE, eMax), sac = s.cT === "sac", x = C.financia(V, E, J, A1, s.cT), p = x.p, n = x.n, i = Math.pow(1 + J / 100, 1 / 12) - 1, px = sac ? 0 : x.primeira, m = D.metas.find(y => !y.feita && chaveIcone(y) === "casa"), tem = m ? cent(m.guardado + doFgts(m)) : 0, k0 = D.casa;
    const ano = y => { const q = 12 * (y - 1), S = sac ? p - p / n * q : p * Math.pow(1 + i, q) - px * (Math.pow(1 + i, q) - 1) / i, j = S * i, a = sac ? p / n : px - j; return { S, j, a, t: j + a }; };
    const lim = s.cR * 0.3, ok = x.primeira <= lim + 0.005, cabeP = C.cabeNaRenda(s.cR, J, A1, s.cT), mx = Math.max(x.primeira, lim) * 1.2, k = 212 / mx, y = s.cK && Math.min(A1, s.cK), Y = y && ano(y), pos = y ? (y - 0.5) / A1 * 100 : 0, PR = [10, 15, 20, 25, 30, 35], poeE = q => this.setState({ ...(this.state.cV ? {} : this.daCasa()), cK: null, ...q });
    const poe = e => { const a = Math.max(1, Math.min(A1, Math.ceil(this.parte(e) * A1))); if (a !== this.state.cK) { vibra(3); this.setState({ cK: a }); } }, [pegaC, levaC, soltaC] = this.anda(poe, () => this.setState({ cK: null })), igual = k0 && k0.valor === V && k0.entrada === E && k0.anos === A1 && k0.tipo === s.cT && k0.juros === J;
    this.cVmax = Math.max(this.cVmax || 400000, Math.ceil(V / 100000) * 100000); this.cRmax = Math.max(this.cRmax || 12000, Math.ceil(s.cR / 1000) * 1000);
    const faixa = (v, a, b) => (b > a ? (v - a) / (b - a) * 100 : 0) + "%";
    return {
      naCasa: true, v: y ? Y.t : x.primeira, rotulo: y ? `Parcela no ano ${y}` : "Primeira parcela", resumo: y ? `${y === 1 ? "Deve" : "Ainda deve"} ${Rn(Y.S, 0)}` : sac ? `Vai caindo até ${R(x.ultima)} na última` : "Igual do começo ao fim", pegaC, levaC, soltaC, falaCasa: `Parcela por ano, de ${R(x.primeira)} no começo a ${R(x.ultima)} no fim. Trinta por cento da renda são ${R(lim)}`, deita: `repeating-linear-gradient(${sac ? 0 : 180}deg, var(--hl) 0 1.6px, transparent 1.6px 4px)`, casaVao: A1 > 25 ? "1.5px" : A1 > 15 ? "2.5px" : "4px",
      casaA: Array.from({ length: A1 }, (_, q) => { const z = ano(q + 1); return { j: (z.j * k).toFixed(1) + "px", a: (z.a * k).toFixed(1) + "px", forca: !y || y === q + 1 ? 1 : 0.38, espera: q * 14 + "ms" }; }), casaL: 26 + lim * k + "px", casaLt: 29 + lim * k + "px", casaLn: `30% da renda, ${Rn(lim, 0)}`, casaMeio: `ano ${Math.round(A1 / 2)}`, casaFim: `ano ${A1}`, casaVe: y ? "visible" : "hidden", casaX: pos + "%", casaXt: -pos + "%", casaN: y ? `ano ${y}, juros ${Rn(Y.j, 0)}` : "",
      tiposF: seg([["sac", "Vai caindo"], ["price", "Sempre igual"]], sac ? 0 : 1, q => poeE({ cT: q })), tipoFX: vaiX(sac ? 0 : 1), cabe: ok, cabeF: ok ? "var(--tom-f)" : "var(--campo)", cabeT: ok ? "Cabe na renda" : `Pede renda de ${Rn(x.renda, 0)}`, cabeX: ok ? "A primeira parcela não passa de 30% da renda da família." : `Com esta renda, o banco costuma financiar até ${Rn(Math.floor(cabeP / 100) * 100, 0)}. A entrada teria que ser de ${Rn(Math.ceil(Math.max(0, V - cabeP) / 100) * 100, 0)}.`,
      cV: V, cVv: Rn(V, 0), cVmin: Math.min(80000, V), cVmax: this.cVmax, cVp: faixa(V, Math.min(80000, V), this.cVmax), mudaCV: e => { const v = Number(e.target.value); poeE({ cV: v, cE: Math.min(E, Math.floor(v * 0.95 / 1000) * 1000) }); }, cE: E, cEmax: eMax, cEv: Rn(E, 0), cEp: faixa(E, 0, eMax), mudaCE: e => poeE({ cE: Number(e.target.value) }), cR: s.cR, cRv: Rn(s.cR, 0), cRmax: this.cRmax, cRp: faixa(s.cR, 1600, this.cRmax), mudaCR: e => { const v = Number(e.target.value); poeE({ cR: v, cJ: FAIXAS.find(q => v <= q[0])[1] }); },
      prazos: segClaro(PR.map(z => [z, z]), PR.indexOf(A1), z => poeE({ cA: z })), prazoX: vaiX(PR.indexOf(A1)), casaR: linhas2([["Financiado", Rn(p, 0)], ["Juros até o fim", Rn(x.juros, 0)], ["Total das parcelas", Rn(x.total, 0)], tem > 0 && ["Já tem para a entrada", Rn(tem, 0)], E > tem && ["Falta para a entrada", Rn(E - tem, 0)]]),
      guardaCT: igual ? "Simulação guardada" : "Guardar esta simulação", guardaCF: igual ? "var(--campo)" : "var(--tom)", guardaCL: igual ? "var(--fraco)" : "var(--sobre)", guardaCasa: () => { if (!igual) guardaSimulacao({ valor: V, entrada: E, juros: J, anos: A1, tipo: s.cT }); }, digitaCasa: () => fCasa({ valor: V, entrada: E, juros: J, anos: A1, tipo: s.cT, renda: s.cR }),
      casaNota: `Juros de ${pc(J)} ao ano${s.cJ && s.cJ !== fx[1] ? "" : ", os do Minha Casa, Minha Vida para esta renda em 2026"}.${fx[2] && V > fx[2] ? ` Nesta renda, o programa vai até ${Rn(fx[2], 0)}.` : ""} Sem os seguros e a taxa do banco, que somam um pouco na parcela. Confirme na Caixa.`
    };
  }
});

/* ---------- guardar todo mês, como usar e ajustes ---------- */
Object.assign(Casca.prototype, {
  v_habitos() {
    const l = comHabito(), px = l.filter(m => !cheia(m)).map(m => C.proximoHabito(D, m, m.hab, hoje())).filter(Boolean).sort((a, b) => (a.data < b.data ? -1 : 1))[0];
    return { v: soma(l, m => jaFoi(m.hab)), rotulo: l.length ? "Guardado pelos hábitos" : "Uma parte de cada pagamento", resumo: px ? `Próximo: ${R(px.v)} em ${diaMes(px.data)}` : l.length ? "" : "Você escolhe quanto, e o app lembra no dia", temCorpo: true, corpo: telaHabitos() };
  },
  v_guia() { return { semNumero: true, temCorpo: true, corpo: this.mem("guia", telaGuia) }; },
  v_ajustes() {
    const t = ["auto", "claro", "escuro"];
    return { semNumero: true, nosAjustes: true, rosacea: ROSACEA, temaAgora: document.documentElement.dataset.tema, notas: CORES.map(([id, nome, , n]) => ({ id, nome, n, fala: `${nome}, como a nota de ${n}`, on: id === D.ui.cor, letra: id === D.ui.cor ? "#ffffff" : "var(--hs)", anel: id === D.ui.cor ? "2px solid #ffffff" : "2px solid transparent" })), temas: seg([["auto", "Automático"], ["claro", "Claro"], ["escuro", "Escuro"]], t.indexOf(D.ui.tema), id => A.tema(id)), temaX: vaiX(t.indexOf(D.ui.tema)), temCorpo: true, corpo: corpoAjustes() };
  }
});
