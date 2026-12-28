"use strict";
/* Telas do Meu Dinheiro. As contas ficam em contas.js.
   window.Android (MainActivity.java) guarda os dados e marca os avisos no celular. */
const C = window.Contas;
const nat = window.Android || null;
/** No iPhone e no PC, quem faz o papel do Android é iphone/casca.js. Lá não há notificação, widget nem cópia automática. No PC, IPHONE também é verdade. */
const PC = !!(nat && nat.pc), IPHONE = !!(nat && nat.iphone), SOIP = IPHONE && !PC, podeOuvir = !!(nat && nat.ouvir) || SOIP;
const { cent, soma, fmt, fmtHoras, valor, iso, dataDe, diasEntre, somaMes, nomeMes, CATEGORIAS, DIAS, MESES } = C;

/* ---------- ajuda ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const acha = (lista, id) => lista.find(x => x.id === id);
const hoje = () => iso(new Date());
const horaAgora = () => new Date().toTimeString().slice(0, 5);
const mesHoje = () => hoje().slice(0, 7);
const curto = d => DIAS[dataDe(d).getDay()].slice(0, 3) + ", " + +d.slice(8) + " " + MESES[+d.slice(5, 7) - 1].slice(0, 3);
/** "4 a 13 de fevereiro", ou "28 de janeiro a 6 de fevereiro". */
const entre = (a, b) => (a.slice(0, 7) === b.slice(0, 7) ? `${+a.slice(8)} a ${diaMes(b)}` : `${diaMes(a)} a ${diaMes(b)}`);
const diaMes = d => +d.slice(8) + " de " + MESES[+d.slice(5, 7) - 1];
const quando = d => {
  const n = diasEntre(hoje(), d);
  return n === 0 ? "hoje" : n === 1 ? "amanhã" : n === -1 ? "ontem" : n > 0 ? `em ${n} dias` : `há ${-n} dias`;
};
const linha = (t, v, cls = "") => `<div class="lin ${cls === "menos" && !v ? "" : cls}"><span>${t}</span><b>${cls === "menos" && v ? "− " : ""}${R(v)}</b></div>`;
const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);
const Rv = v => (v < 0 ? "−" : "") + "R$\u00a0" + fmt(Math.abs(v)); // sempre mostra
const R = v => (D.ui.oculto ? "R$\u00a0••••" : Rv(v)); // respeita o olhinho

/** O valor em destaque: o R$ e os centavos ficam menores, como em um preço. */
const dinG = v => { const t = R(v), m = /^(.*?R\$\u00a0)([\d.•]+)(,\d\d)?$/.exec(t); return m ? `<small>${m[1]}</small>${m[2]}${m[3] ? `<small>${m[3]}</small>` : ""}` : t; };

const TRACOS = {
  inicio: '<path d="M4 11.2 12 4.5l8 6.7V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  nota: '<rect x="3" y="6.5" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.4"/><path d="M6.3 9.7v.01M17.7 14.3v.01"/>',
  alvo: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><path d="M12 12v.01"/>',
  ponto: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.8l2.1 2 3.9-3.8"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  olho: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.7"/>',
  olhoNao: '<path d="m4 4 16 16M9.7 6.1a9.3 9.3 0 0 1 2.3-.3c5.8 0 9.2 6.2 9.2 6.2a16 16 0 0 1-2.8 3.4M6.3 7.7A15.5 15.5 0 0 0 2.8 12s3.4 6.2 9.2 6.2a9.4 9.4 0 0 0 4-.9M10.1 10.1a2.7 2.7 0 0 0 3.8 3.8"/>',
  ajustes: '<path d="M4 7.5h9M18 7.5h2M4 16.5h2M11 16.5h9"/><circle cx="15.5" cy="7.5" r="2.4"/><circle cx="8.5" cy="16.5" r="2.4"/>',
  esq: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  dir: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  cima: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  baixo: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  check: '<path d="m5.5 12.5 4.3 4.3 8.7-9.3"/>',
  x: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  comida: '<path d="M7 4v5a2.5 2.5 0 0 0 5 0V4M9.5 4v16M17 20v-6M17 4c-1.8 1.5-2.5 4-2.5 6.5V14H17z"/>',
  onibus: '<rect x="5" y="4.5" width="14" height="12.5" rx="2.5"/><path d="M5 11.5h14M8 17v2.5M16 17v2.5M8.5 14.3v.01M15.5 14.3v.01"/>',
  recibo: '<path d="M6.5 4h11v16l-2.2-1.5-1.65 1.5L12 18.5 10.35 20 8.7 18.5 6.5 20zM10 8.5h4M10 12h4"/>',
  casa: '<path d="M4 11.5 12 5l8 6.5M6.5 10v9.5h11V10M10 19.5V14h4v5.5"/>',
  saude: '<path d="M12 19.5S4 15 4 9.3A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 8 1.8C20 15 12 19.5 12 19.5z"/>',
  musica: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.7" cy="17.5" r="2.3"/><circle cx="16.7" cy="15.5" r="2.3"/>',
  sacola: '<path d="M6 8.5h12l1 11.5H5zM9 8.5V7.5a3 3 0 0 1 6 0v1"/>',
  pontos: '<path d="M6 12v.01M12 12v.01M18 12v.01"/>',
  sino: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.8H5zM10 20.7h4"/>',
  cadeado: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v1.5"/>',
  cofre: '<rect x="4" y="5" width="16" height="13.5" rx="2.5"/><circle cx="12.5" cy="11.7" r="3"/><path d="M12.5 8.7v1.5M7 18.5v1.7M17 18.5v1.7M7 9.5v4.5"/>',
  copia: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5h-9a2 2 0 0 0-2 2v9"/>',
  abrir: '<path d="M4 18.5V6.5a1 1 0 0 1 1-1h4.5l2 2.5H19a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/>',
  tabela: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 9.7h16M4 14.3h16M10 9.7V19"/>',
  lixo: '<path d="M5 7.5h14M10 7.5V5h4v2.5M7 7.5l.8 12h8.4l.8-12"/>',
  pata: '<circle cx="6.300" cy="11.300" r="1.700"/><circle cx="9.900" cy="6.900" r="1.700"/><circle cx="14.100" cy="6.900" r="1.700"/><circle cx="17.700" cy="11.300" r="1.700"/><path d="M12 12.200c2.500 0 4.500 2.500 4.500 4.500 0 1.500-1.100 2.300-2.300 2.300-.9 0-1.400-.4-2.200-.4s-1.300.4-2.200.4c-1.200 0-2.300-.8-2.300-2.300 0-2 2-4.500 4.500-4.500z"/>',
  tesoura: '<circle cx="6.500" cy="7" r="2.500"/><circle cx="6.500" cy="17" r="2.500"/><path d="M8.600 8.400 19.500 16M8.600 15.600 19.500 8"/>',
  coracao: '<path d="M12 19.500S4.500 15 4.500 9.600A3.900 3.900 0 0 1 12 8a3.900 3.900 0 0 1 7.500 1.600C19.500 15 12 19.500 12 19.500z"/>',
  jogo: '<path d="M8 7.500h8a4.500 4.500 0 0 1 4.400 5.400l-.7 3.300a2.200 2.200 0 0 1-3.900.8L14.500 15h-5l-1.300 2a2.200 2.200 0 0 1-3.900-.8l-.7-3.300A4.500 4.500 0 0 1 8 7.500zM8.500 9.900v3M7 11.400h3M15.500 11.400h.01"/>',
  limite: '<path d="M4.5 17a8 8 0 1 1 15 0M12 14l3.5-4.5"/>',
  anel: '<circle cx="12" cy="14.9" r="6.3"/><path d="M9.7 2.7h4.6l1.6 2.2L12 8.6 8.1 4.9z"/>',
  aliancas: '<circle cx="8.8" cy="13" r="5"/><circle cx="15.2" cy="13" r="5"/>',
  escudo: '<path d="M12 3.8 18.8 6v5.4c0 4.2-2.8 7.2-6.8 8.8-4-1.6-6.8-4.6-6.8-8.8V6z"/><path d="m9 11.8 2.2 2.2 3.9-4.2"/>',
  livre: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V7.6a3.5 3.5 0 0 1 6.7-1.4M12 14.5v1.5"/>',
  carro: '<path d="M4.5 16.5v-4l1.8-4.9a1.6 1.6 0 0 1 1.5-1.1h8.4a1.6 1.6 0 0 1 1.5 1.1l1.8 4.9v4zM4.5 12.5h15M6.5 16.5v2M17.5 16.5v2M7.6 14.5v.01M16.4 14.5v.01"/>',
  viagem: '<path d="m3.8 13.4 16.4-7.6-4.6 13-3.6-5.4zM12 13.4l8.2-7.6"/>',
  presente: '<path d="M5 11.5h14V20H5zM4 7.8h16v3.7H4zM12 7.8V20M12 7.8S10.8 4 8.6 4a1.9 1.9 0 0 0 0 3.8zM12 7.8S13.2 4 15.4 4a1.9 1.9 0 0 1 0 3.8z"/>',
  estudo: '<path d="M12 5 2.8 9.2 12 13.4l9.2-4.2zM6.5 11v4.8c1.6 1.4 3.4 2.1 5.5 2.1s3.9-.7 5.5-2.1V11"/>',
  aparelho: '<rect x="7" y="3.5" width="10" height="17" rx="2.3"/><path d="M11 17.7h2"/>',
  banco: '<path d="M4 9.7 12 5l8 4.7zM6 9.7v7.6M10 9.7v7.6M14 9.7v7.6M18 9.7v7.6M4 19.6h16"/>',
  plano: '<path d="M6.5 20.5V4.5h11L15 8.2l2.5 3.8h-11"/>',
  voz: '<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.7"/>',
  etiqueta: '<path d="M11.6 4.2H19a.8.8 0 0 1 .8.8v7.4a1.6 1.6 0 0 1-.5 1.1l-6.2 6.2a1.6 1.6 0 0 1-2.2 0l-6.6-6.6a1.6 1.6 0 0 1 0-2.2l6.2-6.2a1.6 1.6 0 0 1 1.1-.5zM15.7 8.3v.01"/>',
  broto: '<path d="M12 20.5V12M12 14.2c0-4 2.6-6.4 7.6-6.4 0 4.3-2.6 6.6-7.6 6.6M12 11.8C12 7.7 9.4 5 4.4 4.8c0 4.6 2.6 7 7.6 7"/>',
  baixar: '<path d="M12 4v11M7.2 10.5l4.8 4.8 4.8-4.8M5 19.7h14"/>',
  nuvem: '<path d="M7.6 18.3a4.1 4.1 0 0 1-.5-8.2 5.4 5.4 0 0 1 10.5 1.1 3.6 3.6 0 0 1-.8 7.1M12 20v-7.6M9.2 15l2.8-2.8 2.8 2.8"/>',
  dolar: '<circle cx="12" cy="12" r="8.3"/><path d="M14.7 9.4c-.4-1-1.4-1.6-2.7-1.6-1.6 0-2.7.8-2.7 2 0 2.9 5.6 1.4 5.6 4.3 0 1.3-1.2 2.1-2.9 2.1-1.5 0-2.6-.7-3-1.8M12 6.2v1.6M12 16.2v1.6"/>',
  sobe: '<path d="M4 17 9.2 11.5l3.4 3.2L20 7.2M15.3 7H20v4.7"/>',
  telinha: '<rect x="6" y="3" width="12" height="18" rx="2.6"/><rect x="8.6" y="6.2" width="6.8" height="5" rx="1.2"/><path d="M9 15v.01M12 15v.01M15 15v.01"/>',
  info: '<circle cx="12" cy="12" r="8.3"/><path d="M12 11.3v4.4M12 8.2v.01"/>',
  repete: '<path d="M5 10.5a7.2 7.2 0 0 1 13-2.7M18.5 4v4.2h-4.2M19 13.5a7.2 7.2 0 0 1-13 2.7M5.5 20v-4.2h4.2"/>',
  habito: '<path d="M19.6 9.4A8 8 0 1 0 20 12M20.2 4.6v4.9h-4.9"/><path d="m8.8 12.1 2.3 2.3 4.1-4.5"/>',
  contagem: '<circle cx="12" cy="13.3" r="7.4"/><path d="M12 9.3v4l2.7 1.9M9.6 3.2h4.8M18.3 6.2l1.4 1.4"/>',
  lupa: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.7 4.7"/>',
  livro: '<path d="M12 6.4C9.9 5 7.2 4.5 3.8 4.7v13.5c3.4-.2 6.1.3 8.2 1.7 2.1-1.4 4.8-1.9 8.2-1.7V4.7c-3.4-.2-6.1.3-8.2 1.7zM12 6.4v13.5"/>',
  degraus: '<path d="M4 19.5h4.2v-4.6h4.3v-4.6h4.3V5.7H20M4 13.2l4-4.2M8.2 9H5.4M8.2 9v2.8"/>',
  semana: '<rect x="4" y="5.4" width="16" height="14.4" rx="3"/><path d="M4 10.2h16M8.2 3.4v4M15.8 3.4v4M8 14.9h8"/>',
  pessoas: '<circle cx="9" cy="8.3" r="3.4"/><path d="M2.9 19.2c.4-3.5 2.8-5.4 6.1-5.4s5.7 1.9 6.1 5.4M15.6 5.2a3.3 3.3 0 0 1 0 6.2M17.4 14.2c2 .7 3.3 2.4 3.7 5"/>',
  porco: '<path d="M18.9 10.2a7 7 0 0 0-2.3-2.7l.5-2.7c-1.4 0-2.5.5-3.2 1.4a10 10 0 0 0-2.5-.3c-4.1 0-7.2 2.7-7.2 6.2 0 2 1 3.8 2.6 4.9v2.6h2.9v-1.4a10.6 10.6 0 0 0 3.9 0v1.4h2.9V17c.9-.6 1.6-1.4 2.1-2.3h1.7v-4.5zM9.6 9c1.3-.4 2.6-.4 3.9 0M15.7 11.4v.01"/>',
  grade: '<rect x="4.3" y="4.3" width="6.4" height="6.4" rx="1.7"/><rect x="13.3" y="4.3" width="6.4" height="6.4" rx="1.7"/><rect x="4.3" y="13.3" width="6.4" height="6.4" rx="1.7"/><rect x="13.3" y="13.3" width="6.4" height="6.4" rx="1.7"/>',
  balanca: '<path d="M12 4.2v15.3M8.2 19.5h7.6M5 7.2h14M5 7.2 2.6 13h4.8zM19 7.2 16.6 13h4.8zM2.6 13a2.4 2.4 0 0 0 4.8 0M16.6 13a2.4 2.4 0 0 0 4.8 0"/>',
  som: '<path d="M4.3 9.6v4.8h3.3l4.4 3.7V5.9L7.6 9.6zM15.4 9.2a4.1 4.1 0 0 1 0 5.6M18 6.6a7.8 7.8 0 0 1 0 10.8"/>',
  parar: '<rect x="7" y="7" width="10" height="10" rx="2.2"/>',
  enviar: '<path d="M20.2 3.8 3.9 11l6.5 2.6L13 20zM10.4 13.6l9.8-9.8"/>',
  agentes: '<circle cx="12" cy="12" r="3.300"/><path stroke-width="3.200" d="M12 4.100v.01M18.840 8.050v.01M18.840 15.950v.01M12 19.900v.01M5.160 15.950v.01M5.160 8.050v.01"/>',
  conversa: '<path d="M6 4.8h12a1.8 1.8 0 0 1 1.8 1.8v8a1.8 1.8 0 0 1-1.8 1.8h-6.3l-4.2 3.4v-3.4H6a1.8 1.8 0 0 1-1.8-1.8v-8A1.8 1.8 0 0 1 6 4.8zM8.3 10.6v.01M12 10.6v.01M15.7 10.6v.01"/>',
  calendario: '<rect x="4" y="5.4" width="16" height="14.4" rx="3"/><path d="M4 10.2h16M8.2 3.4v4M15.8 3.4v4M8.2 13.6v.01M12 13.6v.01M15.8 13.6v.01M8.2 16.7v.01M12 16.7v.01"/>',
  bandeira: '<path d="M6.5 20.5V4.5M6.5 5.3c3.6-1.9 6.4 1.6 10.8-.3v8c-4.4 1.9-7.2-1.6-10.8.3"/>',
  resumo: '<path d="M4.5 19.7h15M7 16.5v-4M12 16.5V5.3M17 16.5V9"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${TRACOS[n]}</svg>`;
// cores inspiradas nas notas de real: 20, 2, 10, 50, 5, 200...
const COR = new Proxy({ Comida: ["comida", "#c98a00"], Transporte: ["onibus", "#3b7dd8"], Contas: ["recibo", "#cf4456"], Casa: ["casa", "#b8692b"], "Saúde": ["saude", "#8460d6"], Compras: ["sacola", "#c24e9a"], Lazer: ["musica", "#12908f"], Outros: ["pontos", "#76849c"] }, { get: (l, c) => { if (c in l) return l[c]; const x = D.cats.find(y => y.nome === c); return x ? [x.ic in TRACOS ? x.ic : "etiqueta", CORES_CAT[x.cor]] : l.Outros; } });
const CORES_CAT = ["#5f8f1f", "#e0662a", "#4b5bd1", "#0f7f5a"], ICS_CAT = [["etiqueta", "Etiqueta"], ["pata", "Bicho"], ["tesoura", "Beleza"], ["coracao", "Coração"], ["jogo", "Jogo"], ["estudo", "Estudo"], ["carro", "Carro"], ["presente", "Presente"], ["viagem", "Viagem"], ["aparelho", "Celular"], ["pessoas", "Família"], ["broto", "Planta"]]; // para as categorias que a pessoa criar
// metas: ícone, cor e cor escura (fundo do destaque, com letra branca)
const ICONES = { alvo: ["alvo", "#3b7dd8", "#1f56a0", "Alvo"], livre: ["livre", "#12908f", "#0b6463", "Dívida"], anel: ["anel", "#cf4456", "#a02a4a", "Aliança"], aliancas: ["aliancas", "#8460d6", "#5f3fb0", "Casamento"], casa: ["casa", "#b8692b", "#8f4c17", "Casa"], escudo: ["escudo", "#3b7dd8", "#1f56a0", "Reserva"],
  carro: ["carro", "#76849c", "#46536b", "Carro"], viagem: ["viagem", "#12908f", "#0b6463", "Viagem"], aparelho: ["aparelho", "#5c6fd6", "#3b4aa6", "Celular"], estudo: ["estudo", "#c98a00", "#865c00", "Estudo"], presente: ["presente", "#c24e9a", "#962c73", "Presente"], saude: ["saude", "#cf4456", "#a02a4a", "Saúde"] };
const PELO_NOME = [[/d[ií]vida|quitar|empr[eé]stimo|cart[aã]o|fatura/i, "livre"], [/pedido|alian[cç]a|noiv/i, "anel"], [/casament|casar|lua de mel/i, "aliancas"], [/\bcasa\b|apart|\bap[eê]?\b|im[oó]vel|terreno|m[oó]veis|reforma/i, "casa"], [/reserva|emerg[eê]ncia|guardar/i, "escudo"],
  [/carro|moto|cnh|habilita/i, "carro"], [/viage|viaja|praia|f[eé]rias/i, "viagem"], [/celular|iphone|notebook|computador|\bpc\b|tv|videogame/i, "aparelho"], [/curso|faculdade|estud|escola/i, "estudo"], [/presente|anivers|natal/i, "presente"], [/sa[uú]de|dent|[oó]culos|cirurgia/i, "saude"]];
const iconePeloNome = nome => (PELO_NOME.find(x => x[0].test(nome)) || [0, "alvo"])[1];
const chaveIcone = m => (D.ui.oculto && m.segredo ? "alvo" : ICONES[m.icone] ? m.icone : iconePeloNome(m.nome));
const iconeMeta = m => ICONES[chaveIcone(m)];
/** Partes mais comuns de cada tipo de meta, para tocar e pôr o valor. */
const IDEIAS = { anel: ["Aliança", "Jantar", "Flores", "Fotos"], aliancas: ["Cartório", "Salão", "Buffet", "Roupas", "Fotos", "Decoração", "Convites", "Lua de mel"], casa: ["Entrada", "Documentos e ITBI", "Avaliação do banco", "Mudança", "Móveis", "Eletrodomésticos"], viagem: ["Passagem", "Hotel", "Passeios", "Comida"], carro: ["Entrada", "Documentos", "Seguro"] };
const fundoDe = c => `rgba(${parseInt(c.slice(1, 3), 16)},${parseInt(c.slice(3, 5), 16)},${parseInt(c.slice(5), 16)},.15)`;
const icCat = c => `<span class="ic" style="--c:${COR[c][1]};--cf:${fundoDe(COR[c][1])}">${ico(COR[c][0])}</span>`;

/* ---------- dados ---------- */
let perdeu = false, zerado = false;
function abrirDados() {
  let t = null;
  try { t = nat ? nat.ler() : localStorage.getItem("dinheiro"); } catch (e) { /* sem dados ainda */ }
  if (!t) { zerado = true; return C.inicial(); }
  try { const d = C.migrar(JSON.parse(t)); if (d) return d; } catch (e) { /* cai no aviso abaixo */ }
  perdeu = true;
  try { if (nat) nat.guardarAntigo(t); else localStorage.setItem("dinheiro_antigo", t); } catch (e) { /* nada a fazer */ }
  return C.inicial();
}
let D = abrirDados();
C.usaCats(D.cats);
let nSalvou = 0, agN = 0; // agN: quantas coisas os agentes acharam, na bolinha da barra de baixo
function salvar() {
  nSalvou++;
  guardaAqui();
  contaDepois();
}
function guardaAqui() {
  C.usaCats(D.cats);
  const t = JSON.stringify(D);
  try { if (nat) nat.salvar(t); else localStorage.setItem("dinheiro", t); } catch (e) { /* segue na memória */ }
  agendar();
}
let agendado = "", noWidget = "";
let agPronto = [], agEspera = 0;
/** Marca os avisos. O relatório dos agentes é refeito um pouco depois, para o toque não esperar por ele. */
function agendar(jaRefez) {
  if (!nat) return;
  if (!jaRefez) { clearTimeout(agEspera); agEspera = setTimeout(() => { try { const l = C.avisosDosAgentes(D, hoje()), mudou = JSON.stringify(l) !== JSON.stringify(agPronto); agPronto = l; if (mudou) agendar(true); } catch (e) { /* sem o relatório */ } }, 500); }
  try {
    const t = JSON.stringify(C.avisos(D, hoje(), horaAgora(), agPronto));
    if (t !== agendado) nat.agendar(t);
    agendado = t;
  } catch (e) { /* sem avisos */ }
  if (!nat.widget) return;
  const esconde = D.ui.oculto || nat.temTrava(), v = x => (esconde ? "R$ ••••" : Rv(x)), l = pendentes().filter(r => r.data >= hoje()), prox = l.filter(r => r.data === l[0].data);
  const nome = m => (m.segredo ? "Meta surpresa" : m.nome), hab = D.metas.filter(m => m.hab && !m.feita && !cheia(m)).map(m => [m, C.proximoHabito(D, m, m.hab, hoje())]).filter(x => x[1]).sort((a, b) => (a[1].data < b[1].data ? -1 : 1))[0], data = D.datas.filter(x => x.data >= hoje()).sort((a, b) => (a.data < b.data ? -1 : 1))[0];
  const w = JSON.stringify({ livre: v(C.totais(D).livre), quando: prox.length ? diaMes(prox[0].data) : "", prox: prox.length ? v(soma(prox, r => r.prev)) : "", cor: D.ui.cor,
    metas: metasVivas().slice(0, 3).map(m => ({ n: nome(m), p: m.alvo ? Math.floor(parteDe(m) * 100) : -1, t: m.alvo ? Math.floor(parteDe(m) * 100) + "%" : v(m.guardado) })),
    habito: hab ? { t: `Guardar ${esconde ? "" : v(hab[1].v) + " "}em ${diaMes(hab[1].data)}`, d: hab[1].data } : null, data: data ? { n: data.nome, d: data.data } : null });
  if (w !== noWidget) nat.widget(w);
  noWidget = w;
}
/** Muda os dados, salva, redesenha e oferece "Desfazer". */
function muda(fn, texto, extras = []) {
  const antes = JSON.stringify(D), abertas = metasAbertas().map(m => m.id);
  fn();
  if (D.metas.some(m => abertas.includes(m.id) && !m.feita && cheia(m))) festa();
  salvar();
  desenha();
  if (texto) avisa(texto, [...extras, ["Desfazer", () => { D = JSON.parse(antes); salvar(); desenha(); }]]);
}
const toque = () => { try { if (nat) nat.toque(); } catch (e) { /* sem vibração */ } };
const podeAvisar = () => !nat || nat.podeAvisar();

const ordem = () => [...D.receb].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
const pendentes = () => ordem().filter(r => r.real == null);
/** Quanto do FGTS conta nesta meta. Só vale nas metas em que a pessoa ligou. */
const doFgts = m => (m.fgts ? Math.min(m.alvo, C.fgtsEm(D, hoje())) : 0);
/** O FGTS é um só: ao contar em uma meta, sai das outras. */
const soUmaFgts = m => D.metas.forEach(x => { if (x === m) x.fgts = true; else delete x.fgts; });
const faltaMeta = m => (m.alvo ? Math.max(0, cent(m.alvo - doFgts(m) - m.guardado)) : 0);
/** Meta sem valor certo, como guardar para o futuro, nunca fica cheia: sempre dá para pôr mais. */
const cheia = m => !!m.alvo && !faltaMeta(m);
const metasVivas = () => D.metas.filter(m => !m.feita && !cheia(m));
/** O que saiu da conta para render: CDB, Tesouro, poupança... */
const investido = () => soma(D.metas, m => (m.onde ? C.resta(m) : 0));
const metasAbertas = () => D.metas.filter(m => !m.feita && faltaMeta(m) > 0);
const gastosDe = m => D.gastos.filter(g => g.data.startsWith(m));
const nomeMeta = m => (D.ui.oculto && m.segredo ? "Meta surpresa" : m.nome);
/** Data de quando a meta fica pronta: com dia se for logo, só o mês se demorar. */
const quandoFica = d => (diasEntre(hoje(), d) < 300 ? diaMes(d) : nomeMes(d.slice(0, 7)));
const prontaEm = d => (d <= hoje() ? "dá para completar hoje" : "pronta em " + quandoFica(d));
const tabela = () => C.tabelaDe(D);
const dadosMes = m => D.sal.meses[m] || C.mesNovo();
const garante = m => (D.sal.meses[m] = D.sal.meses[m] || C.mesNovo());
const conta = f => C.folha(D, f); // f é o mês da folha
/** A folha que paga as horas extras feitas no mês m. */
const folhaDe = m => (D.sal.depois ? somaMes(m, 1) : m);

/* ---------- salário nos recebimentos ---------- */
const partes = (m, c) => [["a", "Adiantamento", c.dataA, c.adiant], ["r", "Salário (restante)", c.dataR, c.resto]];
/** Compara o que está nos recebimentos com a conta de agora: "novo", "igual", "mudou" ou "caiu". */
function situacaoDe(l) {
  const s = l.map(([ref, data, prev]) => { const x = D.receb.find(r => r.ref === ref); return !x ? "novo" : x.real != null ? "caiu" : x.data === data && x.prev === prev ? "igual" : "mudou"; });
  return s.every(x => x === "caiu") ? "caiu" : s.includes("mudou") ? "mudou" : s.includes("novo") ? "novo" : "igual";
}
function lancaRef(ref, nome, data, prev) {
  const x = D.receb.find(r => r.ref === ref);
  if (!x) D.receb.push({ id: nid(), ref, nome, data, prev, real: null });
  else if (x.real == null) Object.assign(x, { data, prev });
}
const situacao = m => situacaoDe(partes(m, conta(m)).map(([k, , data, prev]) => [m + "-" + k, data, prev]));
function lancarMes(m) {
  partes(m, conta(m)).forEach(([k, nome, data, prev]) => lancaRef(m + "-" + k, nome, data, prev));
  if (D.sal.autoAte < m) D.sal.autoAte = m;
}
/** Quando vira o mês, lança o salário sozinho (o mês atual e, se faltou, o anterior). Em novembro, lança também o 13º. */
function autoLancar() {
  const agora = mesHoje(), ano = +agora.slice(0, 4);
  if (!D.sal.auto || !D.sal.bruto) return;
  const meses = D.sal.autoAte >= agora ? [] : [somaMes(agora, -1), agora].filter(m => m > D.sal.autoAte && situacao(m) === "novo" && conta(m).resto >= 0);
  const lanca13 = agora.slice(5) >= "11" && D.sal.auto13 < ano && situacao13(ano) === "novo" && C.decimo(D, ano).data1 >= hoje();
  if (D.sal.autoAte >= agora && !lanca13) return;
  const feito = () => { if (D.sal.autoAte < agora) D.sal.autoAte = agora; };
  if (!meses.length && !lanca13) { feito(); salvar(); return; }
  muda(() => { meses.forEach(lancarMes); if (lanca13) { lancar13(ano); D.sal.auto13 = ano; } feito(); feitoPor("salario", "Lancei " + [meses.length ? "o salário de " + meses.map(mesDe).join(" e ") : "", lanca13 ? "o 13º" : ""].filter(Boolean).join(" e ")); }, "Lancei " + [meses.length ? "o salário de " + meses.map(mesDe).join(" e ") : "", lanca13 ? "o 13º" : ""].filter(Boolean).join(" e "));
}
/** Contas em débito automático: no vencimento, o app anota o pagamento. */
function autoPagar() {
  const l = C.debitos(D, hoje());
  if (!l.length) return;
  l.forEach(g => { D.gastos.push(g); feitoPor("contas", `${g.nome}: pagamento anotado no débito automático`, g.data); });
  salvar();
  avisa(l.length === 1 ? `${l[0].nome} anotada no débito automático` : `${l.length} contas anotadas no débito automático`, [["Ver", () => A.ir("contas")], [l.length === 1 ? "Não paguei" : "Desfazer", () => { l.forEach(g => tiraGasto(g.id)); salvar(); desenha(); }]]);
}
/** Tira um gasto. Se ele veio do débito automático, o app não anota de novo neste mês. */
function tiraGasto(id) {
  const g = acha(D.gastos, id), c = g && /^au-/.test(g.id) && acha(D.contas, g.conta);
  if (c) c.pulou = g.cm;
  if (g) D.gastos.splice(D.gastos.indexOf(g), 1);
}
/** O que os agentes fizeram, para a pessoa ver depois. Fica só neste aparelho. */
function feitoPor(ag, t, d = hoje()) { D.ui.feitos = [{ d, ag, t }, ...D.ui.feitos].slice(0, 30); }
/* ---------- 13º nos recebimentos ---------- */
const partes13 = ano => { const x = C.decimo(D, ano); return [[1, "13º (1ª parte)", x.data1, x.parte1], [2, "13º (2ª parte)", x.data2, x.parte2]].filter(p => p[3] > 0); };
const situacao13 = ano => situacaoDe(partes13(ano).map(([k, , data, prev]) => ["13-" + ano + "-" + k, data, prev]));
function lancar13(ano) { partes13(ano).forEach(([k, nome, data, prev]) => lancaRef("13-" + ano + "-" + k, nome, data, prev)); }
/** Ano do próximo 13º. Depois da segunda parte, já mostra o do ano que vem. */
const ano13 = () => { const a = +hoje().slice(0, 4); return hoje() > C.decimo(D, a).data2 ? a + 1 : a; };

/* ---------- pedaços de tela ---------- */
let tela = "inicio", aba = "gastos", mesG = mesHoje(), pincel = 100, verDias = false, novoId = null, pilha = [], mesR = null; // pilha: por onde a pessoa veio
let mesVisto = mesHoje(), diaVisto = hoje();
let mes = (() => { const a = mesHoje(), p = somaMes(a, 1); return !D.sal.meses[a] && D.sal.meses[p] ? p : a; })();

const barra = (p, k, cor, estado) => `<div class="barra ${estado || ""}"><i data-k="${k}" style="width:${Math.max(0, Math.min(1, p || 0)) * 100}%${cor ? ";background:" + cor : ""}"></i></div>`;
const menu = (icone, t, sub, acao, id = "") => `<button type="button" class="item menu" data-a="${acao}" data-id="${id}"><span class="ic">${ico(icone)}</span><span class="meio"><b>${t}</b>${sub ? `<small>${sub}</small>` : ""}</span>${ico("dir")}</button>`;
const abas = (lista, atual, attr, extra = "") => `<div class="abas ${extra}">${lista.map(([v, t, st]) => `<button type="button" aria-pressed="${v === atual}" ${attr}="${v}" ${st ? `style="${st}"` : ""}>${t}</button>`).join("")}</div>`;

function linhaReceb(r) {
  const ok = r.real != null, tarde = !ok && r.data < hoje(), dif = ok ? cent(r.real - r.prev) : 0;
  return `<div class="item ${novoId === r.id ? "novo" : ""}"><button class="marca" role="checkbox" aria-checked="${ok}" aria-label="Caiu: ${esc(r.nome)}" data-a="marcar" data-id="${esc(r.id)}"><i>${ico("check")}</i></button>
  <button class="meio" data-a="editReceb" data-id="${esc(r.id)}"><b>${esc(r.nome)}</b>${tarde ? '<small class="menos-v">atrasado</small>' : ""}</button>
  <div class="dir"><b>${R(ok ? r.real : r.prev)}</b>${dif && !D.ui.oculto ? `<small class="${dif > 0 ? "mais-v" : "menos-v"}">${dif > 0 ? "+" : "−"}${fmt(Math.abs(dif))}</small>` : ""}</div></div>`;
}
/** Nomes do que cai no mesmo dia: "Salário e Bônus". */
const juntaNomes = l => l.map(r => r.nome.replace(/ \((restante|1ª parcela|2ª parcela)\)$/, "")).join(", ").replace(/, ([^,]*)$/, " e $1");
const linhaGasto = g => `<button class="item menu" data-a="editGasto" data-id="${esc(g.id)}">${icCat(g.cat)}<span class="meio"><b>${esc(g.nome)}</b><small>${[g.nome === g.cat ? "" : g.cat, g.conta ? "conta fixa" : "", g.mov ? "do banco" : "", g.imp ? "por impulso" : ""].filter(Boolean).join(", ")}</small></span><span class="dir"><b>${R(g.valor)}</b></span></button>`;
function linhaConta(c) {
  const n = diasEntre(hoje(), c.data), prazo = n < 0 ? `<span class="menos-v">venceu ${quando(c.data)}</span>` : n < 2 ? "vence " + quando(c.data) : "vence " + curto(c.data);
  return `<div class="item"><button class="marca" role="checkbox" aria-checked="${!!c.gasto}" aria-label="Paguei: ${esc(c.nome)}" data-a="pagar" data-id="${esc(c.id)}@${c.mes}"><i>${ico("check")}</i></button>
  <button class="meio" data-a="editConta" data-id="${esc(c.id)}"><b>${esc(c.nome)}</b><small>${c.vezes ? `${c.parcela} de ${c.vezes}, ` : ""}${c.gasto ? "paga" : prazo}</small></button><div class="dir"><b>${R(c.gasto ? c.gasto.valor : c.valor)}</b></div></div>`;
}
/** O ícone da meta em um quadradinho com a cor dela. Vira um sinal verde quando completa. */
function icMeta(m) {
  const [n, cor] = iconeMeta(m), ok = cheia(m);
  return `<span class="ic" style="--c:${ok ? "var(--verde)" : cor};--cf:${ok ? "var(--verde-f)" : fundoDe(cor)}">${ico(ok ? "check" : n)}</span>`;
}
const parteDe = m => (m.alvo ? Math.min(1, (m.guardado + doFgts(m)) / m.alvo) : 1);
const pct = m => Math.floor(parteDe(m) * 100) + "%";
/** Quadradinho com o dia e o mês. */
const folhaDia = d => `<span class="dia ${d < hoje() ? "tarde" : ""}" aria-hidden="true"><b>${+d.slice(8)}</b>${MESES[+d.slice(5, 7) - 1].slice(0, 3)}</span>`;
const faixaDia = (d, total) => `<div class="faixa"><span>${d === hoje() ? "Hoje" : d === C.somaDias(hoje(), -1) ? "Ontem" : curto(d).replace(/^(...), (.*)$/, "$2, " + DIAS[dataDe(d).getDay()])}</span>${total == null ? "" : `<b>${R(total)}</b>`}</div>`;

/* ---------- gráfico de linha, para passar o dedo ---------- */
const GRAF = {}; // os gráficos da tela, pelo nome
const entreDias = d => `${+d.slice(8)} ${MESES[+d.slice(5, 7) - 1].slice(0, 3)}`;
/**
 * pts: um ponto por passo, com o valor em v. "marcas" são os pontos que importam e "eixo", as datas escritas embaixo.
 * texto(i) descreve um ponto, mostra(i) escreve ele na tela e volta() desfaz.
 */
function grafico(nome, rotulo, pts, o) {
  const v = pts.map(p => p.v), max = Math.max(...v), min = o.zero ? Math.min(0, ...v) : Math.min(...v), n = pts.length - 1, faixa = max - min || 1, pe = o.zero ? 100 : 80, alto = o.zero ? 88 : 64;
  const X = i => +(i / n * 100).toFixed(2), Y = i => +(pe - (v[i] - min) / faixa * alto).toFixed(2), d = v.map((_, i) => (i ? "L" : "M") + X(i) + " " + Y(i)).join(""), agora = o.agora || 0;
  GRAF[nome] = { ...o, n, X, Y, i: null };
  const eixo = (o.eixo || []).map(([i, t]) => `<span style="left:${X(i)}%" class="${i === 0 ? "ei" : i === n ? "ef" : ""}">${t}</span>`).join("");
  return `<div class="graf" data-g="${nome}" role="slider" tabindex="0" aria-label="${rotulo}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${agora}" aria-valuetext="${esc(o.texto(agora))}">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="${d}L100 100L0 100Z"/><path class="traco" d="${d}"/></svg>
    ${(o.marcas || []).map(i => `<i class="pt" style="left:${X(i)}%;top:${Y(i)}%"></i>`).join("")}${o.bandeira ? `<i class="chega" style="left:${X(o.bandeira)}%"></i><i class="pt alvo" style="left:${X(o.bandeira)}%;top:${Y(o.bandeira)}%"></i>` : ""}${(o.letras || []).map(([i, t, pos]) => `<span class="letra ${pos}" style="left:${X(i)}%;top:${Y(i)}%">${t}</span>`).join("")}<i class="mira"></i><i class="bola"></i></div>${eixo ? `<div class="eixo" aria-hidden="true">${eixo}</div>` : ""}`;
}
function escolhe(el, i) {
  const g = GRAF[el.dataset.g];
  i = Math.max(0, Math.min(g.n, i));
  if (g.i === i) return;
  if (g.marcas && g.marcas.includes(i)) toque();
  g.i = i;
  el.classList.add("on");
  $(".mira", el).style.left = g.X(i) + "%";
  Object.assign($(".bola", el).style, { left: g.X(i) + "%", top: g.Y(i) + "%" });
  el.setAttribute("aria-valuenow", i);
  el.setAttribute("aria-valuetext", g.texto(i));
  g.mostra(i);
}
function larga(el) {
  const g = GRAF[el.dataset.g];
  if (!g || g.i == null) return;
  g.i = null;
  el.classList.remove("on");
  g.volta();
}
let dedo = null, soltou = 0;
const pontoDo = (el, e) => { const r = el.getBoundingClientRect(); return Math.round((e.clientX - r.left) / r.width * GRAF[el.dataset.g].n); };
document.addEventListener("pointerdown", e => {
  const el = e.target.closest && e.target.closest(".graf");
  if (!el) return;
  clearTimeout(soltou);
  dedo = el;
  escolhe(el, pontoDo(el, e));
});
document.addEventListener("pointermove", e => { if (dedo && dedo.isConnected) escolhe(dedo, pontoDo(dedo, e)); });
const tiraDedo = () => { const el = dedo; dedo = null; if (el) soltou = setTimeout(() => { if (el.isConnected) larga(el); }, 2600); };
document.addEventListener("pointerup", tiraDedo);
document.addEventListener("pointercancel", tiraDedo);

/* ---------- quanto você vai ter ---------- */
/* ---------- o que fazer agora ---------- */
/** Do mais urgente para o menos. O primeiro aparece grande; os outros, em linhas. */
function passosDeAgora() {
  const l = [], h = hoje(), t = C.totais(D), b = temBanco(), p = (ic, nome, sub, botao, a, id = "", nao = null) => l.push({ ic, nome, sub, botao, a, id, nao }), nova = versaoNova();
  if (nova) p("baixar", `Versão ${nova.nome} disponível`, "Instala por cima, sem perder nada", "Atualizar", "atualizar");
  if (b && D.banco.erro) p("banco", `O ${D.banco.nome} parou de atualizar`, "Veja o que aconteceu", "Ver", "banco");
  if (b && D.banco.fila.length) p("banco", `${plural(D.banco.fila.length, "movimento", "movimentos")} do banco`, "Confira e o app anota", "Conferir", "movs");
  const cai = pendentes().filter(r => r.data <= h);
  if (cai.length) p("nota", cai.length > 3 ? `Já caíram ${cai.length} pagamentos?` : `Caiu ${juntaNomes(cai)}?`, `${R(soma(cai, r => r.prev))}, ${cai[0].data === h ? "é hoje" : "era para cair " + quando(cai[0].data)}`, "Já caiu", "caiuTudo");
  if (b && !D.banco.fila.length && t.livre < 0 && saldoBanco() > 0) p("check", "O livre está negativo, mas tem dinheiro no banco", "O app anota a diferença", "Acertar", "acertar");
  else if (b && !D.banco.fila.length && !D.banco.erro && D.banco.ult && !cai.length && faltaAcertar(t.livre)) p("check", "O app e o banco não batem", "Falta anotar o que já estava na conta", "Acertar", "acertar");
  const ex = C.faltaMarcar(D, h, horaAgora()), fx = ex && C.feriados(+ex.slice(0, 4))[ex];
  if (ex) p("ponto", `Trabalhou ${ex === h ? "hoje" : "ontem"}, ${fx ? "no feriado" : "domingo"}?`, `São ${fmtHoras(D.sal.jornada[dataDe(ex).getDay()])} horas a 100%`, "Marcar", "trabalhei", ex, ["Não", "naoTrabalhei"]);
  D.deve.filter(x => x.volta && x.volta <= h && C.devem(x) > 0).slice(0, 2).forEach(x => p("pessoas", `${x.nome} já pagou?`, `${R(C.devem(x))}, combinou ${x.volta === h ? "hoje" : "em " + diaMes(x.volta)}`, "Já pagou", "pagou", x.id, ["Lembrar", "lembrar"]));
  if (D.sal.bruto && C.divisorEm(D.sal, h) < D.sal.divisor && !D.ui.leiVista && h < "2027-03-01") p("ponto", "A sua hora extra vale mais", `A 100%, foi de ${R(cent(D.sal.bruto / D.sal.divisor * 2))} para ${R(cent(C.horaEm(D.sal, h) * 2))}`, "Entender", "verLei", "", ["Fechar", "leiOk"]);
  const vence = [mesHoje(), somaMes(mesHoje(), 1)].flatMap(x => C.contasDe(D, x)).filter(c => !c.gasto && diasEntre(h, c.data) <= 5).slice(0, 4), perto = c => diasEntre(h, c.data) <= 1;
  const paga = c => p("recibo", c.nome, `${R(c.valor)}, ${c.data < h ? "venceu" : "vence"} ${quando(c.data)}`, "Paguei", "pagar", `${c.id}@${c.mes}`);
  vence.filter(perto).forEach(paga);
  C.habitosDevidos(D, h).slice(0, 3).forEach(x => p("habito", `Guarde ${R(x.v)}`, `${nomeMeta(acha(D.metas, x.id))}: é o seu hábito`, "Guardei", "guardei", `${x.id}@${x.ref}`));
  const tc = C.troco(D), mt = D.troco && acha(D.metas, D.troco.meta);
  if (mt && !mt.feita && !cheia(mt) && t.livre >= tc.v && (tc.v >= 10 || (tc.v >= 1 && dataDe(h).getDay() === 0))) p("porco", `${R(tc.v)} de troco`, `De ${plural(tc.n, "gasto", "gastos")}, para ${nomeMeta(mt)}`, "Guardei", "guardeiTroco");
  const hr = holeriteNovo();
  if (hr) p("recibo", `Confira o holerite de ${mesDe(hr)}`, "O app compara com as horas que você marcou", "Conferir", "conferir", hr, ["Agora não", "semHolerite"]);
  const sep = soma(C.sugestao(D, t.livre, C.deixar(D, mesHoje())), x => x.v), abertas = metasAbertas();
  if (sep >= 1) p("cofre", `Separe ${R(sep)}`, "para as suas metas", "Separar", "separar");
  const nv = copiaNaNuvem();
  if (nv.parou) p("nuvem", "A cópia dos seus dados parou", nv.quando ? `A última foi ${quandoFoi(nv.quando)}` : "Escolha o lugar de novo", "Arrumar", "nuvem");
  else if (nv.pede) p("nuvem", "Guarde uma cópia no Google Drive", "Se o celular quebrar, os dados ficam na sua conta", "Ligar", "nuvem", "", ["Agora não", "semNuvem"]);
  else if (!nv.ligada && copiaDoCelular().pede) p("copia", "Proteja os seus dados", "Uma cópia por dia, guardada no celular", "Ligar", "copiaAuto");
  if (temConta() && !cta.dentro && cta.email && marcaC) p("pessoas", "Entre de novo na sua conta", "O que você anota aqui não está indo para o outro aparelho", "Entrar", "conta");
  else if (temConta() && !cta.dentro && !D.ui.semConta && D.receb.length + D.gastos.length + D.metas.length >= 3) p("pessoas", "Use também no PC", "Os mesmos dados no celular e no PC, com e-mail e senha", "Entrar", "conta", "", ["Agora não", "semConta"]);
  if (S.escolha) p("pessoas", "Quais dados valem?", "Os da conta ou os deste aparelho", "Escolher", "qualVale");
  if (IPHONE && !PC && pedeCopia()) p("copia", "Guarde uma cópia dos dados", D.ui.copiaEm ? `A última foi em ${diaMes(D.ui.copiaEm)}` : "No iCloud ou no seu WhatsApp", "Salvar", "exportar", "", ["Agora não", "copiaDepois"]);
  if (IPHONE && !PC && !D.ui.calEm && pendentes().length) p("sino", "Avisos no Calendário", "Os dias de receber, de pagar e de guardar", "Colocar", "noCalendario", "", ["Agora não", "semCalendario"]);
  const sem = semanaDoResumo(), xs = C.semana(D, sem);
  if (dataDe(h).getDay() <= 1 && D.ui.semV < sem && (xs.gastou > 0 || xs.guardou > 0)) p("semana", "Como foi a sua semana?", [xs.gastou > 0 ? "Gastou " + R(xs.gastou) : "", xs.guardou > 0 ? "Guardou " + R(xs.guardou) : ""].filter(Boolean).join(". "), "Ver", "semana");
  vence.filter(c => !perto(c)).forEach(paga);
  const mesAnt = somaMes(mesHoje(), -1), rm = C.resumo(D, mesAnt);
  if (+h.slice(8) <= 7 && D.ui.mesV < mesAnt && (rm.entrou || rm.gastou)) p("resumo", `Como foi ${mesDe(mesAnt)}?`, "Veja o que entrou, saiu e sobrou", "Ver", "verResumo", mesAnt);
  const costume = D.metas.find(m => C.virouCostume(D, m, h));
  if (costume) p("habito", `Guardar todo mês em ${nomeMeta(costume)}?`, "Você já guardou mais de uma vez", "Ver", "convite", costume.id);
  C.parecemConta(D, h).slice(0, 1).forEach(x => p("repete", `${x.nome} se repete todo mês`, "Pode virar conta fixa, com aviso", "Ver", "repetida", x.k));
  D.metas.filter(m => !m.feita && m.alvo && !faltaMeta(m)).slice(0, 2).forEach(m => p("check", `${nomeMeta(m)} está completa`, "Já usou o dinheiro? Conclua a meta", "Concluir", "concluir", m.id));
  const folga = cent(t.livre - C.deixar(D, mesHoje()));
  if (!abertas.length && folga >= 50 && !D.metas.some(m => m.hab && !m.feita)) p("broto", `Sobraram ${R(folga)}`, "Veja onde deixar rendendo", "Ver", "ir", "sobra");
  if (nat && (D.avisos.receber || D.avisos.guardar) && !podeAvisar()) p("sino", "Avisos desligados", "Ligue para lembrar dos dias de receber", "Ligar", "ligarAvisos");
  return l;
}
/** Só na primeira vez: depois de um acerto, diferença pequena costuma ser compra que o banco ainda não mostrou. */
function faltaAcertar(livre) {
  const nomes = [JA_ESTAVA, ACERTO], dif = cent(saldoBanco() - livre), separado = soma(D.metas, C.naConta);
  return ![...D.receb, ...D.gastos].some(x => nomes.includes(x.nome)) && Math.abs(dif) >= 5 && Math.abs(cent(dif - separado)) >= 5;
}
/** Caiu o pagamento há pouco e o holerite ainda não foi conferido? Devolve a folha. */
function holeriteNovo() {
  const r = D.receb.find(x => x.real != null && /^\d{4}-\d{2}-r$/.test(x.ref || "") && x.data <= hoje() && diasEntre(x.data, hoje()) <= 10), f = r && r.ref.slice(0, 7), c = f && conta(f);
  return c && (c.e100 || c.e70) && !dadosMes(C.horasDe(D, f)).hol && !D.ui.nao.includes("hol" + f) ? f : null;
}
/** Durante a folga: quanto dá para gastar hoje, do dinheiro separado para ela. */
function cartaoFolga() {
  const f = C.folgaDe(D, hoje());
  if (!f) return "";
  const hoje1 = Math.max(0, cent(f.porDia - f.hoje)), passou = f.resta < 0;
  return `<section class="cartao dafolga"><div class="topo"><div><h2>${esc(f.x.nome)}</h2><small>${f.de > 1 ? `Dia ${f.n} de ${f.de}` : "É hoje"}</small></div><button class="link" data-a="editData" data-id="${esc(f.x.id)}">Mudar</button></div><p class="cota"><b>${R(passou ? -f.resta : hoje1)}</b><span>${passou ? "acima do que separou" : "ainda dá para hoje"}</span></p>
    ${barra(f.foi / f.x.v, "folga", "", passou ? "passou" : f.foi >= f.x.v * 0.85 ? "quase" : "")}<p class="nota" style="margin-top:9px">Foram ${R(f.foi)} de ${R(f.x.v)}.${passou || f.n === f.de ? "" : ` Dá ${R(f.porDia)} por dia, até ${diaMes(C.fimDaData(f.x))}.`}</p></section>`;
}
/** Quanto ainda dá para gastar hoje, sem passar do limite do mês nem do que está livre. */
function cartaoHoje() {
  if (!D.limite) return `<button type="button" class="doDia" data-a="limite"><span class="hojeT">Quanto dá para gastar hoje?</span><small>Escolha um limite para o mês, e o app faz essa conta todo dia.</small></button>`;
  const p = C.porHoje(D, hoje()), passou = p.resta < 0, demais = !passou && p.v < 0.01 && p.foi > 0, dias = p.n > 1 ? `para ${plural(p.n, "dia", "dias")}` : "para hoje, o último dia do mês";
  const [t, v, sub] = passou ? [`Passou do limite de ${mesDe(mesHoje())}`, -p.resta, p.foi ? `Hoje foram ${R(p.foi)}.` : `Foram ${R(p.mes)} de ${R(D.limite)}.`] : demais ? ["Hoje foram", p.foi, `${cent(p.foi - p.porDia) >= 0.01 ? `São ${R(cent(p.foi - p.porDia))} a mais que a parte de hoje. ` : ""}Restam ${R(p.resta)} ${p.n > 1 ? `para ${plural(p.n - 1, "dia", "dias")}` : "do limite"}.`]
    : [p.foi ? "Hoje ainda dá para gastar" : "Hoje dá para gastar", Math.max(0, p.v), `${p.foi ? `Já foram ${R(p.foi)} hoje. ` : ""}${p.so ? "É tudo que está livre agora." : `Restam ${R(p.resta)} do limite, ${dias}.`}`];
  return `<button type="button" class="doDia ${passou || demais ? "alto" : ""}" data-a="ir" data-id="limites"><span class="hojeT">${t}</span><b>${R(v)}</b><i class="hojeB"><i style="width:${passou || demais ? 100 : p.foi / Math.max(0.01, p.porDia) * 100}%"></i></i><small>${sub}</small></button>`;
}
let disseCorte = false; // só avisa uma vez que o dia já é da folha seguinte
/** Primeira vez: três toques e o app já funciona. */
function cartaoComeco() {
  const l = [["nota", "Coloque o seu salário", "O app calcula os descontos e as datas", "cfgSalario", !!D.sal.bruto], ["alvo", "Crie a primeira meta", "Uma dívida, uma viagem, o casamento", "novaMeta", !!D.metas.length], ["banco", "Ligue o banco", "Se quiser que o app leia o saldo sozinho", "banco", temBanco()]];
  return `<section class="cartao"><div class="topo"><h2>Para começar</h2></div>${l.map(([i, t, s, a, ok]) => `<button class="item menu" data-a="${a}"><span class="ic" ${ok ? 'style="--c:var(--verde);--cf:var(--verde-f)"' : ""}>${ico(ok ? "check" : i)}</span><span class="meio"><b>${t}</b><small>${s}</small></span>${ico("dir")}</button>`).join("")}</section><section class="cartao" style="padding-top:8px;padding-bottom:8px">${menu("abrir", "Já usava o app?", IPHONE ? "Traga os dados do Android ou de outro iPhone pela cópia" : "Abra a sua cópia, no Google Drive ou em Download", "importar")}</section>`;
}
const proximasDatas = () => D.datas.filter(x => x.data >= hoje()).sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
/** Tudo que a pessoa tem na conta e nas metas. Com o banco ligado, vale o saldo dele. */
const quantoTem = () => (temBanco() ? saldoBanco() : cent(C.totais(D).livre + soma(D.metas, C.naConta)));

/** Procura nos gastos de todos os meses, pelo nome, pela categoria ou pelo valor. */
function procura(t) {
  const q = C.simples(t).trim(), l = D.gastos.filter(g => C.simples(g.nome + " " + g.cat + (g.imp ? " por impulso" : "")).includes(q) || fmt(g.valor).replace(".", "").startsWith(q.replace(".", ""))).sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
  if (!l.length) return `<p class="nota" style="padding:14px 0 4px;text-align:center">Nenhum gasto com “${esc(t.trim())}”.</p>`;
  const meses = [...new Set(l.map(g => g.data.slice(0, 7)))];
  return `<div class="lin total" style="font-size:16px;margin-top:4px;border-top:0"><span>${plural(l.length, "encontrado", "encontrados")}</span><b>${R(soma(l, g => g.valor))}</b></div>` + meses.map(m => `<h3 class="sub">${nomeMes(m)}</h3>${l.filter(g => g.data.startsWith(m)).slice(0, 60).map(g => linhaGasto(g).replace("<small>", `<small>dia ${+g.data.slice(8)}${g.nome === g.cat && !g.conta && !g.mov ? "" : ", "}`)).join("")}`).join("");
}
/** Junta os itens de cada dia embaixo de uma faixa com a data. */
const porDia = (l, item, v) => [...new Set(l.map(x => x.data))].map(d => { const x = l.filter(y => y.data === d); return faixaDia(d, x.length > 1 ? soma(x, v) : null) + x.map(item).join(""); }).join("");

/* ---------- telas ---------- */
const DENTRO = ["ajustes", "direitos", "sobra", "habitos", "mes", "guia", "deve", "contas", "datas", "holerite", "vista", "casa"]; // telas com seta de voltar
/** O 13º, as férias e o FGTS, com as contas e os botões. */
function corpoDireitos() {
  if (!D.sal.bruto) return `<section class="cartao vazio"><h2>Falta o seu salário</h2><p>Com ele, o app calcula o 13º, as férias e o FGTS.</p><button class="bot larg" data-a="cfgSalario">Colocar o meu salário</button></section>`;
  const ano = ano13(), x = C.decimo(D, ano), s = situacao13(ano), g = D.sal.fgts, l = linha;
  const fer = ordem().filter(r => /^fer-/.test(r.ref) && r.data >= C.somaDias(hoje(), -45)), casa = D.metas.find(m => !m.feita && chaveIcone(m) === "casa"), fim = (+hoje().slice(0, 4) + (hoje().slice(5) > "06" ? 1 : 0)) + "-12-31";
  return `<section class="cartao"><div class="topo"><h2>A conta do 13º</h2></div>${l("Salário", D.sal.bruto)}${x.media ? l("Média das horas extras", x.media) : ""}${x.meses < 12 ? `<div class="lin"><span>Meses que contam</span><b>${x.meses} de 12</b></div>` : ""}${l("INSS", x.inss, "menos")}${l("Imposto de Renda", x.ir, "menos")}${l("Líquido", x.liquido, "total")}${l(`1ª parte, em ${diaMes(x.data1)}`, x.parte1)}${l(`2ª parte, em ${diaMes(x.data2)}`, x.parte2)}
      <p class="nota" style="margin:10px 0 14px">A 1ª parte vem sem desconto. A 2ª paga o INSS e o imposto de tudo.${x.media ? ` A média soma as extras que você marcou em ${ano} e divide por ${x.meses}.` : ""}</p>
      ${s === "novo" || s === "mudou" ? `<button class="bot larg" data-a="lancar13">${s === "novo" ? "Lançar nos" : "Atualizar os"} recebimentos</button>` : `<button class="bot larg" disabled>${ico("check")}${s === "caiu" ? "O 13º já caiu" : "Já está nos recebimentos"}</button>`}</section>
    <section class="cartao"><div class="topo"><h2>Férias</h2></div>${fer.map(r => `<button class="item menu" data-a="editReceb" data-id="${esc(r.id)}">${folhaDia(r.ref.slice(4))}<span class="meio"><b>Férias a partir de ${diaMes(r.ref.slice(4))}</b><small>o terço cai em ${diaMes(r.data)}</small></span><span class="dir"><b>${R(r.real == null ? r.prev : r.real)}</b></span></button>`).join("") || `<p>Nas férias você recebe um terço do salário a mais. Escolha a data e veja quanto cai.</p>`}
      <button class="bot leve larg" data-a="ferias" style="margin-top:14px">Calcular férias</button></section>
    <section class="cartao"><div class="topo"><h2>FGTS</h2></div>${g ? `<p class="valor">${R(C.fgtsEm(D, hoje()))}</p>${l("Entra por mês (8%)", cent(D.sal.bruto * 0.08))}${l("No fim de " + fim.slice(0, 4), C.fgtsEm(D, fim))}<p class="nota" style="margin:8px 0 14px">Saldo informado em ${diaMes(g.em)}, mais 8% de cada folha. Sem o rendimento, que é um extra.</p>` : `<p style="margin-bottom:14px">A empresa deposita 8% do seu salário todo mês. Veja o saldo no app FGTS, da Caixa, e coloque aqui: o app soma os próximos depósitos.</p>`}
      <button class="bot leve larg" data-a="fgts">${g ? "Atualizar o saldo" : "Colocar meu saldo"}</button>
      ${g && casa && !casa.fgts ? `<button class="bot leve larg" data-a="contarFgts" data-id="${esc(casa.id)}" style="margin-top:10px">Contar na meta ${esc(nomeMeta(casa))}</button>` : ""}
      <p class="nota" style="margin-top:12px">Para usar na casa, a regra pede 3 anos de carteira assinada, somando todos os empregos, e nenhum outro financiamento de imóvel ativo.</p></section>
    <section class="cartao" style="padding-top:8px;padding-bottom:8px">${menu("ponto", "Quando entrei na empresa", D.sal.admissao ? diaMes(D.sal.admissao) + " de " + D.sal.admissao.slice(0, 4) : "Só muda o 13º do primeiro ano", "admissao")}</section>
    <p class="nota" style="padding:0 6px">São previsões. O holerite é que vale.</p>`;
}
/** Os ajustes, embaixo das cores. */
function corpoAjustes() {
  const a = D.avisos, trava = nat && nat.temTrava();
  const l = (n, t, d, on) => `<label class="liga"><span><b style="font-weight:500">${t}</b><small>${d}</small></span><input type="checkbox" role="switch" data-aj="${n}" ${on ? "checked" : ""}></label>`;
  const prox = C.avisos(D, hoje(), horaAgora(), agPronto)[0];
  const cp = copiaDoCelular(), qd = cp.quando ? new Date(cp.quando) : null, nv = copiaNaNuvem();
  return `<section class="cartao" style="padding-top:8px;padding-bottom:8px">${temConta() ? menu("pessoas", cta.dentro ? "Minha conta" : "Usar também no PC", contaDiz(), "conta") : ""}${menu("livro", "Como usar", "Tudo que o app faz, com um botão para abrir", "ir", "guia")}</section>${IPHONE && !(nat && nat.porAzulejo) ? "" : `<section class="cartao"><div class="topo"><h2>Na tela do celular</h2></div>`}${IPHONE ? "" : menu("telinha", "Dinheiro livre na tela do celular", "Com o próximo dinheiro e os botões de gasto", "porWidget", "livre") + menu("alvo", "Metas na tela do celular", "Com o próximo dia de guardar e a próxima data", "porWidget", "metas")}${nat && nat.porAzulejo ? menu("mais", "Botão no painel do celular", "Puxe a tela de cima para baixo e anote um gasto", "porAzulejo") : ""}${IPHONE && !(nat && nat.porAzulejo) ? "" : "</section>"}
  <section class="cartao"><div class="topo"><h2>${SOIP ? "Avisos no Calendário" : "Avisos"}</h2></div>${SOIP ? `<p class="nota" style="margin-bottom:6px">O iPhone não deixa este app mandar notificação. Então ele põe os dias no seu Calendário, com alarme. Escolha o que vai:</p>` : ""}${nat && !podeAvisar() ? `<div class="alerta">As notificações estão bloqueadas no celular. <button data-a="ligarAvisos">Permitir</button></div>` : ""}
    ${l("receber", "Dia de receber", SOIP ? "Com quanto deve cair" : "E no dia seguinte, se faltar marcar", a.receber)}${a.receber ? `<label class="hora"><span>Horário</span><input type="time" data-aj="horaR" value="${a.horaR}"></label>` : ""}
    ${l("guardar", "Hora de separar", "No mesmo dia, para guardar antes de gastar", a.guardar)}${a.guardar ? `<label class="hora"><span>Horário</span><input type="time" data-aj="horaG" value="${a.horaG}"></label>` : ""}
    ${temBanco() && !SOIP ? l("banco", "Dinheiro que caiu", "Quando o banco mostrar algo novo", a.banco) : ""}
    ${D.contas.length ? l("contas", "Contas fixas", `No vencimento, às ${a.horaR}${SOIP ? "" : ", e no dia seguinte"}`, a.contas) : ""}
    ${D.datas.length ? l("datas", "Datas marcadas", "Uma semana antes e no dia", a.datas) : ""}
    ${SOIP ? "" : l("dia", "Lembrar de anotar", "No fim do dia, se nada foi anotado", a.dia)}${a.dia && !SOIP ? `<label class="hora"><span>Horário</span><input type="time" data-aj="horaD" value="${a.horaD}"></label>` : ""}
    ${SOIP ? "" : menu("agentes", "Relatório dos agentes", ["Desligado", "Toda segunda, às " + a.horaR][a.agentes] || "Todo dia, às " + a.horaR, "ir", "agentes")}
    ${l("semana", "Resumo da semana", `Todo domingo, às ${a.horaG}`, a.semana)}
    ${l("mes", "Resumo do mês", "Todo dia 1º, quando o mês fecha", a.mes)}
    ${D.sal.bruto && !SOIP ? l("extra", "Trabalhou hoje?", "No domingo e no feriado, para marcar as horas", a.extra) : ""}
    ${D.deve.length ? l("deve", "Quem me deve", SOIP ? "No dia combinado" : "No dia combinado e dois dias depois", a.deve) : ""}
    ${SOIP ? `<button class="bot leve larg" data-a="noCalendario" style="margin-top:14px">${ico("calendario")}Colocar no Calendário</button><p class="nota" style="margin-top:10px">${D.ui.calEm > "1" ? `Você colocou em ${diaMes(D.ui.calEm)}. ` : ""}Quando mudar alguma data, coloque de novo.</p>` : prox ? `<p class="nota" style="margin-top:12px">Próximo aviso: ${curto(prox.data)} às ${prox.hora}.${PC ? " Quem avisa é o celular." : ""}</p>` : ""}</section>
  <section class="cartao"><div class="topo"><h2>Voz e segurança</h2></div>${podeFalar() ? l("falar", "Responder falando", "Quando você pergunta pela voz", D.ui.falar) : ""}${IPHONE ? l("trava", "Pedir senha ao abrir", PC ? "A do Windows, ou uma de 4 números" : "Uma senha de 4 números, só deste app", trava) : l("trava", "Pedir a senha do celular", nat ? "Digital, rosto ou PIN ao abrir o app" : "Só funciona no app instalado", trava)}</section>
  <section class="cartao" style="padding-top:8px;padding-bottom:8px">${menu("banco", "Banco", temBanco() ? `${esc(D.banco.nome)}, ${D.banco.ult ? "saldo de " : ""}${bancoQuando()}` : "Ligar pelo Open Finance", "banco")}${menu("limite", "Limite de gastos do mês", D.limite ? R(D.limite) : "Sem limite", "limite")}${menu("nota", "Meu salário e jornada", `${R(D.sal.bruto)} por ${C.divisorEm(D.sal, hoje())} horas`, "cfgSalario")}${menu("tabela", "Tabela do INSS", "Limites de " + tabela().ano, "tabInss")}</section>
  ${IPHONE ? "" : `<section class="cartao" style="padding-top:8px;padding-bottom:8px">${menu("baixar", versaoNova() ? `Versão ${versaoNova().nome} disponível` : "Procurar versão nova", nat ? "Esta é a " + esc(nat.versao()) : "Só funciona no app instalado", versaoNova() ? "atualizar" : "procurarVersao")}${l("sozinho", "Atualizar sozinho", "No Android 12 ou mais novo, com o app fechado", D.ui.sozinho)}</section>`}
  <section class="cartao" style="padding-top:8px;padding-bottom:8px">${nv.pode ? menu("nuvem", nuvemNome(nv), nuvemDiz(nv), "nuvem") : ""}${IPHONE ? "" : l("copiaAuto", "Cópia automática", !cp.pode ? (nat ? "Precisa do Android 10 ou mais novo" : "Só funciona no app instalado") : !cp.ligada ? "Um arquivo por dia, na pasta Meu Dinheiro" : qd ? `A última foi ${quando(iso(qd))}, às ${qd.toTimeString().slice(0, 5)}. Em Download, na pasta Meu Dinheiro` : "Em Download, na pasta Meu Dinheiro", cp.ligada)}${menu("copia", "Salvar cópia de segurança", IPHONE && D.ui.copiaEm > "1" ? `A última foi em ${diaMes(D.ui.copiaEm)}` : "Um arquivo com todos os seus dados", "exportar")}${menu("abrir", "Abrir cópia de segurança", "Troca os dados de agora pelos da cópia", "importar")}${menu("tabela", "Planilha do Excel", "Uma aba para cada assunto, com o resumo por mês", "planilha")}${menu("lixo", "Apagar tudo", "Começa do zero", "apagar")}</section>
  <p class="nota" style="text-align:center">Meu Dinheiro${nat ? " " + esc(nat.versao()) : ""}<br>Seus dados ficam ${dentroC() ? `neste ${PC ? "computador" : "celular"}, na sua conta${nv.ligada && nv.lugar !== "celular" ? " e na sua cópia do Drive" : ""}` : nv.ligada && nv.lugar !== "celular" ? "neste celular e na sua cópia do Drive" : "só neste " + (IPHONE ? "iPhone" : "celular")}.${IPHONE ? " O app se atualiza sozinho quando abre com internet, e também lê as taxas do Banco Central e o banco, se você ligar" : " A internet serve para trocar os dados com a sua conta e ler o banco, se você ligar, as taxas do Banco Central e a versão nova"}.</p>`;
}

/* ---------- sobrou dinheiro ---------- */
let sobraV = D.ui.sobra || 600, tempo12 = 12, moedaQ = "dolar", lendoM = false;
const TEMPOS = [[1, "1 mês"], [6, "6 meses"], [12, "1 ano"], [24, "2 anos"], [60, "5 anos"]];
const taxasHoje = () => D.mercado || C.BASE;
const ultimoDe = k => { const l = C.precosDe(D)[k]; return l.length ? l[l.length - 1][1] : 0; };
const pc = (v, n = 2) => v.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: n }) + "%";
/** Onde dá para deixar o dinheiro, do mais simples para o que pede mais atenção. O texto é informação: a escolha é da pessoa. */
const LUGARES = {
  poup: ["Poupança", "Não paga imposto, mas só rende no aniversário de cada mês", ["Risco baixo: tem a garantia do FGC, até R$ 250 mil por banco.", "Dá para tirar a qualquer hora. Se tirar antes de completar o mês, perde o rendimento daquele mês.", "Rende todo mês a mesma porcentagem, sem desconto."]],
  cdb: ["CDB do C6", "Com resgate todo dia, a partir de R$ 20", ["Risco baixo: é um empréstimo para o banco, com a garantia do FGC, até R$ 250 mil por banco.", "Dá para tirar em dia útil, no horário do banco. Escolha o que diz <b>liquidez diária</b>: os outros prendem o dinheiro até a data.", "A conta usa 100% do CDI. O C6 costuma anunciar um pouco mais: veja a taxa no app dele, em <b>Investimentos</b>.", "O imposto sai só do que rendeu, já no resgate. Antes de 30 dias, tem também o IOF."]],
  selic: ["Tesouro Selic", "Do governo, também dá para comprar pelo C6", ["Risco baixo: quem paga é o governo federal.", "Dá para vender em dia útil. O dinheiro cai no mesmo dia ou no dia útil seguinte.", "Rende perto da taxa Selic. A bolsa não cobra a guarda até R$ 10 mil.", "O imposto sai só do que rendeu, já na venda. Antes de 30 dias, tem também o IOF."]]
};
/** Para que prazo cada opção costuma servir. Dica geral, igual para todo mundo: não olha os dados da pessoa nem prevê preço. */
const PRAZOS = {
  poup: ["A mais simples", r => `Para quem não quer escolher nada. Neste prazo, rende ${r.poup < r.cdi ? "menos" : "mais"} que as outras duas.`],
  cdb: ["Boa no curto prazo", () => "Para a reserva e para o dinheiro que você pode precisar logo."],
  selic: ["Boa no curto e no médio prazo", () => "Para a reserva e para metas daqui a alguns meses ou poucos anos."],
  ipca: ["Boa no longo prazo", () => "Para daqui a 5 anos ou mais. Rende acima da inflação se ficar até a data do título. Se vender antes, pode perder."],
  moeda: ["Só no longo prazo", () => "E com uma parte pequena: o preço sobe e desce, e parado não rende juros."],
  acoes: ["Só no longo prazo", () => "Para 5 anos ou mais, com dinheiro que não vai fazer falta. Pode cair bastante e não serve para ganhar rápido."]
};
const prazoDe = (k, r) => `<span class="prazo"><span class="selo">${PRAZOS[k][0]}</span>${PRAZOS[k][1](r)}</span>`;
function fLugar(k) {
  const [nome, , l] = LUGARES[k], r = C.rende(sobraV || 0, tempo12, taxasHoje());
  folha({ titulo: nome, ok: "Entendi", acao: () => {}, corpo: `${prazoDe(k, r)}<div>${linha(`${R(sobraV || 0)} em ${TEMPOS.find(x => x[0] === tempo12)[1]}`, k === "poup" ? r.poup : r.cdi)}${k === "poup" ? "" : `<div class="lin"><span>Imposto sobre o que rendeu</span><b>${pc(r.ir * 100, 1)}</b></div>`}</div><ul class="lista">${l.map(x => `<li>${x}</li>`).join("")}</ul><button type="button" class="bot leve larg" data-f="guardei">Já guardei: anotar aqui</button>`, cliques: { guardei: () => fGuardeiEm(k) } });
}
/** Lê as taxas e as cotações do Banco Central, uma vez por dia. O que falhar continua com o valor de antes. */
async function lerMercado(insiste) {
  if (!nat || !nat.lerMercado || lendoM || (D.mercado && D.mercado.dia === hoje() && D.mercado.dolar.length && !insiste)) return;
  lendoM = true;
  if (tela === "sobra" && !F) desenha();
  const br = d => d.slice(8) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4), novo = { ...C.BASE, ...D.mercado, dia: hoje() }, antes = { ...novo.precos };
  let leu = 0;
  const serie = async (cod, dias) => {
    const [s, corpo] = await pede(n => nat.lerMercado(n, cod, br(C.somaDias(hoje(), -dias)), br(hoje())));
    if (s !== "200") throw new Error(s);
    const l = JSON.parse(corpo).map(x => [x.data.split("/").reverse().join("-"), +x.valor]).filter(x => C.ehData(x[0]) && x[1] > 0 && x[0] <= hoje()).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    if (!l.length) throw new Error("vazio");
    leu++;
    return l;
  };
  const ultima = async (k, cod) => { try { const l = await serie(cod, 15); novo[k] = l[l.length - 1][1]; } catch (e) { /* fica a de antes */ } };
  const cotacao = async (k, cod) => { // um ponto a cada 3 dias úteis basta para o desenho, sem perder o maior e o menor
    try { const l = await serie(cod, 365), v = l.map(x => x[1]), a = Math.min(...v), b = Math.max(...v), n = l.length - 1; novo[k] = l.filter((x, i) => i === 0 || (n - i) % 3 === 0 || x[1] === a || x[1] === b); } catch (e) { /* fica a de antes */ }
  };
  await Promise.all([ultima("selic", 432), ultima("cdi", 4389), ultima("poup", 195), cotacao("dolar", 1), cotacao("euro", 21619)]);
  // os índices saem uma vez por mês: basta olhar a cada três dias, e todo dia no começo do ano, quando sai a tabela do INSS
  const velho = !antes.em || antes.em > hoje() || diasEntre(antes.em, hoje()) >= (hoje().slice(5, 7) === "01" ? 1 : 3);
  if (velho || insiste) {
    let n = 0;
    const mensal = async ([k, cod]) => {
      try {
        const [s, corpo] = await pede(x => nat.lerMercado(x, cod, br(C.somaDias(hoje(), -800)), br(hoje())));
        if (s !== "200") return;
        const l = JSON.parse(corpo).map(x => [x.data.slice(6) + "-" + x.data.slice(3, 5), +x.valor]).filter(x => /^\d{4}-\d\d$/.test(x[0]) && Number.isFinite(x[1])).sort((a, b) => (a[0] < b[0] ? -1 : 1));
        if (l.length) { antes[k] = l; n++; }
      } catch (e) { /* fica o de antes */ }
    }, fila = Object.entries(C.MENSAIS);
    while (fila.length) await Promise.all(fila.splice(0, 4).map(mensal));
    if (n) { leu++; if (n > 9) antes.em = hoje(); novo.precos = antes; }
  }
  lendoM = false;
  if (leu) { C.mudaRegra(D, () => { D.mercado = novo; }); salvar(); } else if (insiste) avisa("Sem internet agora. Tente de novo daqui a pouco.");
  if (tela !== "sobra" && tela !== "precos") return;
  if (F) redesenhar = true; else desenha();
}

const doAno = m => Array.from({ length: 12 }, (_, i) => m.slice(0, 4) + "-" + String(i + 1).padStart(2, "0"));
// as cores do app são as das notas: o número é o valor de cada uma
const CORES = [["verde", "Verde", "#0c7a55", "1"], ["azul", "Azul", "#2b54d9", "2"], ["roxo", "Roxo", "#6a3fd0", "5"], ["vinho", "Vinho", "#b02a5b", "10"], ["dourado", "Dourado", "#8f5a12", "50"], ["grafite", "Grafite", "#3c4654", "200"]];
const mesDe = m => MESES[+m.slice(5, 7) - 1];
const pinceis = () => abas([[100, "100%", "--p:var(--tom)"], [70, "70%", "--p:var(--tom-f)"]], pincel, 'data-a="pincel" data-id', "pincel");
/** Os dias de um mês, para tocar. */
function folhinha(m) {
  const x = dadosMes(m), ini = dataDe(m + "-01").getDay(), fer = C.feriados(+m.slice(0, 4)), hj = hoje();
  const celulas = Array.from({ length: C.ultimoDia(m) }, (_, i) => {
    const dia = String(i + 1).padStart(2, "0"), d = m + "-" + dia, sem = dataDe(d).getDay(), v = x.dias[dia];
    return `<button data-a="dia" data-id="${d}" class="${v ? "t" + v.t : sem === 0 || fer[d] ? "dom" : ""} ${d === hj ? "hoje" : ""} ${D.sal.fecha && i + 1 > D.sal.fecha ? "prox" : ""}" aria-pressed="${!!v}" aria-label="${DIAS[sem]}, ${diaMes(d)}${fer[d] ? ", " + fer[d] : ""}${v ? `, ${v.t}%, ${fmtHoras(v.h)} horas` : ""}">${i + 1}${v ? `<small>${fmtHoras(v.h)}h</small>` : ""}</button>`;
  }).join("");
  return `<div class="cal">${["D", "S", "T", "Q", "Q", "S", "S"].map((l, i) => `<span class="${i ? "" : "dom"}" aria-hidden="true">${l}</span>`).join("")}${"<i></i>".repeat(ini)}${celulas}</div>`;
}
/** De que dia a que dia vai a folha: "21 de dezembro a 20 de janeiro". */
const deAte = f => { const p = C.periodo(D, f); return `${diaMes(p.de)} a ${diaMes(p.ate)}`; };
const somaHoras = h => [h.h100 ? fmtHoras(h.h100) + "\u00a0h a\u00a0100%" : "", h.h70 ? fmtHoras(h.h70) + "\u00a0h a\u00a070%" : ""].filter(Boolean).join(" e ") || "Nenhuma hora extra"; // dito em voz alta, "sem horas" soa como "cem horas"
/** A folha fecha no meio do mês: os dias de antes caem em um pagamento, e os de depois, no seguinte. */
function cortes(x) {
  const F1 = D.sal.fecha, fim = C.ultimoDia(mes), parte = cond => C.horas({ modo: "dias", dias: Object.fromEntries(Object.entries(x.dias).filter(([d]) => cond(+d))) });
  // a primeira parte cai junto com o fim do mês anterior: sem dizer isso, o valor parece grande demais para as horas
  const mA = somaMes(mes, -1), xA = D.sal.meses[mA], hA = xA && xA.modo !== "horas" ? C.horas({ modo: "dias", dias: Object.fromEntries(Object.entries(xA.dias).filter(([d]) => +d > F1)) }) : { h100: 0, h70: 0 }, doFim = hA.h100 + hA.h70 ? `${fmtHoras(hA.h100 + hA.h70)}\u00a0h de ${MESES[+mA.slice(5) - 1]}` : "";
  const lado = (t, h, f, cls, acao, mais = "") => { const c = conta(f); return `<button class="corte ${cls}" ${acao}><span><b>${t}</b><small>${mais ? (h.h100 + h.h70 ? somaHoras(h) + ", mais " : "Com ") + mais : somaHoras(h)}</small></span><span class="dir"><b>${R(c.resto)}</b><small>cai em ${diaMes(c.dataR)}</small></span></button>`; };
  return `<div class="cortes">${lado(`Dias 1 a ${F1}`, parte(d => d <= F1), folhaDe(mes), "", 'data-a="irConta"', doFim)}${lado(`Dias ${F1 + 1} a ${fim}`, parte(d => d > F1), somaMes(folhaDe(mes), 1), "prox", 'data-a="proxMes"')}</div>`;
}
/** Os 12 calendários do ano, um embaixo do outro. */
function anoTodo() {
  return `<button class="bot leve larg" data-a="todos" data-id="nao">Ver um mês só</button><div class="fixo">${pinceis()}</div>` + doAno(mes).map(m => {
    const x = dadosMes(m), digitou = x.modo === "horas";
    return `<div class="bloco" id="m-${m}"><button class="item menu sem" data-a="abrirMes" data-id="${m}"><span class="meio"><b>${mesDe(m)}</b><small>${somaHoras(C.horas(x))}${digitou ? ", digitadas" : ""}</small></span><span class="dir">${D.sal.fecha ? `<b>${R(conta(folhaDe(m)).resto)}</b><small>cai em ${curto(conta(folhaDe(m)).dataR).replace(/^..., /, "")}</small>` : `<b>${R(conta(folhaDe(m)).liquido)}</b><small>líquido${D.sal.depois ? " de " + mesDe(folhaDe(m)).slice(0, 3) : ""}</small>`}</span>${ico("dir")}</button>
      ${digitou ? `<button class="bot leve peq larg" data-a="usarDias" data-id="${m}">Marcar os dias de ${mesDe(m)}</button>` : folhinha(m)}</div>`;
  }).join("");
}
function botaoLancar() {
  const f = folhaDe(mes), s = situacao(f), c = conta(f), nome = mesDe(f);
  if (c.resto < 0) return `<button class="bot larg" disabled>Confira os descontos</button>`;
  if (s === "caiu") return `<button class="bot larg" disabled>${ico("check")}O salário de ${nome} já caiu</button>`;
  if (s === "igual") return `<button class="bot larg" disabled>${ico("check")}Já está nos recebimentos</button>`;
  return `<button class="bot larg" data-a="lancar">${s === "mudou" ? "Atualizar os" : "Lançar nos"} recebimentos</button>`;
}

/* ---------- desenho ---------- */
const larguras = new Map(), numeros = new Map();
const calmo = window.matchMedia("(prefers-reduced-motion: reduce)");
function animar() {
  $$("[data-k]").forEach(el => {
    const k = el.dataset.k, nova = el.style.width, velha = larguras.get(k);
    larguras.set(k, nova);
    if (velha !== undefined && velha !== nova && !calmo.matches) { el.style.width = velha; el.getBoundingClientRect(); el.style.width = nova; }
  });
  $$("[data-p]").forEach(el => { // a nota da meta vai sendo pintada
    const k = el.dataset.p, nova = el.style.clipPath, velha = larguras.get(k);
    larguras.set(k, nova);
    if (velha !== undefined && velha !== nova && !calmo.matches) { el.style.transition = "none"; el.style.clipPath = velha; el.getBoundingClientRect(); el.style.transition = ""; el.style.clipPath = nova; }
  });
  const el = $("[data-conta]");
  if (!el) return;
  const k = el.dataset.conta, fim = +el.dataset.v, ini = numeros.get(k);
  numeros.set(k, fim);
  if (ini === undefined || ini === fim || D.ui.oculto || calmo.matches) return;
  const t0 = performance.now();
  const passo = t => {
    if (!el.isConnected) return;
    const p = Math.min(1, (t - t0) / 450);
    el.innerHTML = dinG(p < 1 ? cent(ini + (fim - ini) * (1 - Math.pow(1 - p, 3))) : fim);
    if (p < 1) requestAnimationFrame(passo);
  };
  el.innerHTML = dinG(ini);
  requestAnimationFrame(passo);
}
/** Meta completa: caem notinhas com as cores das notas de real. */
function festa() {
  if (calmo.matches) return;
  const c = document.createElement("canvas"), x = c.getContext("2d"), e = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, cores = ["#2a9fd6", "#8460d6", "#d64b5b", "#e0a52a", "#c77431", "#17a398", "#8d99ab"];
  c.width = W * e; c.height = H * e; c.className = "festa"; c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  x.scale(e, e);
  const l = Array.from({ length: 64 }, (_, i) => ({ x: Math.random() * W, y: -20 - Math.random() * H * 0.6, w: 20 + Math.random() * 10, v: 210 + Math.random() * 170, g: Math.random() * 6.3, vg: 2 + Math.random() * 3, s: Math.random() * 6.3, c: cores[i % 7] })), t0 = performance.now();
  let ant = t0;
  const passo = t => {
    const dt = Math.min(0.05, Math.max(0, t - ant) / 1000), foi = t - t0;
    ant = t;
    x.clearRect(0, 0, W, H);
    l.forEach(n => {
      n.y += n.v * dt; n.g += n.vg * dt;
      x.save();
      x.globalAlpha = Math.max(0, Math.min(1, (3300 - foi) / 600));
      x.translate(n.x + Math.sin(t / 480 + n.s) * 16, n.y); x.rotate(Math.sin(n.g) * 0.7); x.scale(1, Math.cos(n.g * 1.3));
      x.fillStyle = n.c; x.fillRect(-n.w / 2, -n.w / 4.4, n.w, n.w / 2.2);
      x.strokeStyle = "#ffffff99"; x.lineWidth = 1; x.strokeRect(-n.w / 2 + 2.5, -n.w / 4.4 + 2.5, n.w - 5, n.w / 2.2 - 5);
      x.restore();
    });
    if (foi < 3300) requestAnimationFrame(passo); else c.remove();
  };
  requestAnimationFrame(passo);
}
/** Número comprido ou letra grande no celular: diminui até caber na linha. */
function cabe() {
  const largo = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; };
  $$(".carne").forEach(c => { // o carimbo precisa de lugar ao lado do mês
    c.classList.remove("tres");
    if ($$(".via", c).some(v => largo($("small", v)) + 24 > v.clientWidth - 21 || largo($("b", v)) > v.clientWidth - 21)) c.classList.add("tres");
  });
  $$(".heroi, .pares b, .caixas b, .contagem b, .meses small, .via b, .promessa b, .grandao b, .vem .cota b").forEach(el => {
    const p = el.parentElement, e = getComputedStyle(p), cheio = p.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight), usa = el.scrollWidth;
    if (usa > cheio && cheio) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * cheio / usa * 10) / 10 + "px";
  });
}
/** Refaz a tela com os dados de agora. "entrou" é quando a pessoa trocou de tela. */
function desenha(entrou) {
  C.usaCats(D.cats);
  if (diaVisto !== hoje()) { if (diaC === diaVisto) { diaC = hoje(); mesC = mesHoje(); } diaVisto = hoje(); }
  if (mesVisto !== mesHoje()) { // o mês virou com o app aberto
    if (mesG === mesVisto) mesG = mesHoje();
    if (mes === mesVisto) mes = mesHoje();
    mesVisto = mesHoje();
  }
  const foco = document.activeElement && document.activeElement.dataset ? { ...document.activeElement.dataset } : {};
  aplicarTema();
  document.body.dataset.tela = tela;
  casca.nova();
  if (entrou === true) casca.entra();
  casca.agora();
  novoId = null;
  cabe();
  animar();
  if (window.Agentes) Agentes.conta();
  if (entrou === true) scrollTo(0, 0);
  else if (foco.a && !F && document.activeElement === document.body) { const b = $$(`[data-a="${foco.a}"]`).find(x => (x.dataset.id || "") === (foco.id || "")); if (b) b.focus({ preventScroll: true }); }
}
function aplicarTema() {
  let escuro = D.ui.tema === "escuro";
  if (D.ui.tema === "auto") { try { escuro = nat ? nat.escuro() : matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { /* fica claro */ } }
  const tema = escuro ? "escuro" : "claro", h = document.documentElement.dataset, tom = D.ui.cor;
  if (h.tema === tema && h.cor === tom) return;
  h.tema = tema;
  h.cor = tom;
  const cor = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const cheia = c => (c.length === 4 ? "#" + c.slice(1).replace(/./g, "$&$&") : c);
  try { if (nat) nat.barras(cheia(cor("--noite")), cheia(cor("--nav")), !escuro); } catch (e) { /* mantém as cores */ }
}

/* ---------- aviso rápido ---------- */
let tempo;
function avisa(texto, botoes = []) {
  const a = $("#aviso");
  a.innerHTML = `<span>${esc(texto)}</span>` + botoes.map((b, i) => `<button data-i="${i}">${b[0]}</button>`).join("");
  $$("button", a).forEach(b => { b.onclick = () => { a.classList.remove("on"); botoes[+b.dataset.i][1](); }; });
  a.classList.toggle("dois", botoes.length > 1);
  a.classList.add("on");
  clearTimeout(tempo);
  tempo = setTimeout(() => a.classList.remove("on"), botoes.length ? 7000 : 3500);
  // se cobrir o que a pessoa acabou de tocar, ou o item logo abaixo, a tela sobe um pouco
  const b = document.activeElement, r = b && b.closest("#app") && !b.closest(".folha, nav") && (b.closest(".fichas") || b).getBoundingClientRect(), sobra = r ? r.bottom + Math.min(r.height, 60) - a.offsetTop : 0;
  if (sobra > 0 && r.top < a.offsetTop + a.offsetHeight) scrollBy({ top: sobra, behavior: calmo.matches ? "auto" : "smooth" });
}

/* ---------- folha ---------- */
let F = null, redesenhar = false; // o banco trouxe novidades com uma janela aberta
/** Com uma janela aberta, o que está atrás não recebe toque, foco nem leitura de tela. */
const atras = parado => { $("#app").inert = parado; };
/** O teclado só sobe sozinho depois de um toque na tela. Vindo do atalho do ícone, é preciso pedir. */
function teclado() {
  const a = document.activeElement, tocou = navigator.userActivation && navigator.userActivation.hasBeenActive;
  if (nat && !tocou && a && a.matches("#folha input[inputmode]")) nat.teclado();
}
function folha(o) {
  F = o;
  $("#aviso").classList.remove("on");
  $("#folha").innerHTML = `<div class="alca"></div><div class="ftopo"><h2 id="ftit">${esc(o.titulo)}</h2><button type="button" data-a="fechar" aria-label="Fechar">${ico("x")}</button></div>
    <form novalidate autocomplete="off"><div class="fcorpo">${o.corpo}</div><p class="erro" role="alert"></p>
    <div class="fpe">${o.excluir ? `<button type="button" class="bot perigo" data-f="excluir" aria-label="${o.excluir[0]}">${ico("lixo")}</button>` : ""}${o.ok ? `<button class="bot ${o.perigo ? "perigo" : ""}" id="fok" style="flex:1">${o.ok}</button>` : ""}</div></form>`;
  $("#folha form").onsubmit = e => {
    e.preventDefault();
    if (!F || !F.acao) return fecha();
    $("#folha .erro").textContent = "";
    const erro = F.acao(dadosFolha());
    if (erro === false) return; // a janela continua aberta
    if (typeof erro !== "string") return fecha();
    $("#folha .erro").textContent = erro;
    const c = F.foco && $(F.foco, $("#folha"));
    if (c) c.focus();
  };
  $("#fundo").classList.add("on");
  document.body.classList.add("preso");
  if (o.aoMudar) o.aoMudar(dadosFolha());
  ajustaGrande();
  cabe();
  const alvo = o.foco && $(o.foco, $("#folha"));
  atras(true);
  (alvo || $("#folha")).focus({ preventScroll: true });
  teclado();
}
const larguraDe = el => { const v = el.value || "0,00", p = (v.match(/[.,]/g) || []).length; return (v.length - p + p * 0.5 + 0.35).toFixed(2) + "ch"; };
/** O campo do valor grande acompanha o tamanho do número, para ficar no centro. */
function ajustaGrande() {
  const el = $(".grande input");
  if (el) el.style.width = larguraDe(el);
}
const dadosFolha = () => Object.fromEntries(new FormData($("#folha form")));
function fecha() {
  if (!F) return;
  const { fechou } = F;
  F = null;
  if (fechou) fechou();
  if (document.activeElement) document.activeElement.blur();
  $("#fundo").classList.remove("on");
  document.body.classList.remove("preso");
  atras(false);
  if (redesenhar) { redesenhar = false; desenha(); }
  setTimeout(() => { if (!F) $("#folha").innerHTML = ""; }, 260);
}
/** Puxar a janela para baixo, pela parte de cima, fecha. */
(() => {
  const p = $("#folha");
  let ini = null, dy = 0, t0 = 0;
  p.addEventListener("pointerdown", e => {
    if (!F || !e.target.closest(".alca, .ftopo") || e.target.closest("button")) return;
    ini = e.clientY; dy = 0; t0 = e.timeStamp;
    p.style.transition = "none";
  });
  document.addEventListener("pointermove", e => { if (ini == null) return; dy = Math.max(0, e.clientY - ini); p.style.transform = `translateY(${dy}px)`; });
  const solta = e => {
    if (ini == null) return;
    const rapido = dy / Math.max(1, e.timeStamp - t0) > 0.6;
    ini = null;
    p.style.transition = p.style.transform = "";
    if (F && (dy > 110 || (rapido && dy > 30))) { if (F.volta) F.volta(); else fecha(); }
  };
  document.addEventListener("pointerup", solta);
  document.addEventListener("pointercancel", solta);
})();
/* campos */
const campo = (n, t, v, x = "") => `<label class="campo"><span>${t}</span><input name="${n}" value="${esc(v == null ? "" : v)}" autocomplete="off" ${x}></label>`;
const din = (n, v, rotulo = "") => `<span class="caixa"><em>R$</em><input name="${n}" data-din inputmode="numeric" placeholder="0,00" value="${v == null ? "" : fmt(v)}" ${rotulo ? `aria-label="${esc(rotulo)}"` : ""}></span>`;
const campoDin = (n, t, v) => `<label class="campo"><span>${t}</span>${din(n, v)}</label>`;
const grande = (n, v, rotulo) => `<label class="grande"><em>R$</em><input name="${n}" data-din inputmode="numeric" placeholder="0,00" value="${v == null ? "" : fmt(v)}" aria-label="${rotulo}" enterkeyhint="done"></label>`;
const liga = (n, t, d, on) => `<label class="liga"><span>${t}${d ? `<small>${d}</small>` : ""}</span><input type="checkbox" role="switch" name="${n}" ${on ? "checked" : ""}></label>`;
const cats = (atual, nova) => `<div class="cats" role="radiogroup" aria-label="Categoria">${CATEGORIAS.map(c => `<label style="--c:${COR[c][1]}"><input type="radio" name="cat" value="${c}" ${c === atual ? "checked" : ""}><span>${icCat(c)}${c}</span></label>`).join("")}${nova && D.cats.length < C.MAXCATS ? `<button type="button" class="novaCat" data-f="novaCat">${ico("mais")}Nova<span> categoria</span></button>` : ""}</div>`;

/* ---------- folhas do app ---------- */
function fNovo(e = {}) {
  const g = (e.tipo || "gasto") === "gasto";
  const rep = g ? C.repetidos(D, hoje()) : [];
  let modo = e.modo || (e.repete ? "mes" : "um");
  const agora1 = () => { const f = dadosFolha(); return { ...e, modo, valor: valor(f.valor), cat: f.cat || e.cat, nome: f.nome, data: f.data, caiu: !!f.caiu, imp: !!f.imp, rachar: !!f.rachar, vezes: +f.vezes || e.vezes, prim: f.prim || e.prim }; };
  const jaVai = () => (e.desejo ? D.desejos.splice(D.desejos.findIndex(x => x.id === e.desejo) >>> 0, 1) : null); // comprou o que estava na lista
  folha({
    titulo: g ? "Anotar gasto" : "Novo recebimento", ok: "Salvar", foco: (e.ouvi || e.pronto) && e.valor ? "" : '[name="valor"]',
    corpo: (e.ouvi ? `<p class="ouvi">${ico("voz")}<span>${esc(e.ouvi)}</span></p>` : "") + abas([["gasto", "Gasto"], ["receb", "Recebimento"]], g ? "gasto" : "receb", 'data-f="tipo" data-v') + grande("valor", e.valor, "Valor")
      + (nat && nat.ouvir && !PC && !e.valor && !e.ouvi ? `<button type="button" class="ficha falar" data-a="falar">${ico("voz")}Falar em vez de digitar</button>` : "")
      + (rep.length && !e.pronto && !e.valor ? `<div class="repete" role="group" aria-label="Anotar de novo">${rep.map((x, i) => `<button type="button" class="ficha" data-f="repetir" data-v="${i}">${ico("repete")}<span>${esc(x.nome)}</span>${fmt(x.valor)}</button>`).join("")}</div>` : "")
      + (g && !e.valor && !e.ouvi ? `<button type="button" class="link variosL" data-a="varios">Anotar vários de uma vez</button>` : "") + (g ? cats(e.cat || "Comida", true) : "") + campo("nome", g ? "O que foi (se quiser)" : "De onde vem", e.nome, 'maxlength="60"') + campo("data", "Data", e.data || hoje(), 'type="date"')
      + (g ? `<div class="comoF"><h3 class="sub">Como foi</h3>${abas([["um", "Uma vez"], ["mes", "Todo mês"], ["par", "Parcelado"]], modo, 'data-f="modo" data-v', "modo")}</div>
        <div id="cPar" class="duas"><label class="campo"><span>Em quantas vezes</span><select name="vezes">${Array.from({ length: 23 }, (_, i) => i + 2).map(n => `<option value="${n}" ${n === (e.vezes || 2) ? "selected" : ""}>${n}x</option>`).join("")}</select></label><label class="campo"><span>A primeira</span><select name="prim"><option value="depois">Mês que vem</option><option value="agora" ${e.prim === "agora" ? "selected" : ""}>Já paguei</option></select></label></div><p class="nota" id="dizM"></p>
        <div id="cRac">${liga("rachar", "Rachar com alguém", "O resto vai para Quem me deve", e.rachar)}</div>` + liga("imp", "Foi por impulso", "Não estava planejado", e.imp) : liga("caiu", "Já caiu na conta", "", e.caiu)),
    aoMudar: g ? f => {
      const v = valor(f.valor), n = +f.vezes, ini = f.prim === "agora" ? (f.data || hoje()).slice(0, 7) : somaMes((f.data || hoje()).slice(0, 7), 1);
      $("#cPar").style.display = modo === "par" ? "" : "none"; $("#cRac").style.display = modo === "um" ? "" : "none"; $("#dizM").style.display = modo === "um" ? "none" : "";
      $("#dizM").textContent = modo === "mes" ? "Vira conta fixa, com aviso no vencimento." : v ? `${n}x de ${R(cent(v / n))}, de ${mesDe(ini)} a ${nomeMes(somaMes(ini, n - 1))}. O app avisa em cada vencimento.` : "Digite o valor da compra inteira.";
    } : null,
    cliques: {
      tipo: t => fNovo({ ...agora1(), tipo: t }), modo: m => { modo = m; aperta("modo", m); F.aoMudar(dadosFolha()); },
      novaCat: () => { const x = agora1(); fCat(null, nome => fNovo({ ...x, cat: nome })); },
      repetir: i => { const { nome, valor: v, cat } = rep[+i]; fecha(); anotar({ nome, valor: v, data: hoje(), cat }, `Gasto anotado: ${nome}, ${R(v)}`); }
    },
    acao: f => {
      const v = valor(f.valor);
      if (!v) return "Digite o valor.";
      if (!C.ehData(f.data)) return "Escolha a data.";
      const nome = f.nome.trim();
      if (!g) {
        if (!nome) return "Escreva de onde vem.";
        muda(() => D.receb.push({ id: nid(), nome, data: f.data, prev: v, real: f.caiu ? v : null }), "Recebimento salvo");
        return;
      }
      const x = { nome: nome || f.cat, valor: v, data: f.data, cat: f.cat, ...(f.imp ? { imp: true } : {}) }, m = f.data.slice(0, 7);
      if (modo === "um") {
        if (!f.rachar) return void anotar(x, "Gasto anotado", jaVai);
        fecha();
        fRachar(anotar(x, "Gasto anotado", jaVai));
        return false;
      }
      const par = modo === "par", n = +f.vezes, foi = !par || f.prim === "agora", c = { id: nid(), nome: x.nome, valor: par ? cent(v / n) : v, dia: +f.data.slice(8), cat: f.cat, desde: foi ? m : somaMes(m, 1), ...(par ? { vezes: n } : {}) };
      muda(() => { D.contas.push(c); if (foi) D.gastos.push({ id: nid(), ...x, valor: c.valor, conta: c.id, cm: m }); jaVai(); }, par ? `${c.nome}, ${n}x de ${R(c.valor)}. ${foi ? "A primeira já foi anotada." : `A primeira vence em ${diaMes(C.noMes(c.desde, c.dia))}.`}` : `Gasto anotado. ${c.nome} agora é conta fixa do dia ${c.dia}.`);
      toque();
    }
  });
}
function anotar(x, texto, junto) {
  const g1 = { id: nid(), ...x }, marca = () => { const g = acha(D.gastos, g1.id); if (g) muda(() => { g.imp = true; }, `${g.nome}, ${R(g.valor)}: por impulso`); };
  muda(() => { D.gastos.push(g1); if (junto) junto(); }, texto, x.imp || x.conta ? [] : [["Foi por impulso", marca]]);
  const passou = D.limite ? cent(C.gastosDia(D, x.data.slice(0, 7)) - D.limite) : 0;
  const teto = D.tetos[x.cat], g = teto ? soma(gastosDe(x.data.slice(0, 7)).filter(y => y.cat === x.cat), y => y.valor) : 0;
  if (passou > 0) $("#aviso span").textContent = `${texto}. Passou ${R(passou)} do limite do mês.`;
  else if (teto && g > teto) $("#aviso span").textContent = `${texto}. Passou ${R(cent(g - teto))} do limite de ${x.cat}.`;
  else if (D.troco && x.data >= D.troco.desde && C.trocoDe(x.valor, D.troco.de)) $("#aviso span").textContent = `${texto}. ${R(C.trocoDe(x.valor, D.troco.de))} de troco no cofrinho.`;
  toque();
  return g1.id;
}
/** A conta foi dividida: no gasto fica a parte da pessoa, e a dos outros vai para Quem me deve. */
function fRachar(id) {
  const g = acha(D.gastos, id);
  if (!g) return;
  const conhece = [...new Set(D.deve.map(x => x.nome))].slice(-6).reverse();
  folha({
    titulo: "Rachar a conta", ok: "Rachar", foco: '[name="com"]',
    corpo: `<div class="quem">${icCat(g.cat)}<b>${esc(g.nome)}, ${R(g.valor)}</b></div>` + campo("com", "Com quem (separe com vírgula)", "", 'maxlength="120" placeholder="João, Maria"') + (conhece.length ? `<div class="fichas">${conhece.map(n => `<button type="button" class="ficha" data-f="poe" data-v="${esc(n)}">${ico("mais")}${esc(n)}</button>`).join("")}</div>` : "") + `<div id="rRes"></div>` + campo("volta", "Vão pagar (se souber)", "", 'type="date"'),
    cliques: { poe: n => { const i = $('#folha [name="com"]'), l = C.nomesDe(i.value); i.value = (l.includes(n) ? l.filter(x => x !== n) : [...l, n]).join(", "); F.aoMudar(dadosFolha()); } },
    aoMudar: f => { const l = C.nomesDe(f.com), r = C.rachar(g.valor, l.length); $("#rRes").innerHTML = l.length ? linha("Sua parte", r.minha, "forte") + l.map(n => linha(esc(n), r.parte)).join("") : `<p class="nota">O valor é dividido por igual, contando você.</p>`; },
    acao: f => {
      const l = C.nomesDe(f.com), r = C.rachar(g.valor, l.length);
      if (!l.length) return "Escreva com quem.";
      if (!(r.parte > 0)) return "O valor é pequeno para dividir.";
      if (f.volta && !C.ehData(f.volta)) return "Confira o dia de pagar.";
      const novos = l.map(nome => ({ id: nid(), nome, valor: r.parte, data: g.data, volta: f.volta || null, de: g.nome, pagos: [] }));
      muda(() => { acha(D.gastos, id).valor = r.minha; D.deve.push(...novos); }, `Sua parte: ${R(r.minha)}. ${l.length > 1 ? `Cada um deve ${R(r.parte)}` : `${l[0]} deve ${R(r.parte)}`}.`, [["Cobrar", () => (novos.length > 1 ? A.ir("deve") : A.lembrar(novos[0].id))]]);
      toque();
    }
  });
}
/** Vários gastos de uma vez, um em cada linha. Mostra o que entendeu antes de anotar. */
function fVarios(texto = "") {
  let l = [];
  const mostra = () => {
    l = C.lerVarias($('#folha [name="t"]').value, hoje());
    const bons = l.filter(x => !x.erro), g = bons.filter(x => x.tipo === "gasto");
    $("#vLista").innerHTML = l.map(x => `<div class="item ${x.erro ? "ruim" : ""}">${x.erro ? `<span class="ic">${ico("info")}</span>` : x.tipo === "gasto" ? icCat(x.cat) : `<span class="ic">${ico("nota")}</span>`}<span class="meio"><b>${esc(x.erro ? x.linha : x.nome)}</b><small>${x.erro || `${x.data === hoje() ? "Hoje" : Maiusc(diaMes(x.data))}, ${x.tipo === "gasto" ? x.cat : "Entrada"}${x.vezes ? `, ${x.vezes}x` : ""}`}</small></span>${x.erro ? "" : `<b class="${x.tipo === "gasto" ? "" : "mais-v"}">${x.tipo === "gasto" ? "" : "+ "}${R(x.valor)}</b>`}</div>`).join("");
    $("#fok").textContent = bons.length ? `Anotar ${plural(bons.length, "lançamento", "lançamentos")}${g.length > 1 && g.length === bons.length ? `, ${R(soma(g, x => x.valor))}` : ""}` : "Anotar";
  };
  folha({
    titulo: "Anotar vários", ok: "Anotar", foco: "textarea",
    corpo: `<label class="campo"><span>Um em cada linha, do jeito que você fala</span><textarea name="t" rows="5" maxlength="6000" placeholder="uber 22&#10;mercado 85,90 ontem&#10;farmácia 34 dia 12&#10;tênis 300 em 3x">${esc(texto)}</textarea></label><div id="vLista"></div>`,
    aoMudar: mostra,
    acao: () => {
      const bons = l.filter(x => !x.erro);
      if (!bons.length) return "Escreva pelo menos um, com o valor.";
      muda(() => bons.forEach(x => {
        if (x.tipo === "receb") D.receb.push({ id: nid(), nome: x.nome, data: x.data, prev: x.valor, real: x.valor });
        else if (x.vezes) D.contas.push({ id: nid(), nome: x.nome, valor: cent(x.valor / x.vezes), dia: +x.data.slice(8), cat: x.cat, desde: somaMes(x.data.slice(0, 7), 1), vezes: x.vezes });
        else D.gastos.push({ id: nid(), nome: x.nome, valor: x.valor, data: x.data, cat: x.cat, ...(x.imp ? { imp: true } : {}) });
      }), `${plural(bons.length, "lançamento anotado", "lançamentos anotados")}${l.length > bons.length ? `. ${plural(l.length - bons.length, "linha ficou", "linhas ficaram")} de fora.` : ""}`);
      toque();
    }
  });
}
/** Uma categoria da pessoa. "volta" recebe o nome e continua o que ela estava fazendo. */
function fCat(c, volta) {
  if (!c && D.cats.length >= C.MAXCATS) return avisa(`Dá para criar até ${C.MAXCATS}. Mude ou apague uma das suas.`);
  const cor = c ? c.cor : CORES_CAT.findIndex((_, i) => !D.cats.some(x => x.cor === i)), usa = c ? D.gastos.filter(g => g.cat === c.nome).length : 0;
  const troca = (de, para) => { D.gastos.forEach(g => { if (g.cat === de) g.cat = para; }); D.contas.forEach(x => { if (x.cat === de) x.cat = para; }); };
  folha({
    titulo: c ? "Mudar a categoria" : "Nova categoria", ok: c ? "Salvar" : "Criar", foco: c ? "" : '[name="nome"]',
    excluir: c && ["Apagar a categoria", () => muda(() => { troca(c.nome, "Outros"); delete D.tetos[c.nome]; D.cats = D.cats.filter(x => x.id !== c.id); }, usa ? `${c.nome} apagada. ${plural(usa, "gasto foi", "gastos foram")} para Outros.` : `${c.nome} apagada`)],
    corpo: campo("nome", "Nome", c ? c.nome : "", 'maxlength="12" placeholder="Pets, Beleza, Estudo"') + `<div><h3 class="sub">Desenho</h3><div class="icones" role="radiogroup" aria-label="Desenho">${ICS_CAT.map(([k, n]) => `<label style="--c:${CORES_CAT[cor]};--cf:${fundoDe(CORES_CAT[cor])}"><input type="radio" name="ic" value="${k}" aria-label="${n}" ${k === (c ? c.ic : "etiqueta") ? "checked" : ""}><span class="ic">${ico(k)}</span></label>`).join("")}</div></div>` + (c && usa ? `<p class="nota">${plural(usa, "gasto usa", "gastos usam")} esta categoria. Se você apagar, vão para Outros.</p>` : ""),
    acao: f => {
      const nome = f.nome.trim().replace(/\s+/g, " ").replace(/^./, x => x.toUpperCase());
      if (!nome) return "Dê um nome para a categoria.";
      if (!C.NOME_CAT.test(nome)) return "Use só letras e números.";
      if ([...C.BASICAS, "Metas", "Sobrou", "Tudo", "Entrada", ...D.cats.filter(x => x !== c).map(x => x.nome)].some(x => C.simples(x) === C.simples(nome))) return "Já existe uma com esse nome.";
      muda(() => {
        if (!c) return void D.cats.push({ id: nid(), nome, ic: f.ic, cor });
        if (nome !== c.nome) { troca(c.nome, nome); if (D.tetos[c.nome]) { D.tetos[nome] = D.tetos[c.nome]; delete D.tetos[c.nome]; } }
        Object.assign(c, { nome, ic: f.ic });
      }, c ? "Categoria atualizada" : `${nome} criada`);
      if (volta) { volta(nome); return false; }
    }
  });
}
/** Uma coisa que a pessoa quer comprar um dia. */
function fDesejo(x, e = {}) {
  const f1 = x && x.fipe;
  folha({
    titulo: x ? "Mudar o desejo" : "Pôr nos desejos", ok: "Salvar", foco: x ? "" : e.valor ? '[name="nome"]' : '[name="v"]',
    excluir: x && ["Tirar da lista", () => muda(() => { D.desejos = D.desejos.filter(y => y.id !== x.id); }, `${x.nome} saiu da lista`)],
    corpo: grande("v", x ? x.valor : e.valor, "Preço") + campo("nome", "O que é", x ? x.nome : e.nome, 'maxlength="40" placeholder="Tênis, fone, videogame"') + (x ? `${f1 ? `<p class="nota">Preço da tabela FIPE de ${esc(f1.ref)}. O app lê o novo sozinho, todo mês.</p>` : ""}<button type="button" class="bot leve peq larg" data-f="meta">${ico("alvo")}Juntar aos poucos: virar meta</button>` : `<p class="nota">Fica guardado na lista, com o dia em que cabe no seu dinheiro. Nada é descontado.</p>${nat && nat.lerFipe ? `<button type="button" class="bot leve peq larg" data-f="fipe">${ico("carro")}É um carro ou uma moto? Ver o preço</button>` : ""}`),
    cliques: { fipe: () => fFipe(), meta: () => fMeta(null, { nome: x.nome, alvo: x.valor, desejo: x.id }) },
    acao: f => {
      const v = valor(f.v), nome = f.nome.trim();
      if (!v) return "Digite o preço.";
      if (!nome) return "Escreva o que é.";
      if (x) muda(() => Object.assign(acha(D.desejos, x.id), { nome, valor: v }), "Desejo atualizado");
      else muda(() => D.desejos.push({ id: nid(), nome, valor: v, data: hoje() }), `${nome} está nos desejos`, tela === "desejos" ? [] : [["Ver", () => A.ir("desejos")]]);
    }
  });
}
/* ---------- tabela FIPE ---------- */
const FAMOSAS = /^(honda|yamaha|suzuki|bmw|shineray|royal enfield|fiat|vw - volkswagen|gm - chevrolet|toyota|hyundai|renault|jeep)$/i;
const nomeMarca = n => n.replace(/^(VW|GM) - /, "").replace(/\b([A-ZÀ-Ú])([A-ZÀ-Ú]{3,})\b/g, (_, a, b) => a + b.toLowerCase());
async function lerFipe(caminho) {
  const [s, corpo] = await pede(n => nat.lerFipe(n, caminho));
  if (s !== "200") throw new Error(s);
  return JSON.parse(corpo);
}
/** Escolhe tipo, marca, modelo e ano, e mostra o preço da tabela. */
function fFipe() {
  let t = "motorcycles", b = null, m = null, y = null, marcas = [], modelos = [], anos = [], x = null, vez = 0, erro = "", todas = false;
  const carrega = async (cam, por) => { const v = ++vez; erro = ""; pinta(true); try { const r = await lerFipe(cam); if (v !== vez) return; por(r); pinta(); } catch (e) { if (v !== vez) return; erro = e.message === "rede" ? "Sem internet agora." : "A tabela não respondeu."; pinta(); } };
  const lista = q => { const p = C.simples(q || "").split(" ").filter(Boolean); return modelos.filter(z => p.every(w => C.simples(z.name).includes(w))); };
  const modelosHtml = q => { const l = lista(q); return l.length ? l.slice(0, 12).map(z => `<button type="button" class="opFipe" data-f="mod" data-v="${esc(z.code)}">${esc(z.name)}</button>`).join("") + (l.length > 12 ? `<p class="nota">Mais ${l.length - 12}. Escreva mais um pedaço do nome.</p>` : "") : '<p class="nota">Nenhum com esse nome.</p>'; };
  const passo = (nome, valor1, f) => `<button type="button" class="escFipe" data-f="${f}"><span>${nome}<b>${esc(valor1)}</b></span><em>Trocar</em></button>`;
  function pinta(lendo) {
    const el = $("#fipe"), espera = lendo ? '<p class="nota lendoF" role="status">Lendo a tabela…</p>' : erro ? `<p class="nota" role="status">${erro} <button type="button" class="link" data-f="denovo">Tentar de novo</button></p>` : "";
    if (!el) return;
    let h = fichas("tipo", [["motorcycles", "Moto"], ["cars", "Carro"]], t);
    if (!b) { const f = marcas.filter(z => FAMOSAS.test(z.name)); h += espera || `<div><h3 class="sub">Marca</h3><div class="fichas">${(todas || !f.length ? marcas : f).map(z => `<button type="button" class="ficha" data-f="marca" data-v="${esc(z.code)}">${esc(nomeMarca(z.name))}</button>`).join("")}${todas || !f.length ? "" : '<button type="button" class="ficha" data-f="todas">Outra marca</button>'}</div></div>`; }
    else if (!m) h += passo("Marca", nomeMarca(b.name), "voltaB") + (espera || campo("q", "Modelo", "", 'placeholder="Escreva um pedaço do nome" autocapitalize="off"') + `<div id="mods">${modelosHtml("")}</div>`);
    else h += passo("Marca", nomeMarca(b.name), "voltaB") + passo("Modelo", m.name, "voltaM") + (anos.length ? `<div><h3 class="sub">Ano</h3>${fichas("ano", anos.slice(0, 40).map(z => [z.code, z.name.replace(/^32000/, "Zero km").replace(/ (Gasolina|Flex)$/, "")]), y ? y.code : "")}</div>` : "") + espera
      + (x && !lendo ? `<div class="promessa"><span>Preço médio no Brasil</span><b>${R(x.v)}</b><span>Tabela FIPE de ${esc(x.ref)}</span></div>${emTrabalho(x.v)}` : "");
    el.innerHTML = h;
    $("#fok").style.display = x && !lendo ? "" : "none";
  }
  const lerMarcas = () => carrega(`${t}/brands`, r => { marcas = r; }), lerModelos = () => carrega(`${t}/brands/${b.code}/models`, r => { modelos = r; }), lerAnos = () => carrega(`${t}/brands/${b.code}/models/${m.code}/years`, r => { anos = r; });
  const caminho = () => `${t}/brands/${b.code}/models/${m.code}/years/${y.code}`, lerPreco = () => carrega(caminho(), r => { const v = C.precoFipe(r.price); if (!v) throw new Error("vazio"); x = { v, ref: String(r.referenceMonth || "").trim(), ano: String(r.modelYear) }; });
  folha({
    titulo: "Preço de carro ou moto", ok: "Pôr nos desejos", corpo: '<div id="fipe" class="fipe"></div><p class="nota">É o preço médio de venda. O valor muda com o estado, os quilômetros e a cidade.</p>',
    aoMudar: f => { const e = $("#mods"); if (e && f.q !== undefined) e.innerHTML = modelosHtml(f.q); },
    cliques: {
      tipo: v => { if (v === t) return; t = v; b = m = y = x = null; marcas = []; todas = false; lerMarcas(); }, todas: () => { todas = true; pinta(); },
      marca: v => { b = marcas.find(z => z.code === v); modelos = []; lerModelos(); }, mod: v => { m = modelos.find(z => z.code === v); y = x = null; anos = []; lerAnos(); }, ano: v => { y = anos.find(z => z.code === v); x = null; lerPreco(); },
      voltaB: () => { b = m = y = x = null; pinta(); }, voltaM: () => { m = y = x = null; pinta(); }, denovo: () => (y ? lerPreco() : m ? lerAnos() : b ? lerModelos() : lerMarcas())
    },
    acao: () => {
      if (!x) return "Escolha o ano para ver o preço.";
      const nome = `${nomeMarca(b.name)} ${m.name}`.replace(/\/.*$/, "").slice(0, 32).trim() + (x.ano === "32000" ? "" : ` ${x.ano}`);
      muda(() => D.desejos.push({ id: nid(), nome, valor: x.v, data: hoje(), fipe: { id: caminho(), ref: x.ref, lido: hoje() } }), `${nome} está nos desejos`, tela === "desejos" ? [] : [["Ver", () => A.ir("desejos")]]);
    }
  });
  lerMarcas();
}
/** A tabela muda uma vez por mês. O app lê de novo os que estão nos desejos e guarda o preço de antes, para mostrar a diferença. */
async function fipeDoMes() {
  if (!nat || !nat.lerFipe) return;
  const mes = nomeMes(mesHoje()), l = D.desejos.filter(x => x.fipe && x.fipe.ref !== mes && x.fipe.lido !== hoje()).slice(0, 8);
  let mudou = false;
  for (const x of l) {
    try {
      const r = await lerFipe(x.fipe.id), v = C.precoFipe(r.price), ref = String(r.referenceMonth || "").trim(), y = acha(D.desejos, x.id);
      if (!v || !y || !y.fipe) continue;
      const f = { ...y.fipe, lido: hoje() };
      if (ref && ref !== f.ref) { Object.assign(f, { antes: y.valor, refAntes: f.ref, ref }); y.valor = v; }
      y.fipe = f; mudou = true;
    } catch (e) { return; }
  }
  if (!mudou) return;
  salvar();
  if (tela === "desejos" || tela === "inicio") { if (F) redesenhar = true; else desenha(); }
}
/** Conta que se repete todo mês, como internet ou celular. */
function fConta(c, e = {}) {
  folha({
    titulo: c ? "Editar conta fixa" : "Nova conta fixa", ok: "Salvar", foco: c || e.nome ? "" : e.valor ? '[name="nome"]' : '[name="valor"]',
    excluir: c && ["Excluir conta fixa", () => muda(() => D.contas.splice(D.contas.indexOf(c), 1), "Conta fixa excluída")],
    corpo: grande("valor", c ? c.valor : e.valor, "Valor da conta") + `<div class="duas" style="grid-template-columns:2fr 1fr">${campo("nome", "Nome", c ? c.nome : e.nome, 'maxlength="60"')}${campo("dia", "Vence dia", c ? c.dia : e.dia, 'inputmode="numeric" maxlength="2"')}</div>` + cats(c ? c.cat : e.cat || "Contas")
      + campo("vezes", "Quantas parcelas (vazio, é todo mês)", c ? c.vezes : e.vezes, 'inputmode="numeric" maxlength="3"') + liga("auto", "Débito automático", "No vencimento, o app anota o pagamento sozinho", !!(c && c.auto)) + `<p class="nota">${c && c.vezes ? `A primeira foi em ${nomeMes(c.desde)}. ` : ""}Quando pagar, marque na lista e o app anota o gasto.</p>`,
    acao: f => {
      const v = valor(f.valor), dia = +f.dia, nome = f.nome.trim(), desde = dia >= +hoje().slice(8) ? mesHoje() : somaMes(mesHoje(), 1);
      if (!v) return "Digite o valor.";
      if (!nome) return "Dê um nome para a conta.";
      if (!Number.isInteger(dia) || dia < 1 || dia > 31) return "O vencimento vai do dia 1 ao 31.";
      const vezes = f.vezes.trim() ? +f.vezes : undefined;
      if (vezes !== undefined && !(Number.isInteger(vezes) && vezes >= 2 && vezes <= 120)) return "As parcelas vão de 2 a 120. Vazio, a conta é de todo mês.";
      const base = { nome, valor: v, dia, cat: f.cat, vezes, auto: f.auto ? (c && c.auto) || hoje() : undefined }, comeca = e.desde || desde;
      if (c) muda(() => Object.assign(c, base), "Conta fixa atualizada");
      else muda(() => D.contas.push({ id: nid(), ...base, desde: comeca }), `${nome} entra a partir de ${mesDe(comeca)}`);
    }
  });
}
/** Quanto separar em cada pagamento, até completar as metas. */
function fPlano() {
  const p = C.plano(D, hoje()), l = p.passos.slice(0, 8), fim = p.passos[p.passos.length - 1];
  folha({
    titulo: "Plano das metas", ok: "Entendi",
    corpo: l.length ? `<p class="nota" style="font-size:15px">Se tudo cair como previsto, separe assim. O sinal <span class="fim">${ico("check")}</span> marca a meta que fica pronta.</p><div>${l.map(x => `<section class="passo"><h3><span>${x.data === hoje() ? "Hoje" : diaMes(x.data)}</span><small>${x.entra ? "cai " + R(x.entra) : "do que está livre"}</small></h3>
        ${x.separa.map(y => `<div class="lin"><span>${esc(nomeMeta(acha(D.metas, y.id)))}${y.pronta ? `<i class="fim" role="img" aria-label="fica pronta">${ico("check")}</i>` : ""}</span><b>${R(y.v)}</b></div>`).join("")}<div class="lin"><span>${x.separa.length ? "Fica livre" : "Fica tudo livre"}</span><b>${R(x.livre)}</b></div>${!x.entra ? `<button type="button" class="bot leve peq larg" data-a="separar">Separar agora</button>` : ""}</section>`).join("")}</div>
      <p class="nota">${p.passos.length > l.length ? `E segue assim até ${nomeMes(fim.data.slice(0, 7))}. ` : ""}${D.limite || D.contas.length ? `Todo mês ficam de fora ${[D.limite ? R(D.limite) + " para os gastos" : "", D.contas.length ? "as contas fixas" : ""].filter(Boolean).join(" e ")}. ` : ""}O plano se ajusta sozinho quando você marca o que caiu ou muda a ordem das metas.</p>`
      : `<p class="nota" style="font-size:15px">Lance um recebimento ou o seu salário, e o app monta o plano.</p>`,
    acao: () => {}
  });
}
function fGasto(g) {
  folha({
    titulo: "Editar gasto", ok: "Salvar", excluir: ["Excluir gasto", () => muda(() => tiraGasto(g.id), "Gasto excluído")],
    corpo: grande("valor", g.valor, "Valor") + cats(g.cat) + campo("nome", "O que foi", g.nome, 'maxlength="60"') + campo("data", "Data", g.data, 'type="date"') + (g.conta ? `<p class="nota">Pagamento da conta fixa de ${mesDe(g.cm)}.</p>` : liga("imp", "Foi por impulso", "Não estava planejado", g.imp) + `<button type="button" class="bot leve larg" data-f="rachar">${ico("pessoas")}Rachar com alguém</button>`),
    cliques: { rachar: () => fRachar(g.id) },
    acao: f => {
      const v = valor(f.valor);
      if (!v) return "Digite o valor.";
      if (!C.ehData(f.data)) return "Escolha a data.";
      muda(() => { Object.assign(g, { nome: f.nome.trim() || f.cat, valor: v, data: f.data, cat: f.cat }); if (f.imp) g.imp = true; else delete g.imp; }, "Gasto atualizado");
    }
  });
}
function fReceb(r, outro) {
  const ok = r.real != null;
  folha({
    titulo: outro ? "Quanto caiu?" : "Editar recebimento", ok: "Salvar", foco: outro ? '[name="real"]' : "",
    excluir: outro ? null : ["Excluir recebimento", () => muda(() => D.receb.splice(D.receb.indexOf(r), 1), "Recebimento excluído")],
    corpo: outro ? grande("real", null, "Quanto caiu") + `<p class="nota" style="text-align:center">O previsto era ${Rv(r.prev)}.</p>`
      : campo("nome", "De onde vem", r.nome, 'maxlength="60"') + `<div class="duas">${campoDin("prev", "Previsto", r.prev)}${campo("data", "Data", r.data, 'type="date"')}</div>` + liga("caiu", "Já caiu na conta", "", ok) + `<div id="cReal">${campoDin("real", "Quanto caiu", ok ? r.real : null)}</div>`,
    aoMudar: outro ? null : f => { $("#cReal").style.display = f.caiu ? "" : "none"; },
    acao: f => {
      const real = valor(f.real);
      if (outro) { if (real == null) return "Digite quanto caiu."; muda(() => { r.real = real; }, "Valor atualizado"); return; }
      const prev = valor(f.prev);
      if (!f.nome.trim()) return "Escreva de onde vem.";
      if (prev == null) return "Digite o valor previsto.";
      if (!C.ehData(f.data)) return "Escolha a data.";
      muda(() => Object.assign(r, { nome: f.nome.trim(), prev, data: f.data, real: f.caiu ? (real == null ? prev : real) : null }), "Recebimento atualizado");
    }
  });
}
function mexeMeta(m, v) {
  m.guardado = Math.max(0, cent(m.guardado + v));
  m.hist.push({ d: hoje(), v });
  if (m.hist.length > 600) m.hist.shift();
}
function fSeparar() {
  const livre = C.totais(D).livre, deixar = Math.min(C.deixar(D, mesHoje()), Math.max(0, livre)), sug = C.sugestao(D, livre, deixar).map(x => ({ ...x, nome: nomeMeta(acha(D.metas, x.id)) })), dev = soma(C.habitosDevidos(D, hoje()), x => x.v);
  if (!sug.length) return avisa("Suas metas já estão completas");
  const total = f => soma(sug, x => valor(f["m_" + x.id]) || 0);
  folha({
    titulo: "Separar para as metas", ok: "Separar",
    corpo: `<p class="nota" style="font-size:15px">Você tem <b>${Rv(livre)}</b> livre.${deixar ? ` Deixei ${Rv(deixar)} para ${[deixar > dev ? "os gastos do mês" : "", deixar > dev && D.contas.length ? "as contas" : "", dev ? "o que você guarda todo mês" : ""].filter(Boolean).join(", ").replace(/, ([^,]*)$/, " e $1")}.` : ""} Mude o que quiser.</p>
      <div>${sug.map(x => `<div class="divide"><span>${esc(x.nome)}<small>faltam ${Rv(x.falta)}</small></span><label class="campo">${din("m_" + x.id, x.v || null, "Guardar em " + x.nome)}</label></div>`).join("")}</div>
      <div class="resta"><span>Sobra livre</span><span id="sobra"></span></div>`,
    aoMudar: f => { const s = cent(livre - total(f)); $("#sobra").textContent = Rv(s); $(".resta").classList.toggle("neg", s < 0); $("#fok").textContent = total(f) ? "Separar " + Rv(total(f)) : "Separar"; },
    acao: f => {
      const t = total(f);
      if (!t) return "Digite quanto separar em pelo menos uma meta.";
      if (t > livre) return `Passou ${Rv(cent(t - livre))} do que você tem livre.`;
      const demais = sug.find(x => (valor(f["m_" + x.id]) || 0) > x.falta);
      if (demais) return `Em ${demais.nome}, faltam só ${Rv(demais.falta)}.`;
      const resto = cent(livre - t - deixar); // depois das metas, das contas e dos gastos do mês
      muda(() => sug.forEach(x => { const v = valor(f["m_" + x.id]); if (v) guardaNa(acha(D.metas, x.id), v); }), `${R(t)} separados. ${resto >= 50 ? `Sobraram ${R(resto)}.` : "Agora faça a transferência no banco."}`, resto >= 50 ? [["Ver opções", () => { D.ui.sobra = sobraV = resto; salvar(); A.ir("sobra"); }]] : []);
      toque();
    }
  });
}
function fGuardar(m, tirar, quanto) {
  const livre = C.totais(D).livre, falta = faltaMeta(m);
  folha({
    titulo: nomeMeta(m), ok: tirar ? "Tirar" : "Guardar", foco: '[name="v"]',
    corpo: abas([["", "Guardar"], ["1", "Tirar"]], tirar ? "1" : "", 'data-f="modo" data-v') + grande("v", tirar ? null : Math.max(0, Math.min(falta || (quanto ? Infinity : 0), livre, quanto || Infinity)) || null, tirar ? "Quanto tirar" : "Quanto guardar ou pagar")
      + `<p class="nota" style="text-align:center">${tirar ? `Tem ${Rv(m.guardado)} nesta meta. O que você tirar volta para o livre.` : `${m.alvo ? `Faltam ${Rv(falta)}. ` : ""}Você tem ${Rv(livre)} livre.${m.onde ? ` Este dinheiro fica ${C.ONDE[m.onde][2]}.` : ""}`}</p>` + (tirar ? "" : m.hab ? "" : `<button type="button" class="link larg" data-f="todoMes">${ico("habito")}Guardar todo mês</button>`),
    cliques: { modo: v => fGuardar(m, !!v), todoMes: () => fHabito(m) },
    acao: f => {
      const v = valor(f.v), id = m.id;
      if (!v) return "Digite o valor.";
      if (tirar) { if (v > m.guardado) return `Nesta meta tem só ${Rv(m.guardado)}.`; muda(() => mexeMeta(m, -v), `${R(v)} voltaram para o livre`); return; }
      if (v > livre) return `Você só tem ${Rv(livre)} livre. Marque antes o que já caiu.`;
      if (m.alvo && v > falta) return `Para completar faltam só ${Rv(falta)}.`;
      muda(() => guardaNa(m, v), v === falta ? `${nomeMeta(m)}: meta completa!` : `${R(v)} em ${nomeMeta(m)}`);
      toque();
      if (C.virouCostume(D, acha(D.metas, id), hoje())) { fConvite(acha(D.metas, id)); return false; }
    }
  });
}
const icones = atual => `<div class="icones" role="radiogroup" aria-label="Ícone">${Object.entries(ICONES).map(([k, [n, cor, , nome]]) => `<label style="--c:${cor};--cf:${fundoDe(cor)}"><input type="radio" name="icone" value="${k}" aria-label="${nome}" ${k === atual ? "checked" : ""}><span class="ic">${ico(n)}</span></label>`).join("")}</div>`;
function fMeta(m, e = {}) {
  const i = m ? D.metas.indexOf(m) : -1, partes = m ? C.partesDe(m) : null;
  let auto = iconePeloNome(m ? m.nome : e.nome || ""); // o ícone acompanha o nome, até a pessoa escolher outro
  folha({
    titulo: m ? "Editar meta" : "Nova meta", ok: "Salvar", foco: m ? "" : '[name="nome"]',
    excluir: m && ["Excluir meta", () => fExcluirMeta(m)],
    corpo: campo("nome", "Nome", m ? m.nome : e.nome, 'maxlength="60"') + `<div class="duas">${campoDin("alvo", "Quanto juntar (se souber)", m ? m.alvo || null : e.alvo)}${campo("ate", "Até quando (se quiser)", m && m.ate, 'type="date"')}</div>`
      + icones(m && ICONES[m.icone] ? m.icone : auto) + (m ? `<div class="duas">${campoDin("g", "Já guardado ou pago", m.guardado)}${campoOnde(m.onde)}</div>` : "")
      + `<div>${liga("segredo", "Meta surpresa", "Com o olho fechado, o nome também some", m && m.segredo)}${D.sal.fgts ? liga("fgts", "Contar o meu FGTS", `Hoje são ${R(C.fgtsEm(D, hoje()))}. Só para comprar casa, com 3 anos de carteira`, m && m.fgts) : ""}</div>`
      + (m && !m.feita ? `<button type="button" class="bot leve peq larg" data-f="habito">${ico("habito")}${m.hab ? "Mudar o hábito" : "Guardar todo mês"}</button>${m.onde && C.resta(m) ? `<button type="button" class="bot leve peq larg" data-f="rendeu">${ico("sobe")}Quanto tem hoje?</button>` : ""}` : "")
      + (m && !m.feita && m.alvo ? `<button type="button" class="bot leve peq larg" data-a="partes" data-id="${esc(m.id)}">${partes.n ? `Ver as ${partes.n} partes` : "Dividir em partes"}</button>` : "")
      + (m && !m.feita && D.metas.length > 1 ? `<div class="lado"><button type="button" class="bot leve peq" data-f="mover" data-v="-1" ${i ? "" : "disabled"}>${ico("cima")}Subir</button><button type="button" class="bot leve peq" data-f="mover" data-v="1" ${i < D.metas.length - 1 ? "" : "disabled"}>${ico("baixo")}Descer</button></div>` : "")
      + (m && m.feita ? `<button type="button" class="bot leve peq larg" data-f="reabrir">Voltar para as metas abertas</button>` : "")
      + (m && m.hist.length ? `<div><h3 style="font-size:15px;font-weight:600">Últimos movimentos</h3>${m.hist.slice(-5).reverse().map(h => `<div class="lin"><span>${curto(h.d)}</span><b class="${h.v < 0 ? "menos-v" : "mais-v"}">${h.v < 0 ? "−" : "+"} ${fmt(Math.abs(h.v))}</b></div>`).join("")}</div>` : ""),
    cliques: {
      mover: v => { const j = i + +v; muda(() => { D.metas.splice(j, 0, D.metas.splice(i, 1)[0]); }); fMeta(m); },
      reabrir: () => { fecha(); muda(() => { m.feita = false; delete m.fim; }, "Meta reaberta"); },
      habito: () => fHabito(m),
      rendeu: () => fRendeu(m)
    },
    aoMudar: f => {
      const novo = iconePeloNome(f.nome);
      if (f.icone === auto && novo !== auto) $(`.icones [value="${novo}"]`).checked = true;
      auto = novo;
    },
    acao: f => {
      const alvo = valor(f.alvo), nome = f.nome.trim(), g = m ? valor(f.g) || 0 : 0, icone = f.icone === iconePeloNome(nome) ? undefined : f.icone;
      if (!nome) return "Dê um nome para a meta.";
      if (!alvo && partes && partes.n) return "Com partes, a meta precisa de um valor.";
      if (f.ate && !C.ehData(f.ate)) return "Confira a data.";
      if (alvo && m && partes.total > alvo) return `As partes somam ${Rv(partes.total)}. Diminua uma delas antes.`;
      const base = { nome, alvo: alvo || 0, ate: f.ate || null, segredo: !!f.segredo, icone };
      const salva = x => { Object.assign(x, base); if (f.fgts && alvo) soUmaFgts(x); else delete x.fgts; if (m) poeOnde(x, f.onde); };
      if (!m) { muda(() => { if (e.desejo) D.desejos = D.desejos.filter(y => y.id !== e.desejo); const x = { id: nid(), guardado: 0, feita: false, hist: [] }; D.metas.push(x); salva(x); }, "Meta criada"); if (e.hab) { fHabito(D.metas[D.metas.length - 1]); return false; } return; }
      muda(() => { const dif = cent(g - m.guardado); salva(m); if (dif) mexeMeta(m, dif); }, "Meta atualizada");
    }
  });
}
const nomeParte = (m, i) => (D.ui.oculto && m.segredo ? "Parte " + (m.itens.indexOf(i) + 1) : i.nome);
/** O que vai ser pago com a meta, como salão, buffet e roupas no casamento. */
function fPartes(m, nota) {
  const t = C.partesDe(m), l = [...(m.itens || [])].sort((a, b) => (a.pago != null) - (b.pago != null)), tem = new Set(l.map(i => i.nome.toLowerCase()));
  const ideias = (IDEIAS[chaveIcone(m)] || []).filter(n => !tem.has(n.toLowerCase())), item = id => acha(m.itens, id);
  folha({
    titulo: nomeMeta(m), ok: "Adicionar parte",
    corpo: (nota ? `<div class="feito" role="status">${ico("check")}<span>${esc(nota)}</span></div>` : "")
      + (l.length ? `<div class="contagem"><div><small>Já pago</small><b class="num">${R(t.pago)}</b></div><div><small>Falta pagar</small><b class="num">${R(t.falta)}</b></div></div>
        <div>${l.map(i => { const ok = i.pago != null, n = esc(nomeParte(m, i)); return `<div class="item"><button type="button" class="marca" role="checkbox" aria-checked="${ok}" aria-label="Paguei: ${n}" data-f="paga" data-v="${esc(i.id)}"><i>${ico("check")}</i></button><button type="button" class="meio" data-f="edita" data-v="${esc(i.id)}"><b>${n}</b>${ok ? `<small>paga em ${diaMes(i.quando)}</small>` : ""}</button><div class="dir"><b>${R(ok ? i.pago : i.valor)}</b></div></div>`; }).join("")}</div>`
        : `<p class="nota" style="font-size:15px">Divida a meta no que você vai pagar. Quando pagar, marque aqui e o app desconta do que já separou.</p>`)
      + (ideias.length ? `<div class="fichas">${ideias.map(n => `<button type="button" class="ficha" data-f="ideia" data-v="${n}">${ico("mais")}${n}</button>`).join("")}</div>` : "")
      + (l.length && t.sobra > 0 ? `<p class="nota">Da meta de ${R(m.alvo)}, ${R(t.sobra)} ainda estão sem destino.</p>` : ""),
    cliques: {
      ideia: n => fParte(m, null, n), edita: id => fParte(m, item(id)),
      paga: id => { const i = item(id); if (i.pago == null) return fPagar(m, i); muda(() => C.desfazParte(m, i, hoje())); fPartes(m, nomeParte(m, i) + " voltou para pagar"); }
    },
    acao: () => { fParte(m); return false; }
  });
}
function fParte(m, i, nome) {
  const pago = i && i.pago != null, volta = nota => fPartes(m, nota);
  folha({
    titulo: i ? nomeParte(m, i) : "Nova parte", ok: "Salvar", foco: pago ? "" : nome || i ? '[name="v"]' : '[name="nome"]', volta: () => volta(),
    excluir: i && !pago && ["Excluir parte", () => { muda(() => { m.itens.splice(m.itens.indexOf(i), 1); if (!m.itens.length) delete m.itens; }); volta("Parte excluída"); }],
    corpo: pago ? `<p class="nota" style="font-size:15px">Paga em ${diaMes(i.quando)}: ${R(i.pago)}. Para mudar o valor, desmarque o pagamento na lista.</p>` + campo("nome", "Nome", i.nome, 'maxlength="60"')
      : campo("nome", "O que é", i ? i.nome : nome, 'maxlength="60"') + campoDin("v", "Quanto custa", i ? i.valor : null),
    acao: f => {
      const n = f.nome.trim(), v = pago ? i.valor : valor(f.v), antes = m.alvo;
      if (!n) return "Dê um nome para a parte.";
      if (!v) return "Digite quanto custa.";
      muda(() => {
        if (i) Object.assign(i, { nome: n, valor: v });
        else (m.itens = m.itens || []).push({ id: nid(), nome: n, valor: v, pago: null, quando: null, extra: 0 });
        C.acertaAlvo(m);
      });
      volta(m.alvo > antes ? `As partes passaram da meta. Ela subiu para ${R(m.alvo)}.` : n + (i ? " atualizada" : " entrou na lista"));
      return false;
    }
  });
}
function fPagar(m, i) {
  folha({
    titulo: "Pagar " + nomeParte(m, i), ok: "Paguei", volta: () => fPartes(m),
    corpo: grande("v", i.valor, "Quanto pagou") + `<p class="nota" id="deonde" style="text-align:center"></p>` + campo("data", "Data", hoje(), 'type="date"'),
    aoMudar: f => {
      const v = valor(f.v) || 0, s = Math.min(v, C.naConta(m)), resto = cent(v - s);
      $("#deonde").textContent = v ? "Sai " + [s ? `${Rv(s)} do que já separou` : "", resto ? `${Rv(resto)} do livre` : ""].filter(Boolean).join(" e ") + "." : "";
    },
    acao: f => {
      const v = valor(f.v);
      if (!v) return "Digite quanto pagou.";
      if (!C.ehData(f.data)) return "Escolha a data.";
      muda(() => C.pagarParte(m, i, v, f.data));
      toque();
      fPartes(m, `Pagamento anotado: ${nomeParte(m, i)}, ${R(v)}`);
      return false;
    }
  });
}
function fExcluirMeta(m) {
  folha({
    titulo: "Excluir " + m.nome + "?", ok: "Excluir meta", perigo: true,
    corpo: `<p>${m.guardado ? `Os ${Rv(m.guardado)} que estão nela voltam para o dinheiro livre. Se você já pagou ou usou esse valor, toque em Concluir em vez de excluir.` : "Ela some da lista."}</p>${m.guardado && !m.feita ? `<button type="button" class="bot leve larg" data-f="concluir">Concluir a meta</button>` : ""}`,
    cliques: { concluir: () => { fecha(); A.concluir(m.id); } },
    acao: () => { muda(() => D.metas.splice(D.metas.indexOf(m), 1), "Meta excluída"); }
  });
}
function fDia(d) {
  const m = d.slice(0, 7), dia = d.slice(8), x = dadosMes(m), v = x.dias[dia] || { t: pincel, h: D.sal.jornada[dataDe(d).getDay()] }, fer = C.feriados(+m.slice(0, 4))[d];
  const abre = t => folha({
    titulo: diaMes(d), ok: "Salvar",
    excluir: x.dias[dia] && ["Desmarcar o dia", () => { mes = m; muda(() => C.mudaRegra(D, () => { delete garante(m).dias[dia]; }), "Dia desmarcado"); }],
    corpo: `<p class="nota">${DIAS[dataDe(d).getDay()]}${fer ? ", " + fer : ""}</p>` + abas([["100", "100%"], ["70", "70%"]], String(t), 'data-f="tipo" data-v') + campo("h", "Quantas horas a " + t + "%", fmtHoras(v.h), 'inputmode="decimal"'),
    cliques: { tipo: n => { const l = valor(dadosFolha().h); if (l != null) v.h = l; abre(+n); } },
    acao: f => { const h = valor(f.h); if (!h || h > 24) return "Digite as horas, como 8,5."; mes = m; muda(() => C.mudaRegra(D, () => { garante(m).dias[dia] = { t, h }; }), "Dia atualizado"); }
  });
  abre(v.t);
}
/** O próximo quinto dia útil, a partir de hoje. */
const proxQuinto = () => { const d = C.quintoUtil(mesHoje()); return d >= hoje() ? d : C.quintoUtil(somaMes(mesHoje(), 1)); };
function fSalario() {
  const s = D.sal;
  folha({
    titulo: "Meu salário e jornada", ok: "Salvar",
    corpo: `<div class="duas">${campoDin("bruto", "Salário bruto", s.bruto || null)}${campo("divisor", "Horas por mês", s.divisor, 'inputmode="numeric"')}</div>
      <div><p class="nota" style="font-size:14px;margin-bottom:8px">Horas de trabalho em cada dia, sem o almoço. O calendário usa estes números.</p><div class="semana">${["dom", "seg", "ter", "qua", "qui", "sex", "sáb"].map((n, i) => `<label>${n}<input name="j${i}" inputmode="decimal" value="${fmtHoras(s.jornada[i])}" autocomplete="off"></label>`).join("")}</div></div>
      <div>${liga("uteis", "Pagamento no quinto dia útil", `O próximo é em ${diaMes(proxQuinto())}. Sábado conta, domingo e feriado não`, s.uteis)}${liga("antes", "Se cair no fim de semana, vem antes", "No sábado, no domingo ou no feriado, vale o dia útil anterior", s.antes)}</div>
      <div class="duas">${campo("fecha", "A folha fecha no dia", s.fecha || 31, 'inputmode="numeric"')}${campo("diaA", "Dia do adiantamento", s.diaA, 'inputmode="numeric"')}</div><p class="nota">As horas feitas depois desse dia caem no pagamento seguinte. Se fecha no fim do mês, ponha 31.</p>
      <div id="cDiaR">${campo("diaR", "Dia do pagamento", s.diaR, 'inputmode="numeric"')}</div>
      ${campoDin("outros", "Outros descontos todo mês", s.outros || null)}
      <div>${s.divisor > 200 ? liga("lei", "Hora extra pela jornada nova", "O salário dividido por 210 horas desde 16/12/2026, e por 200 a partir de 16/12/2027", s.lei) : ""}${liga("vt", "Vale-transporte", "Desconta 6% do salário", s.vt)}${liga("dsr", "Somar o descanso (DSR) das extras", "Veja no holerite se a empresa paga", s.dsr)}${liga("auto", "Lançar o salário sozinho", "Quando vira o mês, entra nos recebimentos", s.auto)}</div>`,
    aoMudar: f => { $("#cDiaR").style.display = f.uteis ? "none" : ""; },
    acao: f => {
      const bruto = valor(f.bruto), div = +f.divisor, a = +f.diaA, r = +f.diaR, fe = +f.fecha, j = [0, 1, 2, 3, 4, 5, 6].map(i => valor(f["j" + i]) || 0), dia = n => Number.isInteger(n) && n >= 1 && n <= 31;
      if (!bruto) return "Digite o salário bruto.";
      if (!(div >= 30 && div <= 300)) return "As horas por mês costumam ser 220, 200 ou 180.";
      if (j.some(h => h > 24)) return "Um dia tem no máximo 24 horas.";
      if (!dia(a) || !dia(r) || !dia(fe)) return "Os dias vão de 1 a 31.";
      muda(() => { const antes = { ...s }; C.mudaRegra(D, () => Object.assign(s, { bruto, divisor: div, jornada: j, diaA: a, diaR: r, fecha: fe > 28 ? 0 : fe, uteis: !!f.uteis, antes: !!f.antes, outros: valor(f.outros) || 0, vt: !!f.vt, dsr: !!f.dsr, auto: !!f.auto, lei: s.divisor > 200 ? !!f.lei : s.lei })); C.acertaDatas(D, antes); }, "Salário atualizado");
    }
  });
}
/** Em que dia a folha fecha, e em qual pagamento as horas dela caem. */
function fQuandoCai() {
  let dep = D.sal.depois;
  const com = f => { const n = +f.fecha; return Number.isInteger(n) && n >= 1 && n <= 31 ? { ...D, sal: { ...D.sal, fecha: n > 28 ? 0 : n } } : null; };
  const diz = (S, d) => { const X = { ...S, sal: { ...S.sal, depois: d } }, fo = somaMes(mes, d ? 1 : 0), p = C.periodo(X, fo); return `${diaMes(p.de)} a ${diaMes(p.ate)}: cai em ${diaMes(C.folha(X, fo).dataR)}`; };
  folha({
    titulo: "Quando a folha fecha", ok: "Salvar",
    corpo: `<p class="nota" style="font-size:15px">Olhe no holerite até que dia a empresa conta as horas extras de cada pagamento.</p>${campo("fecha", "A folha fecha no dia", D.sal.fecha || 31, 'inputmode="numeric"')}<p class="nota">Se fecha no fim do mês, ponha 31.</p>${[[false, "Cai no pagamento seguinte"], [true, "Cai um mês depois"]].map(([v, t]) => `<button type="button" class="opcao" data-f="cai" data-v="${v ? 1 : ""}" aria-pressed="${v === dep}"><span><b>${t}</b><small id="cai${v ? 1 : 0}"></small></span><i>${ico("check")}</i></button>`).join("")}`,
    aoMudar: f => { const S = com(f); [false, true].forEach(v => { $("#cai" + (v ? 1 : 0)).textContent = S ? diz(S, v) : ""; }); },
    cliques: { cai: v => { dep = !!v; aperta("cai", v || ""); } },
    acao: f => {
      const S = com(f);
      if (!S) return "Os dias vão de 1 a 31.";
      if (dep === D.sal.depois && S.sal.fecha === D.sal.fecha) return;
      muda(() => { C.mudaRegra(D, () => { D.sal.fecha = S.sal.fecha; }); if (dep !== D.sal.depois) C.mudaDepois(D, dep); }, `Dias de ${diz({ ...S }, dep)}`);
    }
  });
}
function fFerias(ini, dias = 30) {
  if (typeof ini !== "string" || !ini) { ini = C.somaDias(hoje(), 30); while (dataDe(ini).getDay() !== 1) ini = C.somaDias(ini, 1); } // uma segunda-feira, com o mês de aviso
  const calcula = f => (C.ehData(f.ini) && f.ini >= hoje() ? C.ferias(D, f.ini, dias) : null), l = linha;
  folha({
    titulo: "Calcular férias", ok: "Lançar nos recebimentos",
    corpo: campo("ini", "Primeiro dia de férias", ini, 'type="date"') + abas([[30, "30 dias"], [20, "20"], [15, "15"], [10, "10"]], dias, 'data-f="dias" data-v') + `<div id="conta-ferias"></div>`,
    cliques: { dias: d => fFerias(dadosFolha().ini, +d) },
    aoMudar: f => {
      const x = calcula(f);
      $("#conta-ferias").innerHTML = !x ? "" : l("Um terço das férias", x.terco) + (x.media ? l("Média das horas extras", cent(x.aMais - x.terco)) : "") + l("Descontos a mais", x.desconto, "menos") + l("A mais no bolso", x.liquido, "total")
        + `<p class="nota" style="margin-top:10px">Cai até ${diaMes(x.data)}. O salário dos ${dias} dias vem adiantado junto, então o pagamento seguinte vem menor. Volta em ${diaMes(x.volta)}.</p>`;
    },
    acao: f => {
      const x = calcula(f);
      if (!x) return "Escolha uma data daqui para a frente.";
      muda(() => lancaRef("fer-" + f.ini, "Férias (um terço a mais)", x.data, x.liquido), "Férias nos recebimentos");
      toque();
    }
  });
}
function fFgts() {
  const g = D.sal.fgts;
  folha({
    titulo: "Saldo do FGTS", ok: "Salvar", foco: '[name="v"]',
    excluir: g && ["Tirar o FGTS do app", () => muda(() => { D.sal.fgts = null; D.metas.forEach(m => { delete m.fgts; }); }, "FGTS tirado do app")],
    corpo: grande("v", g ? C.fgtsEm(D, hoje()) : null, "Saldo do FGTS") + `<p class="nota" style="text-align:center">É o total que aparece no app FGTS, da Caixa. O app soma 8% de cada salário daqui para a frente.</p>`,
    acao: f => { const v = valor(f.v); if (v == null) return "Digite o saldo."; muda(() => { D.sal.fgts = { saldo: v, em: hoje() }; }, "Saldo do FGTS salvo"); }
  });
}
function fAdmissao() {
  folha({
    titulo: "Quando entrei na empresa", ok: "Salvar",
    corpo: campo("d", "Data da carteira", D.sal.admissao, 'type="date"') + `<p class="nota">No primeiro ano, o 13º conta só os meses com 15 dias ou mais de trabalho.</p>`,
    acao: f => {
      if (f.d && (!C.ehData(f.d) || f.d > hoje())) return "Confira a data.";
      muda(() => { D.sal.admissao = f.d || null; }, f.d ? "Data salva" : "Data tirada");
    }
  });
}
function fTabela() {
  const a = +hoje().slice(0, 4), t = D.tabela || [a + 1, a].map(x => C.tabelaDe(D, x)).find(x => x.ano > C.TABELA.ano) || C.TABELA, nomes = ["7,5% até", "9% até", "12% até", "14% até (teto)"];
  folha({
    titulo: "Tabela do INSS", ok: "Salvar",
    corpo: `<p class="nota" style="font-size:15px">${D.tabela ? "Esta é a que você digitou." : t.auto ? `O app montou sozinho a de ${t.ano}, pela regra da lei: o salário mínimo e a inflação (INPC). ${t.previa ? "É uma prévia: o número final entra sozinho em janeiro." : "Os índices do ano já saíram."}` : "A de cada ano entra sozinha, pelo salário mínimo e pela inflação."} Se o holerite vier diferente, mude aqui.</p>${campo("ano", "Ano", t.ano, 'inputmode="numeric"')}<div class="duas">${t.inss.map((v, i) => campoDin("f" + i, nomes[i], v)).join("")}</div>
      ${D.tabela ? `<button type="button" class="bot leve peq larg" data-f="padrao">Voltar para a automática</button>` : ""}<p class="nota">O Imposto de Renda usa as regras de ${C.IR.ano}.</p>`,
    cliques: { padrao: () => { fecha(); muda(() => { D.tabela = null; }, "Tabela automática de volta"); } },
    acao: f => {
      const ano = +f.ano, l = [0, 1, 2, 3].map(i => valor(f["f" + i]));
      if (!(ano >= 2026 && ano <= 2100)) return "Confira o ano.";
      if (l.some((v, i) => !v || (i && v <= l[i - 1]))) return "Cada limite precisa ser maior que o anterior.";
      muda(() => { const x = { ...D, tabela: null }, y = C.tabelaDe(x, ano); D.tabela = y.ano === ano && l.every((v, i) => v === y.inss[i]) ? null : { ano, inss: l }; }, "Tabela atualizada");
    }
  });
}
/** Um preço em dias de trabalho: "2,2 dias normais, ou 1,6 a 100%". */
function emTrabalho(v) {
  const x = C.trabalho(D, v, hoje()), q = n => (n < 0.95 ? "menos de 1 dia" : plural(+(n < 10 ? n.toFixed(1) : Math.round(n)), "dia", "dias").replace(".", ","));
  return x && v >= x.um * 0.4 ? `<div class="suor">${ico("ponto")}<span>Custa <b>${q(x.dias)}</b> normais de trabalho${x.dias100 && x.dias100 < x.dias * 0.95 ? `, ou <b>${q(x.dias100).replace(/ dias?$/, "")}</b> a 100%` : ""}.</span></div>` : "";
}
/** Antes de gastar: dá para comprar? O que muda nas metas? */
const VEZES = [[1, "À vista"], [2, "2x"], [3, "3x"], [6, "6x"], [10, "10x"], [12, "12x"]];
function fPosso(e = {}) {
  let vezes = e.vezes || 1, vai = "";
  const conta = f => {
    const v = valor(f.v), alvo = $("#res"), ok = $("#fok");
    ok.style.display = v ? "" : "none";
    if (!v) { $("#desP").style.display = "none"; alvo.innerHTML = `<p class="nota" style="text-align:center">Digite o preço para ver se dá e qual meta atrasa.</p>`; return; }
    const r = C.posso(D, v, vezes, hoje()), lim = cent(r.folga - v);
    const [cara, tt, sub] = vezes > 1
      ? r.cabe ? ["sim", `A parcela de ${R(r.parcela)} cabe`, `Sobram ${R(cent(r.sobraMes - r.parcela))} do salário por mês, depois das contas e dos gastos.`]
        : ["nao", r.sobraMes == null ? "Falta o seu salário" : `A parcela de ${R(r.parcela)} não cabe`, r.sobraMes == null ? "Coloque em Ajustes para o app fazer esta conta." : `Do salário, sobram ${R(Math.max(0, r.sobraMes))} por mês depois das contas e dos gastos.`]
      : r.cabe ? ["sim", "Dá para comprar hoje", `Ainda sobram ${R(lim)} livres, fora as contas e os gastos do mês.`]
        : r.aperta ? ["quase", "Dá, mas aperta", `Tira ${R(-lim)} do que estava reservado para as contas e os gastos do mês.${r.quando ? ` Sem apertar, em ${diaMes(r.quando)}.` : ""}`]
          : ["nao", "Hoje ainda não", r.quando ? `Pelo previsto, dá em ${quandoFica(r.quando)}. Hoje você tem ${R(r.livre)} livre.` : `Pelo previsto, não cabe nos próximos 12 meses. Hoje você tem ${R(r.livre)} livre.`];
    vai = cara === "nao" ? "meta" : "comprei";
    $("#desP").style.display = e.desejo ? "none" : "";
    ok.textContent = vai === "meta" ? "Criar uma meta para isso" : vezes > 1 ? `Comprei, anotar em ${vezes}x` : "Comprei, anotar o gasto";
    alvo.innerHTML = `<div class="veredito ${cara}" role="status">${ico(cara === "sim" ? "check" : cara === "quase" ? "info" : "x")}<div><b>${tt}</b><span>${sub}</span></div></div>`
      + (cara === "nao" ? "" : r.metas.length ? `<div><h3 class="sub">${r.metas.length > 1 ? "Estas metas atrasam" : "Esta meta atrasa"}</h3>${r.metas.map(x => { const m = acha(D.metas, x.id); return `<div class="item">${icMeta(m)}<span class="meio"><b>${esc(nomeMeta(m))}</b><small>de ${quandoFica(x.antes)} para ${x.depois ? quandoFica(x.depois) : "sem data prevista"}</small></span></div>`; }).join("")}</div>`
        : metasAbertas().length ? `<p class="nota" style="text-align:center">Nenhuma meta muda de data.</p>` : "") + emTrabalho(v)
      + (vezes > 1 ? `<button type="button" class="link larg" data-f="vista">${ico("balanca")}Comparar com pagar à vista</button>` : "");
  };
  folha({
    titulo: "Posso comprar?", ok: "Comprei, anotar", foco: e.v ? "" : '[name="v"]',
    corpo: grande("v", e.v, "Preço") + abas(VEZES, vezes, 'data-f="vezes" data-v', "vezes") + `<div id="res"></div><button type="button" class="link larg" id="desP" data-f="deseja">Pôr nos desejos e decidir depois</button>`,
    cliques: { deseja: () => fDesejo(null, { valor: valor(dadosFolha().v), nome: e.nome }), vista: () => { const v = valor(dadosFolha().v); fVista({ v, p: cent(v / vezes), n: vezes }); }, vezes: n => { vezes = +n; $$('[data-f="vezes"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.v === n)); conta(dadosFolha()); } },
    aoMudar: conta,
    acao: f => {
      const v = valor(f.v);
      if (!v) return "Digite o preço.";
      fecha();
      if (vai === "meta") fMeta(null, { alvo: v, nome: e.nome });
      else fNovo({ valor: v, cat: "Compras", nome: e.nome, pronto: true, desejo: e.desejo, ...(vezes > 1 ? { modo: "par", vezes } : {}) });
      return false;
    }
  });
}

/* ---------- guardar todo mês ---------- */
const comHabito = () => D.metas.filter(m => m.hab && !m.feita);
const jaFoi = h => soma(Object.values(h.feitos), v => v);
const DEQUE = { r: "do pagamento", a: "do adiantamento", ra: "de cada pagamento" };
const textoHabito = h => `${h.v ? R(h.v) : h.pct + "%"} ${h.v && h.dia === "ra" ? "em cada um" : DEQUE[h.dia]}${h.ate ? ", até " + nomeMes(h.ate) : ""}`;
/** Marca a opção tocada em um grupo de botões da janela. */
const aperta = (f, v) => $$(`[data-f="${f}"]`, $("#folha")).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v));
const fichas = (f, lista, atual) => `<div class="fichas">${lista.map(([v, t]) => `<button type="button" class="ficha" data-f="${f}" data-v="${esc(v)}" aria-pressed="${v === atual}">${esc(t)}</button>`).join("")}</div>`;
const opcaoMeta = m => `<button type="button" class="opcao" data-f="meta" data-v="${esc(m.id)}">${icMeta(m)}<span><b>${esc(nomeMeta(m))}</b><small>${m.alvo ? `faltam ${R(faltaMeta(m))}` : `${R(m.guardado)} guardados`}</small></span></button>`;
/** Guarda na meta. Se o hábito dela estava esperando, já conta como feito. */
function guardaNa(m, v) {
  const x = C.habitosDevidos(D, hoje()).find(y => y.id === m.id);
  mexeMeta(m, v);
  if (x && v >= x.v / 2) m.hab.feitos[x.ref] = v;
}
const campoOnde = atual => `<label class="campo"><span>Onde fica o dinheiro</span><select name="onde"><option value="">Na conta do banco</option>${Object.entries(C.ONDE).map(([k, x]) => `<option value="${k}" ${k === atual ? "selected" : ""}>${x[0]}</option>`).join("")}</select></label>`;
function poeOnde(m, k) {
  if (m.onde !== k) delete m.base;
  if (C.ONDE[k]) m.onde = k; else delete m.onde;
}
function ondeFica(m) {
  if (!m.onde) return "";
  const r = C.resta(m) ? C.rendeu(m, hoje(), taxasHoje()) : 0;
  return `${C.resta(m) ? "Está" : "Vai ficar"} ${C.ONDE[m.onde][2]}${r >= 1 ? ` e já deve ter rendido ${R(r)}` : ""}`;
}
const anoH = {}; // o ano aberto no carnê de cada meta
function telaHabitos() {
  const l = comHabito(), dev = C.habitosDevidos(D, hoje());
  if (l.length) return l.map(m => cartaoHabito(m, dev.filter(x => x.id === m.id))).join("") + `<button class="bot leve larg" data-a="novoHabito">${ico("mais")}Guardar para outra coisa</button><p class="nota" style="padding:0 6px">Nada sai sozinho da sua conta. No dia, o app lembra, você guarda no banco e toca em Guardei.</p>`;
  const s = !!D.sal.bruto;
  return `<section class="cartao vazio"><span class="ic">${ico("habito")}</span><h2>Guarde um pouco em cada pagamento</h2><p>${s ? "Escolha a meta, quanto guardar e até quando." : "Coloque antes o seu salário, para o app saber o dia e o valor."}</p><button class="bot" data-a="${s ? "novoHabito" : "cfgSalario"}">${s ? "Escolher" : "Colocar o salário"}</button></section>
    <section class="cartao"><div class="topo"><h2>Como funciona</h2></div><ol class="ordem"><li>Caiu o pagamento, o app mostra quanto guardar.</li><li>Você guarda no banco, onde preferir.</li><li>Toque em Guardei, e o papel do mês ganha o carimbo.</li></ol></section>`;
}
/** O hábito é um carnê: um papel por mês, que ganha um carimbo quando a pessoa guarda. */
function cartaoHabito(m, dev) {
  const h = m.hab, id = esc(m.id), dia = hoje(), este = +dia.slice(0, 4), vale = a => C.carne(D, h, a, dia).some(x => x.estado !== "fora"), criou = +h.criado.slice(0, 4), prim = vale(criou) ? criou : criou + 1;
  const ult = h.ate ? Math.max(prim, +h.ate.slice(0, 4)) : este + 5, ano = Math.min(ult, Math.max(prim, anoH[m.id] || (vale(este) ? este : este + 1))), px = cheia(m) ? null : C.proximoHabito(D, m, h, dia), seg = C.sequencia(D, h, dia), pj = C.projeta(D, m, h, dia, taxasHoje());
  const espera = pendentes().filter(r => r.data <= dia && C.doHabito(h, C.refDe(D, r), r.prev, r.data) > 0);
  const seta = (n, ic, t) => `<button data-a="anoH" data-id="${id}@${ano + n}" aria-label="${t}" ${(n < 0 ? ano <= prim : ano >= ult) ? "disabled" : ""}>${ico(ic)}</button>`;
  const via = x => {
    if (x.estado === "vem" && (cheia(m) || (pj.pronta && x.m > pj.pronta.slice(0, 7)))) x = { ...x, estado: "fora" }; // a meta já vai estar completa
    const mes = MESES[+x.m.slice(5) - 1], diz = { fora: "fora do hábito", feito: "guardou " + R(x.v), pulou: "pulou", tarde: "ficou para trás, " + R(x.v), vem: R(x.v) }[x.estado];
    return `<button class="via v-${x.estado}" data-a="papel" data-id="${id}@${x.m}" ${x.estado === "fora" ? "disabled" : ""} aria-label="${mes}: ${diz}"><small>${mes.slice(0, 3)}</small><b>${x.estado === "fora" ? "" : x.estado === "pulou" ? "pulou" : D.ui.oculto ? "••••" : Math.round(x.v).toLocaleString("pt-BR")}</b>${x.estado === "feito" ? `<i>${ico("check")}</i>` : ""}</button>`;
  };
  return `<section class="cartao"><div class="topo"><div class="quem">${icMeta(m)}<div><h2>${esc(nomeMeta(m))}</h2><small>${textoHabito(h)}</small></div></div><button class="link" data-a="editHabito" data-id="${id}">Mudar</button></div>
    ${espera.length ? `<div class="deve"><div><b>Já caiu?</b><small>${esc(juntaNomes(espera))}: marque, e o app diz quanto guardar</small></div><button class="bot peq" data-a="caiuTudo">Já caiu</button></div>` : ""}
    ${dev.map(x => `<div class="deve"><div><b>Guarde ${R(x.v)}</b><small>${esc(juntaNomes([{ nome: x.de }]))} caiu ${quando(x.data)}. <button data-a="pular" data-id="${id}@${x.ref}">Pular este</button></small></div><button class="bot peq" data-a="guardei" data-id="${id}@${x.ref}">Guardei</button></div>`).join("")}
    <div class="anoc">${seta(-1, "esq", "Ano anterior")}<b>${ano}</b>${seta(1, "dir", "Próximo ano")}</div><div class="carne">${C.carne(D, h, ano, dia).map(via).join("")}</div>
    <div style="margin-top:12px">${linha("Já guardou", jaFoi(h))}${seg > 1 ? `<div class="lin"><span>Vezes seguidas</span><b>${seg}</b></div>` : ""}${!dev.length && !espera.length && px ? linha(`Próximo, em ${diaMes(px.data)}`, px.v) : ""}${cheia(m) ? `<p class="nota" style="margin-top:8px">A meta está completa. O hábito para sozinho.</p>` : ""}</div>${vaiJuntar(m, pj)}</section>`;
}
/** Quanto o hábito junta até o fim, com um gráfico para passar o dedo. */
function vaiJuntar(m, pj) {
  const n = pj.pts.length - 1, ganho = cent(pj.fim.v - pj.fim.so), g = "hab" + m.id, el = x => document.getElementById(x + g);
  if (n < 2 || !pj.vezes) return "";
  const mm = i => pj.pts[i].data.slice(0, 7), escreve = i => { el("v").textContent = R(pj.pts[i].v); el("d").textContent = "em " + nomeMes(mm(i)); }, eixo = i => MESES[+mm(i).slice(5) - 1].slice(0, 3) + " " + mm(i).slice(0, 4);
  return `<div class="junta"><p class="cota"><b id="v${esc(g)}">${R(pj.fim.v)}</b><span id="d${esc(g)}">em ${nomeMes(mm(n))}</span></p>${grafico(g, "Quanto você junta nesta meta", pj.pts, { zero: true, agora: n, eixo: [[0, "hoje"], [n, eixo(n)]], texto: i => `${nomeMes(mm(i))}, ${R(pj.pts[i].v)}`, mostra: escreve, volta: () => escreve(n) })}
    <p class="nota">${plural(pj.vezes, "vez", "vezes")} guardando, ${R(pj.guarda)}${ganho >= 1 ? `, e perto de ${R(ganho)} de rendimento, já sem o imposto, se os juros ficarem como hoje` : ""}.${pj.pronta ? ` A meta fica pronta em ${quandoFica(pj.pronta)}.` : ""}</p></div>`;
}
/** Escolhe a meta que vai receber uma parte de cada pagamento. */
function fNovoHabito() {
  const l = metasVivas().filter(m => !m.hab);
  if (!l.length) return fMeta(null, { hab: true });
  folha({
    titulo: "Guardar para quê?", ok: "",
    corpo: l.map(opcaoMeta).join("") + `<button type="button" class="opcao" data-f="nova"><span class="ic">${ico("mais")}</span><span><b>Outra coisa</b><small>Cria uma meta. O valor pode ficar em branco</small></span></button>`,
    cliques: { meta: id => fHabito(acha(D.metas, id)), nova: () => fMeta(null, { hab: true }) }
  });
}
/** Quanto guardar, de qual pagamento e até quando. */
function fHabito(m, e = {}) {
  if (!D.sal.bruto) { fSalario(); avisa("Coloque antes o seu salário"); return; }
  const h = m.hab, ano = +hoje().slice(0, 4), dez = n => ano + n + "-12", nomeFim = x => (x.endsWith("-12") ? x.slice(0, 4) : MESES[+x.slice(5) - 1].slice(0, 3) + " de " + x.slice(0, 4));
  let dia = h ? h.dia : "r", qt = h ? (h.v ? "v" : String(h.pct)) : String(e.pct || 20), ate = h ? h.ate || "" : m.ate && m.ate.slice(0, 7) > somaMes(mesHoje(), 1) ? m.ate.slice(0, 7) : dez(3);
  const fins = [...new Set([dez(1), dez(2), dez(3), dez(4), ...(ate ? [ate] : [])])].sort(), pcs = [...new Set([10, 20, 30, 50, ...(qt === "v" ? [] : [+qt])])].sort((a, b) => a - b);
  const monta = f => {
    const v = qt === "v" ? valor(f.v) : null, x = { dia, pct: v ? null : +qt, v, ate: ate || null, criado: h ? h.criado : hoje(), feitos: h ? h.feitos : {} };
    if (h || (qt === "v" && !v)) return h && (v || qt !== "v") ? x : null;
    // o que já guardou hoje conta para o pagamento que caiu hoje
    const g = soma(m.hist.filter(k => k.d === hoje() && k.v > 0), k => k.v), r = D.receb.find(k => k.real != null && k.data === hoje() && C.doHabito(x, C.refDe(D, k), k.real, k.data) > 0);
    if (g && r) x.feitos = { [C.refDe(D, r)]: g };
    return x;
  };
  const mostra = f => {
    const x = monta(f), y = { ...m }, r = $("#hres");
    $("#hv").style.display = qt === "v" ? "" : "none";
    if (!x) { r.innerHTML = `<p class="nota" style="text-align:center">Digite quanto guardar em cada vez.</p>`; return; }
    poeOnde(y, f.onde);
    const px = C.proximoHabito(D, y, x, hoje()), pj = C.projeta(D, y, x, hoje(), taxasHoje()), ganho = pj.fim.v - pj.fim.so;
    r.innerHTML = px ? `<div class="promessa"><span>Na próxima vez, em ${diaMes(px.data)}</span><b>${R(px.v)}</b><span>${ate ? `Até ${nomeMes(ate)}` : "Em 1 ano"}, ${plural(pj.vezes, "vez", "vezes")}: ${R(pj.guarda)}${ganho >= 1 ? `. Rendendo, perto de ${R(pj.fim.v)}` : ""}${pj.pronta ? `. A meta fica pronta em ${quandoFica(pj.pronta)}` : ""}</span></div>` : `<p class="nota" style="text-align:center">Nenhum pagamento até esta data.</p>`;
  };
  const troca = (f, v) => { aperta(f, v); mostra(dadosFolha()); };
  folha({
    titulo: h ? "Mudar o hábito" : "Guardar todo mês", ok: h ? "Salvar" : "Criar o hábito",
    excluir: h && ["Parar o hábito", () => muda(() => { delete acha(D.metas, m.id).hab; }, "Hábito parado. O que você guardou continua na meta.")],
    corpo: `<div class="quem">${icMeta(m)}<b>${esc(nomeMeta(m))}</b></div><div><h3 class="sub">De qual dinheiro</h3>${fichas("dia", [["r", "Pagamento"], ["a", "Adiantamento"], ["ra", "Nos dois"]], dia)}</div>
      <div><h3 class="sub">Quanto</h3>${fichas("qt", [...pcs.map(x => [String(x), x + "%"]), ["v", "Um valor"]], qt)}<div id="hv" style="margin-top:12px">${campoDin("v", "Em cada vez", h && h.v)}</div></div>
      <div><h3 class="sub">Até o fim de</h3>${fichas("ate", [...fins.map(x => [x, nomeFim(x)]), ["", "Sem fim"]], ate)}</div>${campoOnde(m.onde)}<div id="hres"></div>`,
    cliques: { dia: v => { dia = v; troca("dia", v); }, qt: v => { qt = v; troca("qt", v); if (v === "v") $('#folha [name="v"]').focus(); }, ate: v => { ate = v; troca("ate", v); } },
    aoMudar: mostra,
    acao: f => {
      const x = monta(f);
      if (!x) return "Digite quanto guardar em cada vez.";
      muda(() => { const k = acha(D.metas, m.id); k.hab = x; delete k.habNao; poeOnde(k, f.onde); }, h ? "Hábito atualizado" : "Combinado. No dia, o app lembra.");
      if (nat && !podeAvisar()) nat.pedirAvisos();
      if (!h && tela !== "habitos") { const a = $("#aviso").innerHTML; A.ir("habitos"); if (a) $("#aviso").classList.add("on"); }
    }
  });
}
/** Guardou mais de uma vez na mesma meta: pergunta se quer que o app lembre todo mês. */
function fConvite(m) {
  const l = m.hist.filter(h => h.v > 0 && diasEntre(h.d, hoje()) <= 75), n = new Set(l.map(h => h.d)).size, px = C.entradas(D, hoje(), 3).filter(x => /-r$/.test(x.ref || "")).sort((a, b) => (a.data < b.data ? -1 : 1))[0];
  const pct = px ? [10, 20, 30, 50].reduce((a, b) => (Math.abs(px.v * b / 100 - soma(l, h => h.v) / n) < Math.abs(px.v * a / 100 - soma(l, h => h.v) / n) ? b : a)) : 20;
  folha({
    titulo: "Quer tornar isso um hábito?", ok: "Quero",
    corpo: `<div class="quem">${icMeta(m)}<b>${esc(nomeMeta(m))}</b></div><p class="nota" style="font-size:15px">Você já guardou aqui em <b>${plural(n, "dia", "dias")}</b>, ${R(soma(l, h => h.v))} no total. O app pode lembrar de guardar uma parte em cada pagamento, até a data que você escolher.</p>
      ${px ? `<p class="nota" style="font-size:15px">Por exemplo, ${pct}% do próximo pagamento são <b>${R(Math.round(px.v * pct / 100))}</b>.</p>` : ""}<button type="button" class="link larg" data-f="nao">Agora não</button>`,
    cliques: { nao: () => { fecha(); acha(D.metas, m.id).habNao = hoje(); salvar(); desenha(); } },
    acao: () => { fHabito(acha(D.metas, m.id), { pct }); return false; }
  });
}
/** Acerta quanto foi guardado em uma das vezes do hábito. */
function fGuardei(m, x) {
  const antes = m.hab.feitos[x.ref] || 0, livre = Math.max(0, cent(C.totais(D).livre + antes)), id = m.id;
  folha({
    titulo: "Quanto você guardou?", ok: "Guardei", foco: '[name="v"]',
    corpo: grande("v", antes || Math.min(x.v, livre) || null, "Quanto você guardou") + `<p class="nota" style="text-align:center">O combinado era ${Rv(x.v)} em ${esc(nomeMeta(m))}. Você tem ${Rv(livre)} livre.</p>`,
    acao: f => {
      const v = valor(f.v), dif = cent(v - antes), falta = faltaMeta(m);
      if (!v) return "Digite o valor.";
      if (v > livre) return `Você só tem ${Rv(livre)} livre. Marque antes o que já caiu.`;
      if (m.alvo && dif > falta) return `Para completar a meta faltam só ${Rv(falta)}.`;
      muda(() => { const k = acha(D.metas, id); if (dif) mexeMeta(k, dif); k.hab.feitos[x.ref] = v; }, `${R(v)} em ${nomeMeta(m)}`);
      toque();
    }
  });
}
/** Um papel do carnê: o que era para guardar naquele mês. */
function fPapel(k) {
  const [id, mm] = k.split("@"), m = acha(D.metas, id), l = C.vezesDoMes(D, m.hab, mm, hoje()), qual = ref => l.find(x => x.ref === ref);
  const bt = (t, f, ref) => `<button type="button" class="bot leve peq" data-f="${f}" data-v="${ref}">${t}</button>`;
  folha({
    titulo: nomeMes(mm).replace(/^./, x => x.toUpperCase()), ok: "Fechar", acao: () => {},
    corpo: l.map(x => {
      const r = D.receb.find(y => C.refDe(D, y) === x.ref), pode = x.data <= hoje() || (r && r.real != null);
      return `<div><div class="item sem"><span class="meio"><b>${x.nome}, dia ${+x.data.slice(8)}</b><small>${x.feito ? "guardado" : x.pulou ? "você pulou" : x.tarde ? "ficou para trás" : quando(x.data)}</small></span><b class="num">${x.pulou ? "" : R(x.v)}</b></div>${x.feito ? `<div class="lado">${bt("Mudar o valor", "sim", x.ref)}${bt("Desmarcar", "tira", x.ref)}</div>` : pode ? `<div class="lado">${bt("Guardei", "sim", x.ref)}${x.pulou ? "" : bt("Pular", "nao", x.ref)}</div>` : ""}</div>`;
    }).join("") + (l.some(x => !x.feito && !x.pulou && x.data > hoje()) ? `<p class="nota">Dá para marcar quando o dinheiro cair.</p>` : ""),
    cliques: {
      sim: ref => fGuardei(m, qual(ref)),
      nao: ref => { fecha(); A.pular(id + "@" + ref); },
      tira: ref => { fecha(); muda(() => { const y = acha(D.metas, id); mexeMeta(y, -Math.min(y.guardado, y.hab.feitos[ref])); delete y.hab.feitos[ref]; }, "Desmarcado. O valor voltou para o livre."); }
    }
  });
}
/** Quanto o investimento mostra hoje, no app do banco: a diferença vira rendimento. */
function fRendeu(m) {
  const tem = C.resta(m), est = C.rendeu(m, hoje(), taxasHoje()), [lugar, , fica] = C.ONDE[m.onde], id = m.id;
  folha({
    titulo: "Quanto tem hoje?", ok: "Salvar", foco: '[name="v"]',
    corpo: grande("v", null, "Quanto tem hoje") + `<p class="nota" style="text-align:center">Veja no app do banco quanto está ${fica}. Aqui estão ${Rv(tem)}${est >= 1 ? `, e já deve ter rendido perto de ${Rv(est)}` : ""}. O app anota a diferença como rendimento.</p>`,
    acao: f => {
      const v = valor(f.v), dif = cent(v - tem);
      if (!v) return "Digite o valor.";
      if (!dif) { avisa("Está igual ao que você já anotou"); return; }
      muda(() => {
        const k = acha(D.metas, id);
        if (dif > 0) D.receb.push({ id: nid(), nome: "Rendeu: " + lugar, data: hoje(), prev: dif, real: dif });
        else D.gastos.push({ id: nid(), nome: "Caiu de valor: " + lugar, valor: -dif, data: hoje(), cat: "Outros" });
        mexeMeta(k, dif);
        k.base = { d: hoje(), v };
      }, dif > 0 ? `Rendeu ${R(dif)}` : `Caiu ${R(-dif)}`);
    }
  });
}
/** "Guardei 300 no CDB": acha a meta pelo nome ou pelo lugar. Se não der para saber, pergunta. */
function fOndeGuardar(v, frase) {
  const l = metasVivas(), LUGAR = { cdb: /\bcdb\b|\bc6\b/, selic: /tesouro|selic/, poup: /poupanca/, ipca: /ipca/, moeda: /dolar|euro/, acoes: /\bacoes\b|\bbolsa\b/ }, q = v || undefined;
  const m = l.find(x => C.simples(x.nome).split(/\s+/).some(p => p.length > 3 && frase.includes(p))) || l.find(x => LUGAR[x.onde] && LUGAR[x.onde].test(frase)) || (l.length === 1 ? l[0] : null);
  if (m) return fGuardar(m, false, q);
  folha({ titulo: v ? `Guardar ${Rv(v)} em qual meta?` : "Guardar em qual meta?", ok: "", corpo: l.map(opcaoMeta).join(""), cliques: { meta: id => fGuardar(acha(D.metas, id), false, q) } });
}
/** Guardou em uma das opções de Sobrou dinheiro: fica anotado em uma meta, com o lugar. */
function fGuardeiEm(k) {
  const livre = Math.max(0, C.totais(D).livre), l = metasVivas().filter(m => m.onde === k || (!m.onde && !C.resta(m))), fica = C.ONDE[k][2];
  let id = (l.find(m => m.onde === k) || { id: "" }).id;
  folha({
    titulo: "Guardei " + fica, ok: "Anotar", foco: '[name="v"]',
    corpo: grande("v", Math.min(sobraV || 0, livre) || null, "Quanto você guardou") + `<p class="nota" style="text-align:center">Sai do dinheiro livre, que hoje é ${Rv(livre)}.</p>` + (l.length ? `<div><h3 class="sub">Para qual meta</h3>${fichas("alvo", [...l.map(m => [m.id, nomeMeta(m)]), ["", "Só guardar"]], id)}</div>` : ""),
    cliques: { alvo: v => { id = v; aperta("alvo", v); } },
    acao: f => {
      const v = valor(f.v), m = id && acha(D.metas, id);
      if (!v) return "Digite o valor.";
      if (v > livre) return `Você só tem ${Rv(livre)} livre. Marque antes o que já caiu.`;
      if (m && m.alvo && v > faltaMeta(m)) return `Para completar esta meta faltam só ${Rv(faltaMeta(m))}.`;
      const novo = m ? id : nid();
      muda(() => {
        if (!m) D.metas.push({ id: novo, nome: "Guardado " + fica, alvo: 0, guardado: 0, ate: null, feita: false, segredo: false, icone: "escudo", hist: [] });
        const x = acha(D.metas, novo);
        poeOnde(x, k);
        guardaNa(x, v);
      }, `${R(v)} ${fica}`, [["Ver", () => A.ir("metas")]]);
      toque();
      if (C.virouCostume(D, acha(D.metas, novo), hoje())) { fConvite(acha(D.metas, novo)); return false; }
    }
  });
}
/** Um gasto que aparece todo mês pode virar conta fixa. */
function fRepetida(k) {
  const x = C.parecemConta(D, hoje()).find(y => y.k === k);
  if (!x) return;
  folha({
    titulo: `${x.nome} é conta de todo mês?`, ok: "É, criar conta fixa",
    corpo: `<p class="nota" style="font-size:15px">Aparece todo mês, perto do dia ${x.dia}, e o último foi de ${R(x.valor)}. Como conta fixa, o app avisa no vencimento e já deixa o dinheiro de fora na hora de separar.</p><button type="button" class="link larg" data-f="nao">Não é</button>`,
    cliques: { nao: () => { fecha(); D.ui.nao.push(k); salvar(); desenha(); } },
    acao: () => { fConta(null, { ...x, desde: D.gastos.some(g => C.simples(g.nome).includes(k) && g.data.startsWith(mesHoje())) ? somaMes(mesHoje(), 1) : mesHoje() }); return false; }
  });
}

/* ---------- pergunte ou anote ---------- */
/** O app fala a resposta quando a pergunta veio pela voz. */
const podeFalar = () => !!(nat ? nat.dizer : window.speechSynthesis);
let falando = false;
function diz(texto) {
  const t = texto.replace(/\u00a0/g, " ").replace(/−\s?/g, "menos ").replace(/ \(([^)]*)\)/g, ", $1");
  falando = true;
  if (nat) nat.dizer(t); else { const f = new SpeechSynthesisUtterance(t); f.lang = "pt-BR"; f.onend = () => falou(); speechSynthesis.cancel(); speechSynthesis.speak(f); }
  botaoSom();
}
function cala() { if (!falando) return; falando = false; if (nat) nat.calar(); else speechSynthesis.cancel(); botaoSom(); }
/** O Android chama quando termina de falar. "semVoz" é quando o celular não tem voz em português. */
function falou(semVoz) { falando = false; botaoSom(); if (semVoz) avisa("Este celular não tem voz em português. Instale a voz nas configurações de acessibilidade."); }
/** O botão da resposta troca entre Ouvir e Parar. */
function botaoSom() { casca.forceUpdate(); }
/** Com o olho fechado, a resposta também esconde os valores. */
const escondeR = t => (D.ui.oculto ? t.replace(/R\$\u00a0[\d.,]+/g, "R$\u00a0••••") : t);
/** Ideias de pergunta que fazem sentido para os dados que a pessoa tem. */
function ideiasDePergunta() {
  const px = proximasDatas()[0], m = metasAbertas()[0], l = ["Quanto gastei esta semana?", D.sal.bruto ? "Quando cai o salário?" : "", px ? `Quanto vou ter em ${diaMes(px.data)}?` : "Quanto vou ter no fim do mês?", D.sal.bruto ? "Quantos domingos dão mais mil reais?" : "", "Para onde foi meu dinheiro?", D.gastos.some(g => g.imp) ? "Quanto gastei por impulso?" : "", D.sal.bruto ? "Quanto dá 3 dias a 100%?" : "", "Posso comprar um tênis de 300?", m && !m.segredo ? `Quanto falta para ${m.nome}?` : "", D.deve.length ? "Quem me deve?" : "", "Onde eu mais gastei?", D.contas.length ? "O que falta pagar?" : ""];
  return l.filter(Boolean);
}
/** O que o guia do app tem sobre uma frase, como "como ligo o banco". */
function noGuia(frase) {
  const p = C.simples(frase).replace(/[^a-z ]/g, " ").split(/\s+/).filter(x => x.length > 3 && !/^(como|faco|fazer|para|posso|quero|onde|fica|usar|uso|coloco|colocar|meu|minha|esse|esta|isso|app|aqui)$/.test(x));
  if (!p.length) return null;
  const nota = ([, n, d]) => p.reduce((t, x) => { const r = new RegExp("\\b" + x.slice(0, Math.max(4, x.length - 2))); return t + (r.test(C.simples(n)) ? 3 : r.test(C.simples(d)) ? 1 : 0); }, 0), l = GUIA.flatMap(x => x[1]).map(x => [nota(x), x]).sort((a, b) => b[0] - a[0]);
  return l[0][0] >= Math.min(3, p.length + 1) ? l[0][1] : null;
}
let veioDaVoz = false; // no iPhone, a pessoa fala pelo microfone do teclado
/** Uma frase escrita ou falada: responde se for pergunta; se não, anota. */
function entende(frase, voz) {
  const q = frase.trim(), pergunta = C.ehPergunta(q), ex = pergunta ? null : C.lerExtra(q, hoje());
  if (!q) return;
  if (ex) { if (F) fecha(); return marcaExtra(ex); }
  const f = C.lerGasto(q, hoje()), r = pergunta || !f.valor ? C.pergunta(D, q, hoje(), { tem: quantoTem(), inv: investido(), tx: taxasHoje() }) : null;
  if (pergunta || r) { fPergunta(q, r); if (voz && r && D.ui.falar && !D.ui.oculto && podeFalar()) diz(r.fala); return; }
  if (F) fecha();
  const quem = f.tipo === "receb" && D.deve.find(x => C.devem(x) > 0 && C.simples(q).split(/\s+/).includes(C.simples(x.nome).split(" ")[0]));
  if (quem) return fPagou(quem, f.valor);
  if (f.tipo === "emprestei") return fEmprestei(null, { nome: f.nome, valor: f.valor, data: f.data });
  if (f.tipo === "guardar" && metasVivas().length) return fOndeGuardar(f.valor, C.simples(q));
  fNovo({ tipo: f.tipo === "receb" ? "receb" : "gasto", valor: f.valor, nome: f.nome, cat: f.cat, caiu: f.tipo === "receb", imp: f.imp, ouvi: q, data: f.data, ...(f.vezes ? { modo: "par", vezes: f.vezes } : {}) });
}
/** O celular ouviu uma frase, como "mercado 45 reais" ou "quanto gastei hoje". */
function ouviu(frase) { if (frase) entende(frase, true); }
/** Marca um dia de hora extra, dito ou tocado fora do calendário. */
function marcaExtra({ data, t = 100, h }) {
  const hs = h || D.sal.jornada[dataDe(data).getDay()] || 8, m = data.slice(0, 7);
  if (!D.sal.bruto) { fSalario(); avisa("Coloque antes o seu salário"); return; }
  toque();
  muda(() => C.mudaRegra(D, () => { const x = garante(m); if (x.modo === "horas") x["h" + t] = cent(x["h" + t] + hs); else x.dias[data.slice(8)] = { t, h: hs }; }), `${diaMes(data)}: ${fmtHoras(hs)} h a ${t}%`, [["Mudar", () => { if (dadosMes(m).modo === "horas") { mes = m; A.ir("salario"); } else fDia(data); }]]);
  $("#aviso span").textContent += `. Cai em ${diaMes(conta(C.folhaDoDia(D, data)).dataR)}`;
}

/* ---------- quem me deve ---------- */
function fEmprestei(x, e = {}) {
  const pago = x ? cent(x.valor - C.devem(x)) : 0;
  folha({
    titulo: x ? "Editar empréstimo" : "Emprestei para alguém", ok: "Salvar", foco: x || (e.valor && e.nome) ? "" : e.valor ? '[name="nome"]' : '[name="v"]',
    excluir: x && ["Excluir", () => muda(() => D.deve.splice(D.deve.indexOf(x), 1), pago < x.valor ? "Excluído. O valor voltou para o livre." : "Excluído")],
    corpo: grande("v", x ? x.valor : e.valor, "Quanto emprestou") + campo("nome", "Para quem", x ? x.nome : e.nome, 'maxlength="40"') + `<div class="duas">${campo("data", "Quando", x ? x.data : e.data || hoje(), 'type="date"')}${campo("volta", "Vai pagar (se souber)", x ? x.volta : "", 'type="date"')}</div>`
      + (x && x.pagos.length ? `<div><h3 class="sub">Já pagou</h3>${x.pagos.map((p, i) => `<div class="lin"><span>${curto(p.d)} <button type="button" class="link" data-f="tira" data-v="${i}">Tirar</button></span><b class="mais-v">+ ${fmt(p.v)}</b></div>`).join("")}</div>` : "")
      + (x && C.devem(x) ? `<button type="button" class="link larg" data-f="perdi">Não vou receber mais</button>` : x ? "" : `<p class="nota">O valor sai do livre agora. No dia combinado, o app lembra você.</p>`),
    cliques: {
      tira: i => { muda(() => x.pagos.splice(+i, 1), "Pagamento tirado"); fEmprestei(x); },
      perdi: () => { fecha(); const v = C.devem(x); muda(() => { const y = acha(D.deve, x.id); if (pago) y.valor = pago; else D.deve.splice(D.deve.indexOf(y), 1); D.gastos.push({ id: nid(), nome: "Emprestei para " + x.nome, valor: v, data: hoje(), cat: "Outros" }); }, `${R(v)} viraram gasto`); }
    },
    acao: f => {
      const v = valor(f.v), nome = f.nome.trim();
      if (!v) return "Digite o valor.";
      if (!nome) return "Escreva para quem.";
      if (!C.ehData(f.data)) return "Escolha a data.";
      if (f.volta && !C.ehData(f.volta)) return "Confira o dia de pagar.";
      if (v < pago) return `${nome} já pagou ${Rv(pago)}.`;
      const base = { nome, valor: v, data: f.data, volta: f.volta || null };
      if (x) muda(() => Object.assign(acha(D.deve, x.id), base), "Atualizado");
      else { muda(() => D.deve.push({ id: nid(), ...base, pagos: [] }), `${R(v)} com ${nome}`, tela === "deve" ? [] : [["Ver", () => A.ir("deve")]]); if (f.volta && nat && !podeAvisar()) nat.pedirAvisos(); }
      toque();
    }
  });
}
function fPagou(x, v) {
  const falta = C.devem(x);
  folha({
    titulo: `${x.nome} pagou`, ok: "Salvar", foco: '[name="v"]',
    corpo: grande("v", Math.min(v || falta, falta), "Quanto pagou") + `<p class="nota" style="text-align:center">${x.nome} deve ${Rv(falta)}. O que pagar volta para o livre.</p>` + campo("data", "Quando", hoje(), 'type="date"'),
    acao: f => {
      const p = valor(f.v);
      if (!p) return "Digite o valor.";
      if (p > falta) return `${x.nome} deve só ${Rv(falta)}.`;
      if (!C.ehData(f.data)) return "Escolha a data.";
      muda(() => acha(D.deve, x.id).pagos.push({ d: f.data, v: p }), p === falta ? `${x.nome} pagou tudo` : `${x.nome} pagou ${R(p)}. Faltam ${R(cent(falta - p))}.`);
      toque();
    }
  });
}
/** Manda um texto pelo app que a pessoa escolher, como o WhatsApp. */
function compartilha(t) {
  if (nat && nat.compartilhar) return nat.compartilhar(t);
  if (navigator.share) return void navigator.share({ text: t }).catch(() => {});
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => avisa("Texto copiado"), () => avisa("Não deu para copiar"));
}
/** Um texto para conferir e mudar antes de mandar. */
function fMandar(titulo, texto) {
  folha({ titulo, ok: "Escolher o app e mandar", corpo: `<label class="campo"><span>Mude o que quiser</span><textarea name="t" rows="7" maxlength="900">${esc(texto)}</textarea></label><p class="nota">Nada é mandado sozinho: você escolhe o app e a pessoa.</p>`, acao: f => { if (!f.t.trim()) return "Escreva a mensagem."; compartilha(f.t.trim()); } });
}

/* ---------- cofrinho do troco ---------- */
function fTroco() {
  const t = D.troco, l = metasVivas(), x = C.troco(D);
  if (!l.length) return fMeta(null, {}), avisa("Crie antes uma meta para receber o troco");
  let id = (t && acha(l, t.meta) ? t.meta : (l.find(m => !m.alvo) || l[0]).id), de = t ? t.de : 5;
  const mostra = () => { const ex = D.gastos.filter(g => !g.conta && C.trocoDe(g.valor, de) > 0).slice(-1)[0] || { nome: "Mercado", valor: 47 }, r = C.trocoDe(ex.valor, de), v30 = soma(D.gastos.filter(g => !g.conta && diasEntre(g.data, hoje()) < 30), g => C.trocoDe(g.valor, de)); $("#tex").innerHTML = `<span>${esc(ex.nome)} de ${R(ex.valor)} arredonda para ${R(cent(ex.valor + r))}</span><b>+ ${R(r)}</b><span>${v30 >= 1 ? `Nos últimos 30 dias, daria ${R(v30)}` : "vai para o cofrinho"}</span>`; };
  folha({
    titulo: "Cofrinho do troco", ok: t ? "Salvar" : "Ligar o cofrinho", excluir: t && ["Desligar o cofrinho", () => muda(() => { D.troco = null; }, "Cofrinho desligado. O que já guardou continua na meta.")],
    corpo: (t && x.v ? `<div class="deve" style="margin-top:0"><div><b>${R(x.v)} de troco</b><small>De ${plural(x.n, "gasto", "gastos")}. Guarde no banco e toque em Guardei.</small></div><button type="button" class="bot peq" data-f="guardei">Guardei</button></div>` : "") + `<p class="nota" style="font-size:15px">Cada gasto é arredondado para cima. Quando juntar um pouco, o app lembra você de guardar a diferença.</p><div><h3 class="sub">Arredondar de</h3>${fichas("de", C.TROCOS.map(v => [String(v), "R$ " + v]), String(de))}</div><div class="promessa" id="tex"></div><div><h3 class="sub">Para qual meta</h3>${fichas("meta", l.map(m => [m.id, nomeMeta(m)]), id)}</div>`,
    cliques: { de: v => { de = +v; aperta("de", v); mostra(); }, meta: v => { id = v; aperta("meta", v); }, guardei: () => { fecha(); A.guardeiTroco(); } },
    aoMudar: mostra,
    acao: () => { muda(() => { D.troco = { meta: id, de, desde: t ? t.desde : hoje() }; }, t ? "Cofrinho atualizado" : "Cofrinho ligado. Vale para os gastos de hoje em diante."); }
  });
}

/* ---------- conferir o holerite ---------- */
const HOL = [["h100", "Horas a 100%"], ["h70", "Horas a 70%"], ["dsr", "Descanso (DSR)"], ["inss", "INSS"], ["ir", "Imposto de Renda"], ["liq", "Quanto caiu no fim"]];
/** Compara o papel da empresa com as horas marcadas. "f" é a folha, "2027-01". */
function fConferir(f = folhaDe(mes), v = null) {
  const b = C.horasDe(D, f), g = dadosMes(b), tem = v || g.hol || {}, c = conta(f), r = Object.keys(tem).length ? C.confere(D, f, tem) : null, p = C.periodo(D, f);
  if (!D.sal.bruto) { fSalario(); avisa("Coloque antes o seu salário"); return; }
  const dias = t => { const l = Object.entries(C.dadosDaFolha(D, f).dias).filter(([, x]) => x.t === t).map(([d]) => (D.sal.fecha && +d > D.sal.fecha ? C.somaMes(b, -1) : b) + "-" + d).sort(), ms = [...new Set(l.map(d => d.slice(0, 7)))]; return ms.map(m => { const n = l.filter(d => d.startsWith(m)).map(d => String(+d.slice(8))); return `${n.length > 1 ? n.slice(0, -1).join(", ") + " e " + n[n.length - 1] : n[0]} de ${mesDe(m)}`; }).join(", e "); };
  const menos = r ? r.linhas.filter(x => ["h100", "h70"].includes(x.k) && x.dif < 0) : [], diz = x => `${x.horas ? `${fmtHoras(x.horas)} h` : R(-x.dif)} a ${x.k === "h100" ? 100 : 70}%`;
  const veredito = !r ? "" : r.bate ? ["sim", "Veio certo", "O holerite bate com a conta do app."] : r.falta ? ["nao", `Faltam ${R(r.falta)}`, `Vieram ${menos.map(diz).join(" e ")} a menos do que você marcou.`] : ["quase", "Tem diferença", r.mudou.some(x => ["h100", "h70"].includes(x.k)) ? "O holerite tem mais horas do que você marcou. Falta marcar algum dia?" : "As horas batem. A diferença está nos descontos."];
  const recado = () => `Bom dia! Conferindo o meu holerite de ${mesDe(f)}, ${menos.map(x => `vieram ${Rv(x.veio)} de horas a ${x.k === "h100" ? 100 : 70}% e, pela minha conta, são ${Rv(x.app)}${x.horas ? ` (${fmtHoras(x.horas)} horas a menos)` : ""}. Fiz horas a ${x.k === "h100" ? 100 : 70}% nos dias ${dias(x.k === "h100" ? 100 : 70)}`).join(". Também ")}. Pode verificar para mim, por favor?`;
  folha({
    titulo: "Holerite de " + mesDe(f), ok: r ? "Conferir de novo" : "Conferir",
    corpo: (r ? `<div class="veredito ${veredito[0]}" role="status">${ico(veredito[0] === "sim" ? "check" : veredito[0] === "quase" ? "info" : "x")}<div><b>${veredito[1]}</b><span>${veredito[2]}</span></div></div>
      <div class="confere"><div class="cab"><span></span><b>App</b><b>Holerite</b></div>${r.linhas.map(x => `<div class="${x.dif ? "dif" : ""}"><span>${HOL.find(h => h[0] === x.k)[1]}${x.dif ? `<small>${x.dif > 0 ? "+" : "−"} ${fmt(Math.abs(x.dif))}</small>` : ""}</span><b>${fmt(x.app)}</b><b>${fmt(x.veio)}</b></div>`).join("")}</div>
      ${r.fecha != null ? `<div class="quando" style="margin-top:0"><span>As horas batem se a folha fechar ${r.fecha ? `no dia <b>${r.fecha}</b>` : "no <b>fim do mês</b>"}</span><button type="button" class="link" data-f="fecha">Usar</button></div>` : ""}${r.dsrSolto ? `<div class="quando" style="margin-top:0"><span>A empresa paga o descanso (DSR) das extras</span><button type="button" class="link" data-f="dsr">Somar no app</button></div>` : ""}
      ${menos.length ? `<button type="button" class="bot larg" data-f="rh">${ico("enviar")}Escrever para a empresa</button>` : ""}${tem.inss != null || tem.ir != null ? (g.inssReal === (tem.inss ?? null) && g.irReal === (tem.ir ?? null) ? `<p class="feito">${ico("check")}A conta já usa estes descontos</p>` : `<button type="button" class="bot leve larg" data-f="usar">Usar estes descontos na conta</button>`) : ""}<h3 class="sub">Mudar os valores</h3>` : `<p class="nota" style="font-size:15px">Copie do holerite só as linhas que ele tem. O app compara com os dias que você marcou, de ${deAte(f)}.</p>`)
      + `<div class="duas">${HOL.map(([k, n]) => campoDin(k, n, tem[k])).join("")}</div>`,
    cliques: {
      fecha: () => { const d = r.fecha; muda(() => C.mudaRegra(D, () => { D.sal.fecha = d; }), d ? `A folha agora fecha no dia ${d}` : "A folha agora fecha no fim do mês"); fConferir(f); },
      dsr: () => { muda(() => C.mudaRegra(D, () => { D.sal.dsr = true; }), "O descanso entrou na conta"); fConferir(f); },
      usar: () => { muda(() => C.mudaRegra(D, () => { Object.assign(garante(b), { inssReal: tem.inss ?? null, irReal: tem.ir ?? null }); }), "Descontos do holerite na conta"); fConferir(f); },
      rh: () => fMandar("Mensagem para a empresa", recado())
    },
    acao: d => {
      const x = Object.fromEntries(HOL.map(([k]) => [k, valor(d[k])]).filter(y => y[1] != null));
      if (!Object.keys(x).length) return "Digite pelo menos uma linha do holerite.";
      garante(b).hol = x; salvar(); desenha(); toque();
      fConferir(f, x);
      $("#folha .fcorpo").scrollTop = 0;
      return false;
    }
  });
}
/* ---------- simular horas extras ---------- */
/** "Quanto cai se eu fizer 3 domingos?" Os números ficam na janela até a pessoa marcar no calendário. */
function fSimular(ini = [2, 0]) {
  if (!D.sal.bruto) { fSalario(); avisa("Coloque antes o seu salário"); return; }
  const j = D.sal.jornada[0] || 8, f = C.folhaDoDia(D, hoje()), q = ini.map(x => Math.max(0, x)), m = metasAbertas()[0];
  const cx = (i, t, cor) => `<div class="passador" style="--p:${cor}"><span><i></i>Dias a ${t}%</span><div><button type="button" data-f="menos" data-v="${i}" aria-label="Menos um dia a ${t}%">−</button><b id="q${i}"></b><button type="button" data-f="mais" data-v="${i}" aria-label="Mais um dia a ${t}%">+</button></div></div>`;
  const mostra = d => {
    const h = valor(d.h) || j, x = C.simulaExtras(D, f, cent(q[0] * h), cent(q[1] * h));
    [0, 1].forEach(i => { $("#q" + i).textContent = fmtHoras(q[i]); });
    $("#sim").innerHTML = `<div class="promessa"><span>Cai a mais, já sem os descontos</span><b>${R(x.mais)}</b><span>O pagamento de ${diaMes(x.data)} vai de ${R(x.sem.resto)} para <strong>${R(x.com.resto)}</strong></span></div><div>${linha("Bruto das extras", x.bruto)}${linha("INSS e imposto a mais", cent(x.bruto - x.mais), "menos")}${m && x.mais > 0 && faltaMeta(m) ? `<div class="lin"><span>Da meta ${esc(nomeMeta(m))}</span><b>${Math.min(100, Math.round(x.mais / faltaMeta(m) * 100))}% do que falta</b></div>` : ""}</div>`;
  };
  folha({
    titulo: "Simular extras", ok: "Marcar no calendário",
    corpo: `<p class="nota" style="font-size:15px">Além das ${somaHoras(C.horas(C.dadosDaFolha(D, f))).replace(/^Nenhuma hora extra$/, "horas que você já marcou")} desta folha, que fecha em ${diaMes(C.periodo(D, f).ate)}.</p>${cx(0, 100, "var(--tom)")}${cx(1, 70, "var(--tom-f)")}${campo("h", "Horas em cada dia", fmtHoras(j), 'inputmode="decimal"')}<div id="sim"></div><button type="button" class="link larg" data-f="sei">Sei o valor, quero saber os dias</button>`,
    cliques: { sei: () => fGanhar(), menos: i => { q[i] = Math.max(0, q[i] - 1); toque(); mostra(dadosFolha()); }, mais: i => { q[i] = Math.min(31, Math.floor(q[i]) + 1); toque(); mostra(dadosFolha()); } },
    aoMudar: mostra,
    acao: () => { mes = hoje().slice(0, 7); setTimeout(() => A.ir("salario")); }
  });
}
/* ---------- quantos dias trabalhar ---------- */
/** "Quero mais mil reais em março": mostra quais sábados, domingos e feriados dão esse valor e, se a pessoa quiser, marca no calendário. */
function fGanhar(e = {}) {
  if (!D.sal.bruto) { fSalario(); avisa("Coloque antes o seu salário"); return; }
  const todas = C.folhasAbertas(D, hoje(), 13), folhas = todas.slice(0, 4), pedida = todas.find(x => x.f === e.f);
  if (pedida && !folhas.includes(pedida)) folhas.splice(3, 1, pedida);
  const m = metasAbertas().find(x => faltaMeta(x) >= 100 && faltaMeta(x) <= 5000);
  let f = (pedida || folhas[0]).f, qual = 0, r = null;
  const mostra = d => {
    const v = valor(d.v), b = $("#fok"), el = $("#res");
    r = v ? C.paraGanhar(D, v, f, hoje()) : null;
    if (r) qual = Math.min(qual, Math.max(0, r.jeitos.length - 1));
    const j = r && r.jeitos[qual];
    b.disabled = !j;
    b.textContent = !j ? "Marcar no calendário" : j.dias.length === 1 ? "Marcar este dia" : `Marcar estes ${j.dias.length} dias`;
    if (!r) { el.innerHTML = `<p class="nota" style="text-align:center">Diga quanto quer a mais. O app conta quantos sábados, domingos e feriados dão esse valor, já sem os descontos.</p>`; return; }
    if (!j) { el.innerHTML = `<div class="veredito quase" role="status">${ico("info")}<div><b>Sem dia livre</b><span>Até ${diaMes(r.ate)} não sobrou sábado, domingo nem feriado. Escolha outro pagamento.</span></div></div>`; return; }
    const ini = r.de > hoje() ? r.de : C.somaDias(hoje(), 1), dom = x => dataDe(x.d).getDay() === 0;
    let domingos = 0;
    for (let k = ini; k <= r.ate; k = C.somaDias(k, 1)) if (dataDe(k).getDay() === 0) domingos++;
    const semFolga = domingos > 1 && j.dias.filter(dom).length === domingos;
    el.innerHTML = `<div class="veredito ${r.chega ? "sim" : "quase"}" role="status">${ico(r.chega ? "check" : "info")}<div><b>${r.chega ? C.nomeDias(j.dias) : `Não chega a ${R(v)}`}</b><span>${r.chega ? `Caem ${R(j.mais)} a mais em ${diaMes(r.data)}. O pagamento vai de ${R(r.tem)} para ${R(j.resto)}.` : `Com ${C.nomeDias(j.dias)}, caem ${R(j.mais)} a mais em ${diaMes(r.data)}.`}</span></div></div>
      ${r.jeitos.length > 1 ? `<div><h3 class="sub">Outros jeitos</h3>${fichas("jeito", r.jeitos.map((x, i) => [String(i), C.nomeDias(x.dias)]), String(qual))}</div>` : ""}
      <div><h3 class="sub">Os dias</h3><div class="fichas">${j.dias.map(x => `<span class="selo">${curto(x.d)}, ${x.t}%</span>`).join("")}</div></div>
      ${semFolga ? `<p class="nota">Assim não sobra domingo de folga até ${diaMes(r.ate)}.</p>` : ""}`;
  };
  const poe = v => { $('#folha [name="v"]').value = fmt(v); ajustaGrande(); mostra(dadosFolha()); };
  folha({
    titulo: "Quantos dias trabalhar", ok: "Marcar no calendário", foco: e.v ? "" : '[name="v"]',
    corpo: grande("v", e.v || null, "Quanto a mais no pagamento") + `<div class="fichas" style="justify-content:center">${[500, 1000, 1500].map(x => `<button type="button" class="ficha" data-f="val" data-v="${x}">${x.toLocaleString("pt-BR")}</button>`).join("")}${m ? `<button type="button" class="ficha" data-f="val" data-v="${faltaMeta(m)}">O que falta para ${esc(nomeMeta(m))}</button>` : ""}</div>
      <div><h3 class="sub">Em qual pagamento</h3>${fichas("f", folhas.map(x => [x.f, diaMes(x.data)]), f)}</div><div id="res" style="display:grid;gap:16px"></div>`,
    cliques: { val: v => { toque(); poe(+v); }, f: v => { f = v; qual = 0; aperta("f", v); mostra(dadosFolha()); }, jeito: v => { qual = +v; toque(); mostra(dadosFolha()); } },
    aoMudar: mostra,
    acao: () => {
      const j = r && r.jeitos[qual];
      if (!j) return false;
      const l = j.dias;
      mes = l[0].d.slice(0, 7);
      setTimeout(() => {
        A.ir("salario");
        muda(() => C.mudaRegra(D, () => l.forEach(x => { const y = garante(x.d.slice(0, 7)); if (y.modo === "horas") y["h" + x.t] = cent(y["h" + x.t] + x.h); else y.dias[x.d.slice(8)] = { t: x.t, h: x.h }; })), `${plural(l.length, "dia marcado", "dias marcados")}. Se mudar de ideia, toque no dia.`);
      });
    }
  });
}
/* ---------- à vista ou parcelado ---------- */
function fVista(e = {}) {
  let n = e.n || 10;
  const mostra = d => {
    const v = valor(d.v), p = valor(d.p), r = $("#res");
    if (!v || !p) { r.innerHTML = `<p class="nota" style="text-align:center">Digite o preço à vista e o valor de cada parcela.</p>`; return; }
    const x = C.comparaParcelas(v, p, n, taxasHoje()), [cara, t, sub] = x.total < v ? ["sim", "Parcelado sai mais barato", `As parcelas somam ${R(x.total)}, menos que o preço à vista.`] : x.melhor === "vista" ? ["sim", `À vista você economiza ${R(-x.ganho)}`, `Contando o que o dinheiro renderia no CDB enquanto você paga as parcelas.`] : x.melhor === "parcela" ? ["sim", `Parcelado sobra ${R(x.ganho)}`, "Se o dinheiro ficar no CDB e sair só na hora de cada parcela. Vale para quem não vai gastar ele no caminho."] : ["quase", "Dá quase no mesmo", "Escolha pelo que for mais fácil para você."];
    r.innerHTML = `<div class="veredito ${cara}" role="status">${ico(cara === "sim" ? "check" : "info")}<div><b>${t}</b><span>${sub}</span></div></div><div>${linha(`${n} parcelas de ${R(p)}`, x.total)}${x.dif > 0 ? linha("A mais que à vista", x.dif) : ""}${x.juros > 0.0005 ? `<div class="lin"><span>Juros escondidos na parcela</span><b>${pc(x.juros * 100, 2)} ao mês</b></div><div class="lin"><span>Empréstimo pessoal, na média</span><b>${pc(ultimoDe("credito"), 2)} ao mês</b></div>` : ""}</div><p class="nota">Com o CDI de ${pc(taxasHoje().cdi)} ao ano, já sem o imposto, e a primeira parcela em 30 dias.</p>`;
  };
  folha({
    titulo: "À vista ou parcelado", ok: "", foco: e.v ? '[name="p"]' : '[name="v"]',
    corpo: `<div class="duas">${campoDin("v", "Preço à vista", e.v)}${campoDin("p", "Cada parcela", e.p)}</div><div><h3 class="sub">Em quantas vezes</h3>${fichas("n", [2, 3, 4, 5, 6, 8, 10, 12, 18, 24].map(x => [String(x), x + "x"]), String(n))}</div><div id="res"></div>`,
    cliques: { n: v => { n = +v; aperta("n", v); mostra(dadosFolha()); } }, aoMudar: mostra
  });
}
/* ---------- simular a casa ---------- */
// faixas do Minha Casa, Minha Vida em 2026: até esta renda da família, os juros costumam ficar por aqui, e este é o maior preço
const FAIXAS = [[3200, 4.5, 275000], [5000, 6, 275000], [9600, 8, 400000], [13000, 10, 600000], [Infinity, 12, 0]];
/** Guarda a simulação e cria a meta da entrada, se ainda não tiver uma. */
function guardaSimulacao(x) {
  const m = D.metas.find(y => !y.feita && chaveIcone(y) === "casa");
  toque();
  muda(() => { D.casa = x; if (!m && x.entrada > 0) D.metas.push({ id: nid(), nome: "Entrada da casa", alvo: x.entrada, guardado: 0, ate: null, feita: false, segredo: false, hist: [] }); }, !m && x.entrada > 0 ? "Guardei a simulação e criei a meta da entrada" : "Simulação guardada");
}
function fCasa(e) {
  const m = D.metas.find(x => !x.feita && chaveIcone(x) === "casa"), k = e || D.casa || {}, ja = m ? cent(m.guardado + doFgts(m)) : 0;
  let anos = k.anos || 35, tipo = k.tipo || "sac", mexeu = !!(e || D.casa);
  const mostra = d => {
    const v = valor(d.v), e = valor(d.e) || 0, renda = valor(d.r) || 0, fx = FAIXAS.find(x => renda <= x[0]), r = $("#res");
    if (renda && !mexeu) $('#folha [name="j"]').value = fmtHoras(fx[1]);
    const j = valor($('#folha [name="j"]').value) || 0;
    if (!v) { r.innerHTML = `<p class="nota" style="text-align:center">Digite o preço da casa para ver a parcela.</p>`; return; }
    const x = C.financia(v, e, j, anos, tipo);
    if (!x) { r.innerHTML = `<p class="nota" style="text-align:center">A entrada já paga a casa toda.</p>`; return; }
    const cabe = renda ? C.cabeNaRenda(renda, j, anos, tipo) : 0, ok = renda >= x.renda;
    r.innerHTML = `<div class="promessa"><span>Primeira parcela</span><b>${R(x.primeira)}</b><span>${tipo === "sac" ? `Vai caindo até ${R(x.ultima)} na última` : "Igual do começo ao fim"}</span></div>
      ${renda ? `<div class="veredito ${ok ? "sim" : "quase"}">${ico(ok ? "check" : "info")}<div><b>${ok ? "Cabe na renda" : `Pede renda de ${R(x.renda)}`}</b><span>${ok ? "A primeira parcela não passa de 30% da renda da família." : `Com a renda de hoje, o banco costuma financiar até ${R(cabe)}. Falta uma entrada de ${R(cent(Math.max(0, v - cabe)))}.`}</span></div></div>` : ""}
      <div>${linha("Financiado", x.p)}${linha("Juros até o fim", x.juros)}${linha("Total das parcelas", x.total)}${m && e > ja ? linha("Falta para a entrada", cent(e - ja)) : ""}</div>${renda && fx[2] && v > fx[2] ? `<p class="nota">Nesta renda, o Minha Casa, Minha Vida vai até ${R(fx[2])}.</p>` : ""}<p class="nota">Simulação sem os seguros e a taxa do banco, que somam um pouco na parcela. Os juros são os do programa em 2026: confirme na Caixa.</p>`;
  };
  folha({
    titulo: "Simular a casa", ok: "Guardar esta simulação", foco: k.valor ? "" : '[name="v"]',
    corpo: grande("v", k.valor, "Preço da casa") + `<div class="duas">${campoDin("e", "Entrada", k.entrada != null ? k.entrada : m ? m.alvo || ja : null)}${campoDin("r", "Renda da família", k.renda || D.sal.bruto || null)}</div><div class="duas">${campo("j", "Juros por ano, em %", fmtHoras(k.juros || FAIXAS.find(x => (D.sal.bruto || 3000) <= x[0])[1]), 'inputmode="decimal"')}<label class="campo"><span>Parcela</span><select name="t"><option value="sac" ${tipo === "sac" ? "selected" : ""}>Vai caindo</option><option value="price" ${tipo === "price" ? "selected" : ""}>Sempre igual</option></select></label></div><div><h3 class="sub">Em quantos anos</h3>${fichas("anos", [10, 15, 20, 25, 30, 35].map(x => [String(x), String(x)]), String(anos))}</div><div id="res"></div>`,
    cliques: { anos: v => { anos = +v; aperta("anos", v); mostra(dadosFolha()); } },
    aoMudar: d => { if (document.activeElement && document.activeElement.name === "j") mexeu = true; if (d.t) tipo = d.t; mostra(d); },
    acao: d => {
      const v = valor(d.v), e = valor(d.e) || 0;
      if (!v) return "Digite o preço da casa.";
      guardaSimulacao({ valor: v, entrada: e, juros: valor(d.j) || 8, anos, tipo });
      casca.setState({ ...casca.daCasa(), ...(valor(d.r) ? { cR: valor(d.r) } : {}) });
    }
  });
}

/* ---------- calendário do dinheiro ---------- */
let mesC = mesHoje(), diaC = hoje();
const mil = v => (v >= 9999.5 ? Math.round(v / 1000) + " mil" : Math.round(v).toLocaleString("pt-BR"));
/** O que tem no dia tocado, e quanto a pessoa deve ter nele. */
function doDia(y) {
  const h = hoje(), n = diasEntre(h, diaC), fer = C.feriados(+diaC.slice(0, 4))[diaC], l = y ? y.l : [], VERBO = { entrou: "caiu", saiu: "", cai: diaC < h ? "ainda não caiu" : "cai", vence: diaC < h ? "venceu" : "vence", guarda: "guardar", volta: "vai devolver", data: "" };
  const abre = { entrou: "editReceb", saiu: "editGasto", cai: "editReceb", vence: "editConta", guarda: "editMeta", volta: "editDeve", data: "editData" };
  const tem = n > 0 && n <= 730 && (D.sal.bruto || pendentes().length) ? C.previsao(D, h, n, cent(quantoTem() + investido()))[n].v : null, w = D.sal.meses[mesC], hx = w && w.modo !== "horas" && w.dias[diaC.slice(8)];
  const it = a => { const id = a.t === "vence" ? a.id.split("@")[0] : a.id, m = a.meta && acha(D.metas, a.meta), ic = a.t === "saiu" ? icCat(a.cat) : a.t === "guarda" ? icMeta(m) : `<span class="ic e-${a.t}">${ico({ entrou: "nota", cai: "nota", vence: "recibo", volta: "pessoas", data: "bandeira" }[a.t])}</span>`; return `<${id ? `button data-a="${abre[a.t]}" data-id="${esc(id)}"` : "div"} class="item menu">${ic}<span class="meio"><b>${esc(m ? nomeMeta(m) : a.t === "cai" || a.t === "entrou" ? juntaNomes([a]) : a.nome)}</b>${VERBO[a.t] ? `<small class="${a.tarde ? "menos-v" : ""}">${VERBO[a.t]}</small>` : ""}</span>${a.v ? `<span class="dir"><b class="${["entrou", "cai", "volta"].includes(a.t) ? "mais-v" : ""}">${["entrou", "cai", "volta"].includes(a.t) ? "+ " : ""}${R(a.v)}</b></span>` : ""}</${id ? "button" : "div"}>`; };
  return `<section class="cartao" id="dodia"><div class="topo"><div><h2>${n === 0 ? "Hoje" : `${DIAS[dataDe(diaC).getDay()].replace(/^./, c => c.toUpperCase())}, ${+diaC.slice(8)}`}</h2><small>${[fer, hx ? `${fmtHoras(hx.h)} h a ${hx.t}%` : ""].filter(Boolean).join(", ") || (n === 0 ? `${DIAS[dataDe(diaC).getDay()]}, ${diaMes(diaC)}` : quando(diaC))}</small></div>${tem != null ? `<div class="dir"><b class="num">${R(tem)}</b><small>deve ter no dia</small></div>` : ""}</div>${l.map(it).join("") || `<p style="padding:6px 0 2px">${diaC > h ? "Nada marcado." : "Nada anotado."}</p>`}<button class="bot leve larg" data-a="noDia" style="margin-top:12px">${ico("mais")}${diaC > h ? "Lançar neste dia" : "Anotar neste dia"}</button></section>`;
}

/* ---------- datas ---------- */
const quantosDias = n => (n > 0 ? `<b>${n.toLocaleString("pt-BR")}</b>${n === 1 ? "dia" : "dias"}` : n ? "<b>já</b>foi" : "<b>é</b>hoje");
function fDatas() {
  folha({
    titulo: "Datas e folga", ok: "",
    corpo: `<div>${[...D.datas].sort((a, b) => (a.data < b.data ? -1 : 1)).map(x => { const n = diasEntre(hoje(), x.data), f = C.fimDaData(x), v = n > 0 && n <= 730 && (D.sal.bruto || pendentes().length) ? C.previsao(D, hoje(), n, cent(quantoTem() + investido()))[n].v : null; return `<button type="button" class="item menu" data-a="editData" data-id="${esc(x.id)}"><span class="faltam">${quantosDias(n)}</span><span class="meio"><b>${esc(x.nome)}</b><small>${f > x.data ? entre(x.data, f) : `${diaMes(x.data)} de ${x.data.slice(0, 4)}`}${x.v ? `, ${R(x.v)} para gastar` : ""}</small></span>${v == null ? "" : `<span class="dir"><b>${R(v)}</b><small>deve ter</small></span>`}</button>`; }).join("")}</div><button type="button" class="bot leve larg" data-a="novaData">${ico("mais")}Marcar outra data</button><p class="nota">O app avisa uma semana antes e no dia.</p>`
  });
}
function fData(x) {
  folha({
    titulo: x ? "Editar data" : "Marcar uma data", ok: "Salvar", foco: x ? "" : '[name="nome"]',
    excluir: x && ["Excluir data", () => muda(() => D.datas.splice(D.datas.indexOf(x), 1), "Data excluída")],
    corpo: campo("nome", "O que é", x && x.nome, 'maxlength="40" placeholder="Folga, viagem, prova"') + `<div class="duas">${campo("data", "Que dia começa", x && x.data, 'type="date"')}${campo("ate", "Até (se durar)", x && x.ate, 'type="date"')}</div>${campoDin("v", "Quanto separar para gastar nela", x && x.v)}<p class="nota" id="pdia"></p>`,
    aoMudar: f => { const v = valor(f.v), n = C.ehData(f.data) && C.ehData(f.ate) && f.ate > f.data ? diasEntre(f.data, f.ate) + 1 : 1; $("#pdia").innerHTML = v ? `${n > 1 ? `São ${n} dias: dá <b>${R(cent(v / n))}</b> por dia. ` : ""}Esse dinheiro fica fora do que o app manda separar, e os gastos desses dias não contam no limite do mês.` : "O app conta os dias, mostra quanto você deve ter até lá e avisa uma semana antes."; },
    acao: f => {
      const nome = f.nome.trim(), v = valor(f.v);
      if (!nome) return "Escreva o que é.";
      if (!C.ehData(f.data)) return "Escolha o dia.";
      if (f.ate && (!C.ehData(f.ate) || f.ate < f.data)) return "O último dia vem depois do primeiro.";
      if ((f.ate || f.data) < hoje()) return "Esse dia já passou.";
      const base = { nome, data: f.data };
      if (f.ate && f.ate > f.data) base.ate = f.ate;
      if (v) base.v = v;
      muda(() => { if (x) { const y = acha(D.datas, x.id); delete y.ate; delete y.v; Object.assign(y, base); } else D.datas.push({ id: nid(), ...base }); }, x ? "Data atualizada" : f.data > hoje() ? `Contando: ${plural(diasEntre(hoje(), f.data), "dia", "dias")}` : "Data marcada");
      if (nat && D.avisos.datas && !podeAvisar()) nat.pedirAvisos();
    }
  });
}

/* ---------- resumo da semana ---------- */
/** Na segunda e na terça, a semana que interessa ainda é a que acabou no domingo. */
const semanaDoResumo = () => { const s = C.segundaDe(hoje()), d = dataDe(hoje()).getDay(); return d === 1 || d === 2 ? C.somaDias(s, -7) : s; };
function fSemana(seg = semanaDoResumo()) {
  const h = hoje(), x = C.semana(D, seg), antes = C.semana(D, C.somaDias(seg, -7)), alto = Math.max(...x.dias.map(d => d.v), 1), acabou = x.fim <= h, dif = cent(x.gastou - antes.gastou);
  const D3 = d => DIAS[dataDe(d).getDay()].slice(0, 3), prox = C.somaDias(seg, 7), ate = C.somaDias(h, 7), data = proximasDatas()[0];
  const nome = seg.slice(0, 7) === x.fim.slice(0, 7) ? `${+seg.slice(8)} a ${diaMes(x.fim)}` : `${+seg.slice(8)} de ${mesDe(seg).slice(0, 3)} a ${+x.fim.slice(8)} de ${mesDe(x.fim).slice(0, 3)}`;
  const vem = seg < C.somaDias(C.segundaDe(h), -7) ? [] : [
    ...pendentes().filter(r => r.data >= h && r.data <= ate).map(r => ({ data: r.data, t: juntaNomes([r]), s: "cai", v: r.prev })),
    ...[mesHoje(), somaMes(mesHoje(), 1)].flatMap(m => C.contasDe(D, m)).filter(c => !c.gasto && c.data >= h && c.data <= ate).map(c => ({ data: c.data, t: c.nome, s: "vence", v: c.valor }))
  ].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0)).slice(0, 5);
  let dia = "";
  const gastos = () => {
    const l = D.gastos.filter(g => (dia ? g.data === dia : g.data >= seg && g.data <= x.fim)).sort((a, b) => b.valor - a.valor);
    if (!l.length) return dia ? `<p class="nota">Nada anotado neste dia.</p>` : "";
    return `<h3 class="sub">${dia ? `${DIAS[dataDe(dia).getDay()].replace(/^./, c => c.toUpperCase())}, ${diaMes(dia)}` : l.length > 3 ? "Os maiores gastos" : "Os gastos"}</h3>` + (dia ? l : l.slice(0, 3)).map(g => linhaGasto(g).replace("<button ", '<button type="button" ').replace("<small>", dia ? "<small>" : `<small>${D3(g.data)}${g.nome === g.cat && !g.conta && !g.mov ? "" : ", "}`)).join("");
  };
  folha({
    titulo: "Sua semana", ok: "Fechar", acao: () => {},
    corpo: `<div class="anoc" style="margin-top:0"><button type="button" data-f="ir" data-v="${C.somaDias(seg, -7)}" aria-label="Semana anterior">${ico("esq")}</button><b class="datas">${nome}</b><button type="button" data-f="ir" data-v="${prox}" aria-label="Próxima semana" ${prox > h ? "disabled" : ""}>${ico("dir")}</button></div>
      <div class="promessa"><span>${acabou ? "Gastou na semana" : "Gastou até agora"}</span><b>${R(x.gastou)}</b>${acabou && antes.gastou > 0 && !D.ui.oculto && Math.abs(dif) >= 1 ? `<span>${fmt(Math.abs(dif))} a ${dif > 0 ? "mais" : "menos"} que na semana anterior</span>` : ""}</div>
      <div class="colunas sete">${x.dias.map(d => `<button type="button" data-f="dia" data-v="${d.data}" aria-pressed="false" aria-label="${DIAS[dataDe(d.data).getDay()]}: ${R(d.v)}"><span class="col"><small>${d.v ? (D.ui.oculto ? "••" : Math.round(d.v).toLocaleString("pt-BR")) : ""}</small><i style="height:${(d.v / alto * 100).toFixed(1)}%"></i></span>${D3(d.data)}</button>`).join("")}</div>
      <div id="gsem">${gastos()}</div>
      ${x.entrou > 0 || x.guardou > 0 ? `<div>${x.entrou > 0 ? linha("Entrou", x.entrou) : ""}${x.guardou > 0 ? linha("Foi para as metas", x.guardou) : ""}</div>` : ""}
      ${vem.length ? `<div><h3 class="sub">Nos próximos 7 dias</h3>${vem.map(v => `<div class="item sem"><span class="meio"><b>${esc(v.t)}</b><small>${v.s} ${quando(v.data)}</small></span><span class="dir"><b>${R(v.v)}</b></span></div>`).join("")}</div>` : ""}
      ${data ? `<p class="nota" style="text-align:center;font-size:15px">${esc(data.nome)}: ${diasEntre(h, data.data) ? `${diasEntre(h, data.data) === 1 ? "falta" : "faltam"} <b>${plural(diasEntre(h, data.data), "dia", "dias")}</b>` : "<b>é hoje</b>"}</p>` : ""}
      ${acabou || x.n ? "" : `<p class="nota" style="text-align:center">Nada anotado nesta semana.</p>`}<button type="button" class="bot leve larg" data-a="novo">${ico("mais")}Anotar um gasto</button>`,
    cliques: { ir: s => fSemana(s), dia: d => { dia = dia === d ? "" : d; $$('[data-f="dia"]', $("#folha")).forEach(b => b.setAttribute("aria-pressed", b.dataset.v === dia)); $("#gsem").innerHTML = gastos(); } }
  });
  if (acabou && seg > D.ui.semV) { D.ui.semV = seg; salvar(); desenha(); }
}

/* ---------- resumo do mês ---------- */
/** Nos primeiros dias do mês, o que interessa é o mês que acabou. */
const mesDoResumo = () => { const a = somaMes(mesHoje(), -1), r = C.resumo(D, a); return mesR || (+hoje().slice(8) <= 7 && (r.entrou || r.gastou) ? a : mesHoje()); };
function viuMes() { const m = mesDoResumo(); if (m < mesHoje() && m > D.ui.mesV) { D.ui.mesV = m; salvar(); } }
function seguraMeses() {
  const tem = cent(quantoTem() + investido()), x = C.segura(D, hoje(), tem);
  if (!x || tem <= 0) return "";
  const n = x.meses, t = n >= 24 ? Math.floor(n / 12) + " anos" : n >= 1.95 ? Math.floor(n + 0.05) + " meses" : n >= 0.95 ? "1 mês" : Math.max(1, Math.round(n * 30)) + " dias";
  return `<section class="cartao segura"><span class="faltam"><b>${t.split(" ")[0]}</b>${t.split(" ")[1]}</span><div><h2>Quanto o seu dinheiro segura</h2><p class="nota">Você gasta perto de ${R(x.media)} por mês. Com ${R(tem)}, dá para ficar esse tempo sem receber.</p></div></section>`;
}
/* ---------- como usar ---------- */
/** Tudo que o app faz: ícone, nome, como se usa, e o que o botão Abrir faz. */
const GUIA = [
  ["Todo dia", [
    ["agentes", "Agentes", "Seis agentes conferem os seus números: gastos, contas, salário, metas, compras e previsão. Toque em um para ver o que ele achou, o que faz sozinho e o que dá para perguntar. O X esconde por 7 dias.", "ir", "agentes"],
    ["conversa", "Pergunte ou anote", "No Painel, escreva ou fale. Pergunte: quanto gastei esta semana, quando cai o salário, quanto vou ter na folga, posso comprar um tênis de 300. Se não for pergunta, o app anota.", "perguntar"],
    ["mais", "Anotar um gasto", "Toque no + aqui embaixo, ponha o valor e escolha a categoria. Os gastos que você mais repete aparecem prontos.", "novo"],
    ["conversa", "Pedir ao Claude", "O app escreve um resumo com os seus números, sem nomes, e abre o Claude com ele pronto. Você lê antes e decide se envia.", "claude"],
    ["voz", "Falar com o app", "Toque no microfone e diga: mercado 45 reais, guardei 300 no CDB, emprestei 50 pro João, trabalhei domingo a 100%. Ou faça uma pergunta: ele responde falando.", "falar"],
    ["etiqueta", "Posso comprar?", "Digite o preço, à vista ou em parcelas. O app diz se dá, quando dá, qual meta atrasa e quantos dias de trabalho custa.", "posso"],
    ...(PC ? [] : [["repete", "Segurar o dedo", "No Extrato, segure o dedo em um gasto. Dá para trocar a categoria, anotar de novo, rachar, virar conta fixa ou excluir, sem abrir nada.", "verGastos"]]),
    ["resumo", "Anotar vários", "Esqueceu de anotar uns dias? Escreva um em cada linha: uber 22, mercado 85 ontem, farmácia 34 dia 12. O app mostra o que entendeu antes de anotar.", "varios"],
    ["pessoas", "Rachar a conta", "Pagou para todo mundo? Ao anotar, ligue Rachar com alguém e escreva os nomes. No gasto fica a sua parte, e a dos outros vai para Quem me deve, com a mensagem pronta.", "rachar"],
    ["repete", "Comprar parcelado", "Ao anotar, toque em Parcelado e escolha em quantas vezes. O app divide, avisa em cada vencimento e já conta com as parcelas nos próximos meses.", "novo"],
    ["coracao", "Desejos", "Uma lista do que você quer comprar. O app diz em que dia cada coisa cabe no seu dinheiro.", "ir", "desejos"],
    ["carro", "Carro ou moto", "Em Desejos, escolha a marca, o modelo e o ano. O app busca o preço na tabela FIPE e lê o novo sozinho todo mês.", "fipe"],
    ["balanca", "À vista ou parcelado", "Digite os dois preços. O app compara, contando o que o dinheiro renderia, e mostra os juros escondidos na parcela.", "vista"],
    ["lupa", "Procurar um gasto", "No Extrato, em Gastos, escreva o nome ou o valor. Ele procura em todos os meses.", "verGastos"],
    ["limite", "Quanto dá para gastar hoje", "Fica no Painel. Dê um limite para o mês, e o app divide pelos dias que faltam e desconta o que você já gastou hoje.", "ir", "limites"]]],
  ["Quando o dinheiro cai", [
    ["nota", "Marcar o que caiu", "No Painel, toque em Já caiu. Veio diferente? Toque em Outro valor e ponha o certo.", "verReceb"],
    ["habito", "Guardar todo mês", "Escolha a meta, uma parte do pagamento ou do adiantamento, e até quando. No dia, o app diz quanto guardar. Guardou no banco, toque em Guardei.", "ir", "habitos"],
    ["cofre", "Separar para as metas", "O app divide o que sobra pelas metas, na ordem da lista. As contas e o limite do mês ficam de fora.", "ir", "metas"],
    ["ponto", "Horas extras", "Em Horas, toque nos dias que fez a 100% ou a 70%, ou passe o dedo por cima. O app mostra quanto vai cair e em que data: o que passa do dia 20 entra na folha seguinte.", "ir", "salario"],
    ["ponto", "Simular extras", "Escolha quantos dias a 100% e a 70%. O app diz quanto cai limpo a mais, e em que data.", "simular"],
    ["degraus", "Quantos dias trabalhar", "Diga quanto quer a mais e em qual pagamento. O app mostra quantos domingos, feriados ou sábados dão esse valor e, se você quiser, marca no calendário.", "ganhar"],
    ["recibo", "Conferir o holerite", "Copie as linhas do holerite. O app compara com os dias que você marcou, mostra o que faltou e escreve a mensagem para a empresa.", "conferir"],
    ["nota", "Dia do pagamento", "O app calcula o quinto dia útil, com sábado, domingo e feriado. Se o seu é outro dia, mude aqui.", "cfgSalario"],
    ["cofre", "13º, férias e FGTS", "Mostra quanto e quando cai cada um, já com os descontos.", "ir", "direitos"]]],
  ["Para guardar", [
    ["alvo", "Metas", "Crie com valor, ou sem valor certo, só para ir guardando. Toque na meta para mudar o prazo, a ordem e onde o dinheiro fica.", "ir", "metas"],
    ["plano", "Plano das metas", "Mostra quanto separar em cada pagamento e quando cada meta fica pronta.", "plano"],
    ["broto", "Sobrou dinheiro", "Compara quanto rende cada opção e diz se é boa no curto ou no longo prazo. Guardou em alguma? Toque em Já guardei.", "ir", "sobra"],
    ...(D.troco ? [["porco", "Cofrinho do troco", "Um gasto de 47 vira 50, e os 3 vão para uma meta. Quando juntar um pouco, o app lembra de guardar.", "cofrinho"]] : []),
    ["casa", "Simular a casa", "Ponha o preço, a entrada e a renda da família. O app mostra a parcela e se ela cabe na renda.", "casa"],
    ["sobe", "Quanto já rendeu", "Na meta, diga onde o dinheiro fica, e o app estima o rendimento. Em Quanto tem hoje?, você acerta pelo valor do banco.", "ir", "metas"]]],
  ["Para se planejar", [
    ["contagem", "Datas e folga", "Marque a folga, uma viagem ou uma prova. O app conta os dias e mostra quanto você deve ter até lá. Se puser quanto quer gastar, ele separa esse dinheiro e diz quanto dá por dia.", "datas"],
    ["calendario", "Calendário", "No Extrato, em Calendário, veja o que cai e o que vence em cada dia. Toque em um dia para ver tudo e quanto você deve ter nele.", "ir", "calendario"],
    ["pessoas", "Quem me deve", "Emprestou dinheiro? Anote para quem e o dia de pagar. O app lembra você e já tem a mensagem pronta para mandar.", "ir", "deve"],
    ["recibo", "Contas fixas", "Internet, celular, aluguel e parcelas. O app avisa no vencimento, e você marca quando pagar.", "novaConta"],
    ["semana", "Resumo da semana", "Todo domingo, o app avisa quanto você gastou, quanto guardou e quanto falta para a sua data. Aqui, toque em um dia para ver os gastos dele.", "semana"],
    ["broto", "Simular o futuro", "Arraste os controles: gastar menos, trabalhar mais domingos, uma renda a mais ou uma compra. O app mostra quanto você teria em um ano e o que muda nas metas.", "ir", "futuro"],
    ["resumo", "Gráficos", "Toque em uma categoria, em um dia da semana ou em um lugar, e os outros gráficos mudam junto.", "ir", "graficos"],
    ["limite", "Limites e categorias", "Um controle para cada categoria, com a sua média marcada. Embaixo, crie até quatro categorias suas, com nome e desenho.", "ir", "limites"],
    ["resumo", "Resumo do mês", "O que entrou, saiu, sobrou e o que mais pesou. Mostra também quanto os gastos pequenos e os por impulso somaram. Todo dia 1º, o app avisa que o mês fechou.", "ir", "mes"],
    ["sobe", "Daqui para frente", "No Painel, passe o dedo no gráfico e veja quanto fica livre em cada dia. Embaixo, o que cai, o que vence e o que guardar.", "ir", "inicio"],
    ["tabela", "Planilha do Excel", "Sai com uma aba para cada assunto. O resumo por mês já vem calculado.", "planilha"]]],
  ["No celular", [
    ...(temConta() ? [["pessoas", "Usar também no PC", "Crie a sua conta com e-mail e senha. O celular e o PC ficam com os mesmos dados, e os dois funcionam sem internet.", "conta"]] : []),
    ["telinha", "Quadros na tela inicial", "São dois: o dinheiro livre e as metas. Em Ajustes, toque no que quiser pôr.", "ir", "ajustes"],
    ["banco", "Ligar o banco", "O app lê o saldo e o extrato sozinho, uma vez por dia, e avisa quando cai dinheiro.", "banco"],
    ["sino", "Botões nos avisos", "Já caiu, Paguei e Trabalhei aparecem na própria notificação. Um toque, e o app anota.", "ir", "ajustes"],
    ["olho", "Esconder os valores", "Toque no olho, lá em cima. O nome das metas surpresa também some.", "olho"],
    ["cadeado", "Senha e cor do app", "Em Ajustes, ligue a senha do celular, mude a cor e escolha o modo escuro.", "ir", "ajustes"]]],
  ["Para não perder nada", [
    ...(nat && nat.nuvem ? [["nuvem", "Cópia no Google Drive", "Escolha o Drive uma vez, e o app atualiza o arquivo sozinho. Se o celular quebrar ou sumir, os dados continuam na sua conta.", "nuvem"]] : []),
    ["copia", "Cópia automática", "O app guarda um arquivo por dia em Download, na pasta Meu Dinheiro.", "copiaAuto"],
    ["abrir", "Voltar os dados", "Trocou de celular ou apagou o app? Instale de novo e, no Painel, toque em Já usava o app. A cópia pode estar no Google Drive ou em Download.", "ir", "ajustes"],
    ["baixar", "Versão nova", "O app procura sozinho. Quando achar, toque em Atualizar: os seus dados continuam.", "procurarVersao"]]]
];
if (PC) GUIA.splice(GUIA.findIndex(x => x[0] === "No celular"), 2, ["Neste computador", [
  ["pessoas", "Os mesmos dados do celular", "O que você anota aqui aparece no celular, e o contrário também. Sem internet, os dois funcionam, e os dados se juntam quando ela voltar.", "conta"],
  ["olho", "Esconder os valores", "Clique no olho, lá em cima. O nome das metas surpresa também some.", "olho"],
  ["cadeado", "Senha e cor do app", "Em Ajustes, mude a senha de abrir, a cor e o modo escuro. A cor daqui pode ser outra.", "ir", "ajustes"],
  ["copia", "Salvar uma cópia", "Um arquivo com todos os seus dados, para guardar onde quiser.", "exportar"]]]);
else if (IPHONE) { // o que é só do Android sai, e entra o jeito do iPhone
  GUIA.splice(GUIA.findIndex(x => x[0] === "No celular"), 2, ["No iPhone", [
    ["sino", "Avisos no Calendário", "O app põe os dias de receber, de pagar e de guardar no Calendário do iPhone, com alarme. Quando mudar alguma data, coloque de novo.", "noCalendario"],
    ["voz", "Falar em vez de digitar", "Toque no microfone daqui e depois no microfone do teclado. Fale, por exemplo: mercado 45 reais.", "falar"],
    ["banco", "Ligar o banco", "O app lê o saldo e o extrato quando você abre.", "banco"],
    ["olho", "Esconder os valores", "Toque no olho, lá em cima. O nome das metas surpresa também some.", "olho"],
    ["cadeado", "Senha e cor do app", "Em Ajustes, crie uma senha de 4 números, mude a cor e escolha o modo escuro.", "ir", "ajustes"]]],
  ["Para não perder nada", [
    ["copia", "Salvar uma cópia", "Uma vez por mês, salve o arquivo em Arquivos, no iCloud, ou mande para você no WhatsApp. O app lembra.", "exportar"],
    ["abrir", "Voltar os dados", "Trocou de aparelho ou apagou o app? Instale de novo e toque em Já usava o app. Também serve para trazer os dados do Android.", "importar"]]]);
}
const telaGuia = () => GUIA.map(([t, l]) => `<section class="cartao"><div class="topo"><h2>${t}</h2></div>${l.map(([i, n, d, a, id = ""]) => `<details class="como"><summary><span class="ic">${ico(i)}</span><b>${n}</b>${ico("dir")}</summary><p>${d}</p><button class="bot leve peq" data-a="${a}" data-id="${id}">Abrir</button></details>`).join("")}</section>`).join("");

/* ---------- no iPhone: cópia de tempos em tempos e avisos no Calendário ---------- */
const pedeCopia = () => D.receb.length + D.gastos.length + D.metas.length >= 3 && (!D.ui.copiaEm || diasEntre(D.ui.copiaEm, hoje()) >= 30);
function fCalendario() {
  const l = C.paraCalendario(C.avisos(D, hoje(), horaAgora(), []));
  if (!l.length) return avisa("Ainda não há dias para pôr. Lance o seu salário ou uma conta fixa.");
  folha({
    titulo: "Pôr no Calendário", ok: "Abrir a lista do iPhone",
    corpo: `<p>${l.length === 1 ? "Vai 1 aviso" : `Vão ${l.length} avisos`}, com alarme na hora:</p><div>${l.slice(0, 4).map(x => `<div class="lin"><span>${esc(x.titulo)}</span><b>${curto(x.data)}</b></div>`).join("")}${l.length > 4 ? `<p class="nota" style="margin-top:8px">E mais ${l.length - 4}.</p>` : ""}</div>
      <p class="nota" style="font-size:15px">Na lista que abrir, escolha <b>Calendário</b>. Se ele não aparecer, escolha <b>Salvar em Arquivos</b>, abra o arquivo e toque em <b>Adicionar Tudo</b>.</p>`,
    acao: () => { nat.salvarArquivo("Meu Dinheiro.ics", "text/calendar", C.calendario(l, new Date())); D.ui.calEm = hoje(); salvar(); desenha(); }
  });
}

/* ---------- cópia automática ---------- */
/** Se o celular consegue guardar a cópia, se está ligada e de quando é a última. */
function copiaDoCelular() {
  let c = null;
  try { c = nat && nat.copia ? JSON.parse(nat.copia()) : null; } catch (e) { /* não consegue */ }
  const x = c || { pode: false, ligada: false, quando: 0 };
  return { ...x, pede: x.pode && !x.ligada && !D.ui.semCopia && D.receb.length + D.gastos.length + D.metas.length >= 3 };
}
function fCopia() {
  const c = copiaDoCelular();
  if (!c.pode) return avisa(nat ? "Precisa do Android 10 ou mais novo. Use Salvar cópia de segurança." : "Só funciona no app instalado");
  if (c.ligada) return avisa("A cópia automática já está ligada");
  folha({
    titulo: "Proteger os seus dados", ok: "Ligar a cópia",
    corpo: `<p class="nota" style="font-size:15px">Os dados ficam só neste celular: se o app for apagado, eles somem junto. Com a cópia ligada, o app guarda um arquivo por dia em <b>Download</b>, na pasta <b>Meu Dinheiro</b>, e fica com os últimos 7 dias.</p><p class="nota" style="font-size:15px">O arquivo não tem senha. Quem mexer nos arquivos do celular consegue ler.</p><button type="button" class="link larg" data-f="nao">Agora não</button>`,
    cliques: { nao: () => { fecha(); D.ui.semCopia = true; salvar(); desenha(); avisa("Dá para ligar depois, em Ajustes"); } },
    acao: () => { ligaCopia(true); }
  });
}
function ligaCopia(sim) {
  D.ui.semCopia = !sim;
  salvar();
  const ok = nat.ligarCopia(sim);
  desenha();
  avisa(!ok ? "Este celular não deixou guardar a cópia" : !sim ? "Cópia automática desligada" : copiaDoCelular().quando ? "Cópia ligada. A primeira já está guardada." : "Cópia ligada. Ela começa quando você anotar algo.");
}

/* ---------- cópia no Google Drive ---------- */
/**
 * O arquivo que a pessoa escolheu: se está ligado, onde fica (drive, celular ou outro), de quando é a última cópia,
 * se a última tentativa falhou e se parou de vez. Quem guarda isso é o Android (Nuvem.java).
 */
function copiaNaNuvem() {
  let c = null;
  try { c = nat && nat.nuvem ? JSON.parse(nat.nuvem()) : null; } catch (e) { /* não consegue */ }
  const x = c || { ligada: false, lugar: "", quando: 0, falhou: false, parou: false, internet: true };
  return { ...x, pode: !!c, pede: !!c && !x.ligada && !D.ui.semNuvem && D.receb.length + D.gastos.length + D.metas.length >= 3 };
}
const quandoFoi = ms => { const d = new Date(ms); return `${quando(iso(d))}, às ${d.toTimeString().slice(0, 5)}`; };
const nuvemNome = n => (n.lugar === "outro" ? "Cópia na nuvem" : "Cópia no Google Drive");
const nuvemUltima = n => (n.quando ? `A última foi ${quandoFoi(n.quando)}` : n.falhou ? "A primeira ainda não foi. O app tenta de novo" : "Começa quando você anotar algo");
const nuvemDiz = n => (!n.ligada ? "Se o celular quebrar, os dados ficam na sua conta" : n.lugar === "celular" ? "O arquivo ficou no celular. Escolha o Drive" : n.parou ? "Parou. Toque para arrumar" : nuvemUltima(n));
const PASSOS_DRIVE = `<ol class="ordem"><li>Toque em <b>Escolher no Drive</b>, aqui embaixo.</li><li>Na tela que abrir, toque nos três risquinhos, em cima, e escolha <b>Drive</b>.</li><li>Entre em <b>Meu Drive</b> e toque em <b>Salvar</b>.</li></ol>`;
/** Abre a tela de arquivos do Android. A resposta chega em nuvemMudou. */
const escolheNuvem = () => { nat.escolherNuvem(); return false; };
function fNuvem() {
  const n = copiaNaNuvem();
  if (!n.pode) return avisa("Só funciona no app instalado");
  const parar = `<button type="button" class="link larg" data-f="parar">Parar de copiar</button>`, cliques = { trocar: () => escolheNuvem(), tentar: () => copiaJa(), parar: () => fPararNuvem() };
  if (!n.ligada) return folha({
    titulo: "Cópia no Google Drive", ok: "Escolher no Drive", nuvem: true, acao: escolheNuvem,
    corpo: `<p class="nota" style="font-size:15px">Se o celular quebrar ou sumir, os seus dados continuam na sua conta do Google. Você escolhe o lugar uma vez, e o app atualiza o arquivo sozinho.</p>${PASSOS_DRIVE}<p class="nota">O app só alcança esse arquivo, e mais nada do seu Drive. O arquivo não tem senha: não salve em uma pasta que você divide com alguém.</p>`
  });
  if (n.lugar === "celular") return folha({
    titulo: "O arquivo ficou no celular", ok: "Escolher no Drive", nuvem: true, acao: escolheNuvem, cliques,
    corpo: `<p class="nota" style="font-size:15px">Assim, se o celular quebrar, a cópia vai junto. Escolha de novo, e desta vez no Drive.</p>${PASSOS_DRIVE}${parar}`
  });
  if (n.parou) return folha({
    titulo: "A cópia parou", ok: "Escolher no Drive", nuvem: true, acao: escolheNuvem, cliques,
    corpo: `<p class="nota" style="font-size:15px">${n.quando ? `A última foi ${quandoFoi(n.quando)}. ` : ""}O arquivo saiu do lugar, ou o celular tirou o acesso do app. Escolha o Drive de novo, e a cópia volta.</p>${PASSOS_DRIVE}<button type="button" class="link larg" data-f="tentar">Tentar de novo no mesmo arquivo</button>${parar}`
  });
  folha({
    titulo: nuvemNome(n), ok: "Copiar agora", nuvem: true, cliques, acao: () => { copiaJa(); return false; },
    corpo: `<div class="feito${n.falhou ? " espera" : ""}">${ico(n.falhou ? "nuvem" : "check")}<span>${nuvemUltima(n)}</span></div><p class="nota" style="font-size:15px">O arquivo se chama <b>meu-dinheiro-copia</b>. O app atualiza sozinho, pouco depois que você sai dele, quando tem internet.</p><p class="nota" style="font-size:15px">Trocou de celular? Instale o app, toque em <b>Já usava o app?</b> e escolha esse arquivo no Drive.</p><button type="button" class="link larg" data-f="trocar">Trocar o lugar</button>${parar}`
  });
}
/** O botão da janela enquanto o Drive responde. */
function nuvemEspera() {
  const b = F && F.nuvem && $("#fok");
  if (b) { b.disabled = true; b.textContent = "Copiando…"; }
}
function copiaJa() { nuvemEspera(); nat.copiarNuvem(); }
function fPararNuvem() {
  folha({
    titulo: "Parar a cópia?", ok: "Parar de copiar", perigo: true, corpo: `<p>O arquivo que já está lá continua, mas não recebe mais os dados novos.</p>`,
    acao: () => { nat.pararNuvem(); D.ui.semNuvem = true; salvar(); desenha(); avisa("Cópia desligada. Dá para ligar de novo em Ajustes"); }
  });
}
/** Resposta do Android: "copiando", "ligou", "copiou" ou "falhou". */
function nuvemMudou(r) {
  if (r === "copiando") return nuvemEspera();
  const n = copiaNaNuvem(), aberta = F && F.nuvem;
  if (n.ligada && D.ui.semNuvem) { D.ui.semNuvem = false; salvar(); }
  desenha();
  if (r === "falhou") {
    const t = !n.internet ? "Sem internet. O app tenta de novo sozinho." : n.ligada ? "Não deu para gravar agora. O app tenta de novo sozinho." : "Este lugar não deixou guardar a cópia. Escolha outro.";
    if (!aberta) return avisa(t);
    fNuvem();
    $("#folha .erro").textContent = t;
    return;
  }
  if (r === "ligou" && n.lugar === "celular") return fNuvem();
  if (aberta) fecha();
  avisa(!n.quando ? "Cópia ligada. Ela começa quando você anotar algo." : r === "copiou" ? "Cópia atualizada" : n.lugar === "drive" ? "Pronto! Seus dados já estão no Drive." : "Pronto! A cópia já está guardada.");
}

/* ---------- versão nova, pela pasta do Google Drive ---------- */
/** Uma versão mais nova que esta, se o app já achou. */
function versaoNova() {
  try { const v = nat && nat.versaoNova ? JSON.parse(nat.versaoNova() || "null") : null; return v && v.codigo > nat.codigo() ? v : null; } catch (e) { return null; }
}
let atualizando = false, procurando = false;
/** Algumas vezes por dia, o app confere a pasta sem a pessoa pedir. */
function versaoSeVelha() { if (nat && nat.procurarJa && nat.procurarJa()) procuraVersao(true); }
async function procuraVersao(quieto) {
  if (!nat || !nat.procurarVersao) { if (!quieto) avisa("Só funciona no app instalado"); return; }
  if (procurando) return;
  procurando = true;
  if (!quieto) avisa("Procurando versão nova...");
  const antes = versaoNova(), [s] = await pede(n => nat.procurarVersao(n)), v = versaoNova();
  procurando = false;
  if (!quieto) { if (v) fAtualizar(); else avisa(s === "200" ? "Você já tem a versão mais nova" : s === "rede" ? "Sem internet agora. Tente de novo daqui a pouco." : "Não deu para ler a pasta de atualizações. Tente mais tarde."); }
  if (JSON.stringify(antes) !== JSON.stringify(v) || !quieto) { if (F) redesenhar = true; else desenha(); }
}
function fAtualizar() {
  const v = versaoNova();
  if (!v) return procuraVersao();
  const pode = nat.podeInstalar();
  folha({
    titulo: "Versão " + v.nome, ok: pode ? "Atualizar agora" : "Permitir e atualizar", versao: true,
    corpo: `<ul class="lista">${String(v.novidades || "Melhorias no app").split(/\s*;\s*/).filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="nota" id="vtxt">${pode ? "Seus dados continuam. O app fecha e volta na versão nova." : "Só na primeira vez, o Android pergunta se o Meu Dinheiro pode instalar apps. Ligue a chave e volte para cá."}</p><div class="barra" id="vbarra" hidden><i style="width:0"></i></div>`
      + liga("sozinho", "Atualizar sozinho nas próximas", "No Android 12 ou mais novo, com o app fechado", D.ui.sozinho),
    aoMudar: f => { if (!!f.sozinho !== D.ui.sozinho) { D.ui.sozinho = !!f.sozinho; salvar(); } },
    acao: () => {
      if (nat.podeInstalar()) instala(); else nat.pedirInstalar();
      return false;
    }
  });
}
function instala() {
  if (atualizando) return;
  atualizando = true;
  andaVersao(0);
  nat.atualizar();
}
/** Voltou da tela do Android que deixa instalar: segue de onde parou, mesmo se o celular fechou o app no caminho. */
function continuaInstalando() {
  if (!nat || !nat.queriaInstalar || !nat.queriaInstalar() || !versaoNova()) return false;
  if (!F || !F.versao) fAtualizar();
  instala();
  return true;
}
/** O Android chama enquanto baixa. */
function andaVersao(p) {
  if (!F || !F.versao) return;
  $("#fok").disabled = true;
  $("#fok").textContent = p < 100 ? "Baixando..." : "Instalando...";
  $("#vbarra").hidden = false;
  $("#vbarra i").style.width = p + "%";
  $("#folha .erro").textContent = "";
  if (p >= 100) $("#vtxt").textContent = "O app vai fechar. Se não voltar sozinho, toque no aviso ou no ícone.";
}
/** O Android chama quando não deu certo. Quando dá, o app já fechou. */
function fimVersao(s) {
  atualizando = false;
  const texto = s === "rede" ? "A internet caiu. Tente de novo." : s === "arquivo" ? "O arquivo veio diferente do esperado e não foi instalado. Tente mais tarde." : s === "espaco" ? "Falta espaço no celular." : s === "cancelou" ? "A instalação foi cancelada." : "O Android não deixou instalar. Baixe pela pasta do Drive.";
  if (!F || !F.versao) return avisa(texto);
  $("#fok").disabled = false;
  $("#fok").textContent = "Tentar de novo";
  $("#vbarra").hidden = true;
  $("#folha .erro").textContent = texto;
  $("#vtxt").innerHTML = `<button type="button" class="link" data-a="site" data-id="pasta">Abrir a pasta do Drive</button>`;
}
const NOVIDADES = [ // versão das novidades, ícone, nome e explicação
  [3, "ponto", "Todos os meses", "Em Horas, marque os dias de qualquer mês do ano."],
  [3, "plano", "Plano das metas", "Mostra quanto separar em cada pagamento e quando cada meta fica pronta."],
  [3, "recibo", "Contas fixas", "No Extrato. O app avisa no dia do vencimento."],
  [3, "repete", "Gasto repetido", "Ao anotar um gasto, os mais comuns aparecem prontos para tocar."],
  [3, "olho", "Meta surpresa", "Com o olho fechado, o nome dela também some."],
  [4, "banco", "Ligar o banco", "Em Ajustes. O app lê o saldo e o extrato pelo Open Finance, sem pedir a senha do banco."],
  [5, "inicio", "Visual novo", "Saldo do banco no painel, metas com ícone e cor, e o calendário mais limpo. Em Ajustes, escolha a cor do app."],
  [5, "cofre", "13º, férias e FGTS", "Em Horas. O 13º já entra no plano das metas."],
  [5, "aliancas", "Metas por partes", "No casamento e na casa, separe salão, buffet, móveis e marque o que já pagou."],
  [5, "ponto", "Quando caem as extras", "Em Horas, escolha se as horas caem no mesmo pagamento ou um mês depois."],
  [6, "sobe", "Quanto você vai ter", "No Painel, passe o dedo no gráfico e veja o valor de cada dia."],
  [6, "etiqueta", "Posso comprar?", "Digite o preço e veja se dá, quando dá e qual meta atrasa."],
  [6, "broto", "Onde guardar", "Compare quanto rende cada opção e veja o dólar dos últimos 12 meses."],
  [6, "voz", "Falar um gasto", "Toque no microfone e diga: mercado 45 reais."],
  [6, "banco", "Banco todo dia", "O app lê o banco mesmo fechado e avisa quando cai dinheiro."],
  [6, "baixar", "Atualiza sozinho", "Quando sair versão nova, o app avisa e instala por cima, com um toque."],
  [6, "telinha", "Na tela do celular", "Em Ajustes, ponha o Meu Dinheiro na tela inicial."],
  [8, "broto", "Dicas por prazo", "Em Onde guardar, cada opção diz se é boa no curto ou no longo prazo."],
  [9, "habito", "Guardar todo mês", "Escolha uma parte do pagamento e até quando. O app lembra no dia, e o mês ganha um carimbo."],
  [9, "copia", "Cópia automática", "Um arquivo por dia no celular. Se apagar o app, dá para voltar tudo."],
  [9, "ponto", "Quinto dia útil", "O pagamento agora segue o quinto dia útil. Se o seu é outro dia, mude em Horas, no seu salário."],
  [9, "contagem", "Datas", "Marque a folga ou uma viagem. O app conta os dias e mostra quanto você deve ter até lá."],
  [9, "resumo", "Resumo do mês", "O que entrou, saiu, sobrou e o que mais pesou. Também vai para o Excel."],
  [9, "limite", "Limite por categoria", "No Extrato, toque em uma categoria. E dá para procurar um gasto em todos os meses."],
  [9, "telinha", "Metas na tela do celular", "Em Ajustes, tem mais um quadro para pôr na tela inicial."],
  [10, "ponto", "A folha fecha no dia 20", "Do dia 21 em diante, as horas entram na folha seguinte. Em Horas, o app mostra em que data cada parte cai."],
  [10, "semana", "Resumo da semana", "Todo domingo, o app avisa quanto você gastou, quanto guardou e quantos dias faltam para a sua data."],
  [11, "conversa", "Pergunte ao app", "No Painel, escreva ou fale: quanto gastei esta semana? Posso comprar? Ele responde na hora, até falando."],
  [11, "calendario", "Daqui para frente", "Quanto você deve ter até a sua data, o que cai e o que vence. No Extrato, tem o calendário inteiro."],
  [11, "recibo", "Conferir o holerite", "Copie as linhas do papel. O app diz se faltaram horas e escreve a mensagem para a empresa."],
  [11, "ponto", "Simular extras", "Quanto cai limpo com mais dias a 100% ou a 70%, e em que data."],
  [11, "contagem", "Dinheiro da folga", "Em Datas, ponha quanto quer gastar. O app separa e diz quanto dá por dia."],
  [11, "porco", "Cofrinho do troco", "Arredonda cada gasto e junta a diferença para uma meta."],
  [11, "pessoas", "Quem me deve", "Anote o que emprestou. O app lembra no dia e tem a mensagem pronta."],
  [11, "balanca", "À vista ou parcelado", "Qual sai melhor, e os juros escondidos na parcela."],
  [11, "casa", "Simular a casa", "Entrada, parcela e a renda que o banco pede."],
  [11, "sino", "Botões nos avisos", "Já caiu, Paguei e Trabalhei, direto na notificação."],
  [11, "telinha", "Visual novo", "Mais limpo, com a gravura das notas de real. Em Ajustes, escolha a cor."],
  [12, "sobe", "Painel novo", "Passe o dedo no gráfico: ele mostra quanto fica livre em cada dia, com o que cai e o que vence."],
  [12, "alvo", "Metas que se desenham", "Cada meta é uma gravura que vai se completando. Passe o dedo e veja como ela estará em cada mês."],
  [12, "mais", "Gasto em três toques", "Toque no +, ponha o valor, escolha a categoria e pronto."],
  [12, "conversa", "Assistente em conversa", "Pergunte ou anote, e a conversa fica na tela. Dá para pedir uma dica ao Claude com um resumo sem nomes."],
  [12, "recibo", "Contas, datas e holerite", "Cada um ganhou a sua tela. No holerite, toque em cada barra e veja para onde o salário vai."],
  [12, "grade", "Tudo em um lugar", "Toque nos quadradinhos, lá em cima. Nada saiu do app: o que você usava está ali."],
  [13, "nuvem", "Cópia no Google Drive", "Se o celular quebrar ou sumir, os seus dados continuam na sua conta. Toque em Ligar, no Painel, ou vá em Ajustes."],
  [13, "degraus", "Quantos dias trabalhar", "Diga quanto quer a mais no pagamento. O app mostra quantos domingos, feriados ou sábados dão esse valor."],
  [13, "resumo", "Os pequenos, somados", "No Resumo do mês, veja quanto deram os gastos de até R$ 30. Ou pergunte: para onde foi meu dinheiro?"],
  [13, "conversa", "Direto para o Claude", "Pedir ao Claude abre o app dele com um resumo dos seus números já escrito. O que este app não souber responder, você manda junto."],
  [14, "pessoas", "Também no PC", "Entre na sua conta em Ajustes. O que você anota no celular aparece no PC, e o contrário também. Sem internet, funciona igual."],
  [14, "sacola", "Foi por impulso?", "Depois de anotar um gasto, toque em Foi por impulso se ele não estava planejado. O Resumo do mês mostra quanto eles somaram."],
  [15, "broto", "Simular o futuro", "Arraste os controles e veja na hora quanto você teria em um ano, e quando cada meta ficaria pronta. Fica nos quadradinhos, lá em cima."],
  [15, "resumo", "Gráficos", "Toque em uma categoria, em um dia da semana ou em um lugar, e os outros gráficos mudam junto."],
  [15, "limite", "Limites por categoria", "Um controle para cada uma, com a sua média marcada. Arraste para mudar."],
  [16, "limite", "Quanto dá para gastar hoje", "No Painel, já descontando o que você gastou no dia. Toque nele para mudar o limite do mês."],
  [16, "pessoas", "Rachar a conta", "Ao anotar um gasto, escreva com quem dividiu. Fica só a sua parte, e o resto vai para Quem me deve, com a mensagem pronta."],
  [16, "repete", "Parcelado ao anotar", "Escolha em quantas vezes, e o app cuida das parcelas."],
  [16, "resumo", "Anotar vários", "Um em cada linha, do jeito que você fala. Ele entende ontem, dia 12 e em 3x."],
  [16, "sino", "Lembrar de anotar", "Em Ajustes, ligue um aviso no fim do dia para quando você não anotou nada."],
  [16, "coracao", "Desejos", "Anote o que quer comprar e veja em que dia cabe no seu dinheiro."],
  [16, "etiqueta", "Categorias suas", "Em Limites, crie até quatro, com o nome e o desenho que quiser."],
  [16, "grade", "Menos botões", "O que estava repetido saiu dos quadradinhos. Os seus dados continuam todos aqui."],
  ...(PC ? [] : [[17, "repete", "Segure o dedo em um gasto", "No Extrato, ele abre as opções: trocar a categoria, anotar de novo, rachar ou excluir."]]),
  [17, "sobe", "Como o mês vai fechar", "Nos Gráficos, a linha pontilhada mostra onde o mês termina se você seguir no ritmo de hoje."],
  [17, "recibo", "Quanto pesam as contas fixas", "Em Contas fixas: por mês, em um ano e quanto do salário elas levam."]
].concat([
  [18, "ponto", "Hora extra pela lei nova", "Desde 16/12, o salário é dividido por no máximo 210 horas. O app faz a conta dia por dia, e as horas de antes continuam como eram."],
  [18, "tabela", "INSS do ano, sozinho", "A tabela de 2027 já entrou, em prévia. Em janeiro, quando sair o último índice, o número final entra sem você fazer nada."],
  [18, "sobe", "Preços e juros", "Quanto subiu a comida, a casa e o transporte, e quanto disso está nos seus gastos. Também mostra quanto cresce uma dívida."],
  [18, "carro", "Preço de carro e moto", "Em Desejos, veja o preço da tabela FIPE. O app lê o novo todo mês."],
  [18, "alvo", "Desejo vira meta", "Toque no desejo e em Juntar aos poucos."],
  [19, "agentes", "Aba nova: Agentes", "Seis agentes, um para cada assunto: gastos, contas, salário, metas, compras e previsão. Cada um confere os seus números, diz o que achou e resolve em um toque."],
  [19, "recibo", "Débito automático", "Diga quais contas saem sozinhas do banco. No vencimento, o app anota o pagamento."],
  [19, "sino", "Relatório dos agentes", "Toda segunda, ou todo dia, um aviso com o que pede a sua atenção. Dá para ouvir também."],
  [19, "resumo", "Relatórios em abas", "Gráficos, Mês e Preços agora ficam lado a lado."]
]).filter(n => (n[1] !== "nuvem" || (nat && nat.nuvem)) && (n[0] !== 14 || temConta())); // só onde o celular sabe fazer
function fNovidades() {
  const viu = D.ui.viu;
  D.ui.viu = 19;
  salvar();
  const acha1 = t => NOVIDADES.find(n => n[2] === t), l = viu >= 2 ? NOVIDADES.filter(n => n[0] > viu) : [acha1("Painel novo"), acha1("Pergunte ao app"), [0, "ponto", "Calendário de horas", "Em Horas, toque nos dias que fez a 100% ou 70%. O app soma as horas e diz em que data elas caem."], acha1("Posso comprar?"), acha1("Plano das metas"), acha1("Conferir o holerite"),
    [0, "olho", "Esconder os valores", "Toque no olho lá em cima quando tiver gente por perto."], [0, "cadeado", "Senha e modo escuro", "Ligue em Ajustes, que fica nos quadradinhos lá em cima."]];
  if (!l.length) return;
  folha({
    titulo: viu ? "O que mudou" : "Bem-vindo", ok: "Entendi", acao: () => {},
    corpo: l.map(([, i, t, d]) => `<div class="novid"><span class="ic">${ico(i)}</span><div><b>${t}</b><span>${d}</span></div></div>`).join("") + `<button type="button" class="bot leve larg" data-f="guia">${ico("livro")}Ver como usar tudo</button>`,
    cliques: { guia: () => { fecha(); A.ir("guia"); } }
  });
}

/* ---------- banco (Open Finance, pela Pluggy) ---------- */
const JA_ESTAVA = "Já estava na conta", ACERTO = "Acerto com o banco";
/** Este aparelho tem as chaves e lê o banco. */
const leBanco = () => !!(D.banco && nat && nat.temBanco && nat.temBanco());
/** O banco aparece aqui: ou este aparelho lê, ou o outro leu e a conta trouxe. */
const temBanco = () => leBanco() || !!(D.banco && dentroC());
const saldoBanco = () => soma(D.banco.contas.filter(c => c.tipo === "BANK"), c => c.saldo);
/** De quando é o saldo: "hoje às 09:12". Vale a hora em que a Pluggy buscou no banco. */
function bancoQuando() {
  const t = D.banco.em || D.banco.ult;
  if (!t) return "ainda não atualizou";
  const q = new Date(t), d = iso(q);
  return diasEntre(d, hoje()) < 2 ? `${quando(d)} às ${q.toTimeString().slice(0, 5)}` : diaMes(d);
}
let bancoN = 0, lendo = false;
const bancoEspera = new Map();
/** O Android chama quando chega a resposta de nat.lerBanco. */
function bancoVolta(n, situacao, corpo) {
  const f = bancoEspera.get(n);
  bancoEspera.delete(n);
  if (f) f([situacao, corpo]);
}
/** Pede algo demorado ao Android e espera a resposta dele. */
const pede = f => new Promise(ok => { const n = ++bancoN; bancoEspera.set(n, ok); f(n); });
async function lerPluggy(caminho) {
  const [situacao, corpo] = await pede(n => nat.lerBanco(n, caminho));
  if (situacao !== "200") throw new Error(situacao);
  return JSON.parse(corpo);
}
function erroBanco(e) {
  const m = String(e && e.message);
  if (m === "rede") return "Sem internet agora. Tente de novo daqui a pouco.";
  if (m === "chaves") return "A Pluggy não aceitou o Client ID ou o Client Secret. Confira se copiou os dois inteiros.";
  if (m === "desligado") return "As chaves do banco não estão neste celular. Ligue de novo.";
  if (m === "400" || m === "404") return "A Pluggy não achou esse Item ID. Copie o que fica embaixo do banco, em Conexões na API.";
  if (m === "vazio") return "Esse Item ID não tem nenhuma conta. Copie o que fica embaixo do banco, em Conexões na API.";
  if (m === "402" || m === "403") return "A Pluggy recusou a leitura. Veja em Acesso via API se o banco está como Disponível na API.";
  if (/^\d+$/.test(m)) return +m === 429 || +m >= 500 ? "A Pluggy está fora do ar agora. Tente mais tarde." : `A Pluggy respondeu com o erro ${m}. Tente mais tarde.`;
  return "A resposta da Pluggy veio diferente do esperado.";
}
const PAROU = /LOGIN_ERROR|OUTDATED|WAITING/;
const contasDoBanco = l => (l || []).map(c => ({ id: c.id, nome: c.marketingName || c.name || "Conta", tipo: c.type === "CREDIT" ? "CREDIT" : "BANK", saldo: cent(c.balance || 0) }));
/** Lê contas, saldo e extrato. Devolve quantos movimentos novos chegaram e o erro, se alguma conta falhou. */
async function sincroniza() {
  const r = await lerPluggy("/accounts?itemId=ITEM");
  let item = {};
  try { item = await lerPluggy("/items/ITEM"); } catch (e) { /* só diz de quando é o saldo e se o banco parou */ }
  const parou = PAROU.test(item.status || ""), contas = contasDoBanco(r.results);
  if (!contas.length) {
    if (!parou || !D.banco || !D.banco.contas.length) throw new Error("vazio");
    D.banco.erro = "parou"; // a autorização venceu: fica o último saldo
    salvar();
    return [0, null];
  }
  const b = D.banco, volta = b.ult ? C.somaDias(iso(new Date(b.ult)), -60) : b.desde, // com folga: o banco pode mandar um dia antigo depois
     desde = volta > b.desde ? volta : b.desde;
  let lista = [], leu = 0, erro = null;
  for (const c of contas) {
    try {
      let prox = `?accountId=${c.id}&dateFrom=${desde}`;
      for (let i = 0; prox && i < 20; i++) {
        const p = await lerPluggy("/v2/transactions" + prox);
        lista = lista.concat((p.results || []).map(t => ({ ...t, accountId: t.accountId || c.id })));
        prox = p.next ? "?" + String(p.next).split("?").pop() : "";
      }
      leu++;
    } catch (e) { erro = e; }
  }
  if (erro && !leu) throw erro;
  return [guardaLeitura(contas, item, lista, !!erro, new Date().toISOString()), erro];
}
/** Põe uma leitura do banco no app: saldo, movimentos novos e de quando ela é. Devolve quantos movimentos chegaram. */
function guardaLeitura(contas, item, lista, faltou, em) {
  if (!D.banco) return 0; // desligou no meio
  const parou = PAROU.test(item.status || ""), movs = C.movimentos(contas, lista, hoje());
  C.reconhece(D, movs);
  const novos = C.receberMovimentos(D, movs, nid), velho = C.somaDias(hoje(), -200);
  Object.keys(D.banco.vistos).forEach(k => { if (D.banco.vistos[k] < velho) delete D.banco.vistos[k]; });
  Object.assign(D.banco, { contas, erro: parou ? "parou" : "", em: item.lastUpdatedAt || "" });
  if (!faltou && (!parou || !D.banco.ult)) D.banco.ult = em;
  salvar();
  return novos;
}
/** O Android já leu o banco com o app fechado? Usa aquela leitura na hora, sem esperar a internet. */
function usaColheita() {
  if (!leBanco() || !nat.colheita || lendo) return false;
  try {
    const c = JSON.parse(nat.colheita() || "null"), contas = c && contasDoBanco(c.contas);
    if (!contas || !contas.length || !(c.em > D.banco.ult)) return false;
    guardaLeitura(contas, c.item || {}, c.lista || [], !!c.faltou, c.em);
    return true;
  } catch (e) { return false; }
}
async function atualizaBanco(quieto) {
  if (!leBanco()) {
    if (!quieto && temBanco()) { contaSincroniza(); avisa(`Quem lê o ${D.banco.nome} é o aparelho em que você ligou. Aqui aparece o que ele leu.`); }
    return;
  }
  if (lendo) { if (!quieto) avisa("Já estou lendo o banco..."); return; }
  lendo = true;
  casca.forceUpdate();
  if (!quieto) avisa("Lendo o banco...");
  try {
    const [n, erro] = await sincroniza();
    if (F) redesenhar = true; else desenha();
    if (n && !F && !(quieto && $("#aviso").classList.contains("on"))) avisa(plural(n, "movimento novo", "movimentos novos") + " do banco", [["Conferir", fMovs]]);
    else if (!quieto) avisa(erro ? erroBanco(erro) : "O banco está atualizado");
  } catch (e) {
    if (D.banco && /^(chaves|vazio|40[0-4]|410)$/.test(e.message)) { D.banco.erro = e.message; salvar(); if (F) redesenhar = true; else desenha(); }
    if (!quieto) avisa(erroBanco(e));
  }
  lendo = false;
  casca.forceUpdate();
}
/** Ao abrir o app, lê o banco se faz mais de 4 horas. Se não deu certo, espera 10 minutos para tentar de novo. */
let tentou = 0, foiSite = false; // abriu o site da Pluggy: na volta, vale ler de novo
function bancoSeVelho() {
  if (!leBanco() || Date.now() - Date.parse(D.banco.ult) < 4 * 3600e3 || Date.now() - tentou < 600e3) return;
  tentou = Date.now();
  atualizaBanco(true);
}

/** Na volta da Carteira, lê na hora e, se o saldo ainda é o velho, de novo em 30 segundos e em 1 minuto. */
async function lerAteMudar(antes, vezes) {
  await atualizaBanco(true);
  if (vezes > 1 && leBanco() && D.banco.em === antes) setTimeout(() => lerAteMudar(antes, vezes - 1), 30000);
}

let codigos = {}; // o que já foi colado, se a janela fechar sem querer. Fica só na memória
function fLigarBanco(trocar) {
  const k = codigos, cod = 'spellcheck="false" autocapitalize="off" autocorrect="off" maxlength="120"';
  folha({
    titulo: trocar ? "Trocar os códigos" : "Ligar o banco", ok: trocar ? "Trocar" : "Ligar",
    corpo: `<p class="nota" style="font-size:15px">${trocar ? "Crie outro acesso na Pluggy e cole os três códigos de novo. O que você já anotou não se repete." : "O app lê o saldo e o extrato pela Pluggy, uma empresa de Open Finance que também passa a ver esses dados. Ele não pede a senha do banco e não mexe no dinheiro."}</p>
      <details><summary>Como pegar os três códigos</summary><ol class="passos"><li>Na Carteira da Pluggy, conecte o seu banco.<button type="button" class="bot leve peq larg" data-a="site" data-id="carteira">Abrir a Carteira</button></li><li>Em Acesso via API, crie a equipe pessoal, escolha o banco e toque em <b>Criar acesso</b>. Copie o Client ID e o Client Secret. O Secret só aparece uma vez.<button type="button" class="bot leve peq larg" data-a="site" data-id="api">Abrir o Acesso via API</button></li><li>Na mesma página, em <b>Conexões na API</b>, espere aparecer <b>Disponível na API</b> e copie o Item ID, embaixo do nome do banco.</li></ol></details>`
      + campo("cid", "Client ID", k.cid, cod) + campo("sec", "Client Secret", k.sec, cod + ' type="password"') + campo("item", "Item ID", k.item, cod)
      + (trocar ? "" : `<div class="duas">${campo("nome", "Banco", k.nome || "C6 Bank", 'maxlength="30"')}${campo("desde", "Trazer desde", k.desde || hoje(), 'type="date"')}</div>`) + `<p class="nota">As chaves ficam cifradas neste celular. Não mande esses códigos para ninguém.</p>`,
    aoMudar: f => { codigos = f; },
    acao: f => {
      const clientId = f.cid.trim(), clientSecret = f.sec.trim(), item = f.item.trim();
      if (!/^[\w-]{16,}$/.test(clientId)) return "Cole o Client ID inteiro.";
      if (clientSecret.length < 16) return "Cole o Client Secret inteiro.";
      if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(item)) return "Cole o Item ID inteiro. Ele tem 36 letras, números e traços.";
      if (!trocar && !C.ehData(f.desde)) return "Escolha a data.";
      if (lendo) return "Espere um pouco e toque de novo.";
      if (!nat || !nat.guardarBanco) return "Só funciona no app instalado.";
      if (!nat.guardarBanco(JSON.stringify({ clientId, clientSecret, item }))) return "O celular não deixou guardar as chaves.";
      const b = $("#fok"), dessa = F;
      if (!trocar) D.banco = { nome: f.nome.trim() || "Banco", desde: f.desde, ult: "", em: "", erro: "", junto: false, contas: [], fila: [], vistos: {} };
      lendo = true; b.disabled = true; b.textContent = "Ligando...";
      sincroniza().then(([n, erro]) => {
        codigos = {};
        if (F === dessa) fecha();
        desenha();
        if (erro) return avisa(`${D.banco.nome} ligado, mas faltou parte do extrato. Tente atualizar mais tarde.`);
        avisa(`${D.banco.nome} ligado. ${n ? plural(n, "movimento novo", "movimentos novos") : "Nenhum movimento novo"}.`, n ? [["Conferir", fMovs]] : []);
      }).catch(e => {
        if (!trocar) { nat.esquecerBanco(); D.banco = null; salvar(); desenha(); }
        if (F !== dessa) return avisa(erroBanco(e));
        b.disabled = false; b.textContent = dessa.ok;
        $("#folha .erro").textContent = erroBanco(e);
      }).then(() => { lendo = false; casca.forceUpdate(); });
      return false;
    }
  });
}
function fBanco() {
  if (!temBanco()) return fLigarBanco();
  const b = D.banco, n = b.fila.length;
  folha({
    titulo: b.nome, ok: n ? `Conferir ${plural(n, "movimento", "movimentos")}` : "Fechar",
    acao: () => { if (n) { fMovs(); return false; } },
    corpo: (!b.erro ? "" : b.erro === "parou" ? `<div class="alerta">O banco parou de atualizar. Na Carteira da Pluggy, veja se é preciso autorizar de novo. <button type="button" data-a="site" data-id="carteira">Abrir</button></div>`
      : `<div class="alerta">${b.erro === "chaves" ? "A Pluggy não aceita mais os códigos. Crie outro acesso e troque aqui." : erroBanco({ message: b.erro })} <button type="button" data-a="trocarBanco">Trocar os códigos</button></div>`)
      + `<div>${b.contas.map(c => `<div class="lin"><span>${esc(c.nome)}${c.tipo === "CREDIT" ? " (fatura)" : ""}</span><b>${R(c.saldo)}</b></div>`).join("") || '<p class="nota">Nenhuma conta encontrada.</p>'}</div>
      ${leBanco() ? `<div>${menu("banco", "Abrir a Carteira da Pluggy", "Atualize o banco lá. Na volta, o app lê de novo", "site", "carteira")}${menu("repete", "Ler de novo", b.ult ? "Saldo de " + bancoQuando() : "Ainda não leu o banco", "lerBanco")}${menu("check", "Acertar o app com o saldo", "Anota a diferença entre os dois", "acertar")}${menu("cadeado", "Trocar os códigos", "Se a Pluggy parar de aceitar os de agora", "trocarBanco")}${menu("x", "Desligar o banco", "Apaga as chaves deste celular", "desligarBanco")}</div>
      <p class="nota">Sozinha, a Pluggy busca novidades no banco uma vez por dia.</p>` : `<div>${menu("check", "Acertar o app com o saldo", "Anota a diferença entre os dois", "acertar")}${menu("repete", "Ler o banco daqui também", "Com os três códigos da Pluggy", "trocarBanco")}</div><p class="nota">${b.ult ? "Saldo de " + bancoQuando() + ". " : ""}Quem lê o banco é o aparelho em que você ligou. Aqui aparece o que ele leu.</p>`}`
  });
}
/** Diz em poucas palavras o que vai ser feito com um movimento. */
function rotuloMov(m, p) {
  if (p.tipo === "receb") return "é " + p.ids.map(i => (acha(D.receb, i) || { nome: "recebimento" }).nome).join(" + ");
  if (p.tipo === "ja") return "já está anotado";
  if (p.tipo === "conta") return "conta fixa " + (acha(D.contas, p.id) || { nome: "" }).nome;
  if (p.tipo === "parte") { const t = acha(D.metas, p.id), i = t && acha(t.itens || [], p.parte); return i ? `${nomeParte(t, i)}, de ${nomeMeta(t)}` : "parte de uma meta"; }
  if (p.tipo === "meta" || p.tipo === "usou") return (p.tipo === "meta" ? "para a meta " : "do que separei para ") + nomeMeta(acha(D.metas, p.id) || { nome: "" });
  if (p.tipo === "emprestei") return "emprestei para " + (p.nome || m.nome);
  if (p.tipo === "devolveu") return (acha(D.deve, p.id) || { nome: "alguém" }).nome + " me pagou";
  return p.tipo === "entrou" ? "outro recebimento" : p.tipo === "ignorar" ? (m.interno && !m.p ? "só mudou de lugar, não anotar" : "não anotar") : "gasto, " + (p.cat || m.cat);
}
const porData = l => [...l].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
function fMovs(nota) {
  const l = temBanco() ? porData(D.banco.fila).reverse().slice(0, 50) : [], fora = F && F.fora || new Set(), e = C.explica(D, [...l].reverse());
  folha({
    titulo: "Movimentos do banco", ok: l.length ? "Anotar" : "Fechar", fora,
    corpo: l.length ? `<p class="nota" style="font-size:15px">${nota || "Confira e toque em Anotar. Toque no nome para mudar."}</p><div>${l.map(m => { const p = e[m.id]; return `<div class="item mov"><input type="checkbox" name="mv_${esc(m.id)}" aria-label="${esc(m.nome)}" ${fora.has(m.id) ? "" : "checked"}><button type="button" class="meio" data-a="mov" data-id="${esc(m.id)}"><b>${esc(p.nome || m.nome)}</b><small>${curto(m.data)}, ${esc(rotuloMov(m, p))}</small></button><div class="dir"><b class="${m.sai ? "" : "mais-v"}">${m.sai ? "−" : "+"} ${fmt(m.v)}</b></div></div>`; }).join("")}</div>` : `<p class="nota" style="font-size:15px">Tudo conferido.</p>`,
    aoMudar: f => { const n = l.filter(m => f["mv_" + m.id]).length; l.forEach(m => fora[f["mv_" + m.id] ? "delete" : "add"](m.id)); if (l.length) $("#fok").textContent = n ? "Anotar " + n : "Anotar"; },
    acao: f => {
      if (!l.length) return;
      const vai = l.filter(m => f["mv_" + m.id]).reverse();
      if (!vai.length) return "Marque pelo menos um movimento.";
      muda(() => vai.forEach(m => {
        C.anotarMovimento(D, m, e[m.id], nid);
        D.banco.vistos[m.id] = C.chave(m);
        D.banco.fila = D.banco.fila.filter(x => x.id !== m.id);
      }), plural(vai.length, "movimento conferido", "movimentos conferidos"));
      toque();
    }
  });
}
function fMov(id) {
  const m = acha(D.banco.fila, id), p = C.explica(D, porData(D.banco.fila))[id], fora = F && F.fora, rola = $("#folha .fcorpo").scrollTop, x = [];
  const volta = () => { fMovs(); $("#folha .fcorpo").scrollTop = rola; };
  const agora = p.tipo === "parte" ? `parte:${p.id}:${p.parte}` : p.id || p.ids ? p.tipo + ":" + (p.id || p.ids.join(",")) : p.tipo;
  const o = (v, t) => x.push(`<option value="${esc(v)}" ${v === agora ? "selected" : ""}>${esc(t)}</option>`);
  if (p.tipo === "ja") o("ja:" + p.id, "Já está anotado no app");
  if (m.sai) {
    o("gasto", "Um gasto");
    C.contasDe(D, m.data.slice(0, 7)).filter(c => !c.gasto).forEach(c => o("conta:" + c.id, "Conta fixa: " + c.nome));
    D.metas.filter(t => !t.feita).forEach(t => (t.itens || []).filter(i => i.pago == null).forEach(i => o(`parte:${t.id}:${i.id}`, `Pagou ${nomeParte(t, i)}, de ${nomeMeta(t)}`)));
    metasAbertas().forEach(t => o("meta:" + t.id, "Para a meta: " + nomeMeta(t)));
    D.metas.filter(t => C.naConta(t) > 0).forEach(t => o("usou:" + t.id, "Do que separei: " + nomeMeta(t)));
    o("emprestei", "Emprestei para alguém");
  } else {
    if (p.ids && p.ids.length > 1) o("receb:" + p.ids.join(","), "Tudo que era para cair no dia");
    pendentes().slice(0, 12).forEach(r => o("receb:" + r.id, `${r.nome}, ${curto(r.data)}: ${Rv(r.prev)}`));
    D.deve.filter(x => C.devem(x) > 0).forEach(x => o("devolveu:" + x.id, x.nome + " me pagou"));
    o("entrou", "Outro recebimento");
  }
  o("ignorar", "Não anotar");
  folha({
    titulo: (m.sai ? "− " : "+ ") + Rv(m.v), ok: "Salvar", fora, volta,
    corpo: `<p class="nota">${curto(m.data)}${m.cartao ? ", no cartão" : ""}. No banco: ${esc(m.desc || m.nome)}</p><label class="campo"><span>O que foi</span><select name="como">${x.join("")}</select></label><div id="mNome">${campo("nome", "Nome", p.nome || m.nome, 'maxlength="60"')}</div><div id="mCat">${m.sai ? cats(p.cat || m.cat) : ""}</div>`,
    aoMudar: f => { $("#mNome").style.display = ["gasto", "entrou", "emprestei"].includes(f.como) ? "" : "none"; $("#mCat").style.display = f.como === "gasto" ? "" : "none"; },
    acao: f => {
      const [tipo, alvo, parte] = f.como.split(":"), nome = f.nome.trim() || m.nome;
      if (tipo === "ja") delete m.p;
      else m.p = tipo === "receb" ? { tipo, ids: alvo.split(",") } : tipo === "conta" ? { tipo, id: alvo, mes: m.data.slice(0, 7) } : tipo === "parte" ? { tipo, id: alvo, parte } : ["meta", "usou", "devolveu"].includes(tipo) ? { tipo, id: alvo } : tipo === "emprestei" ? { tipo, nome } : tipo === "gasto" ? { tipo, nome, cat: f.cat } : tipo === "entrou" ? { tipo, nome } : { tipo };
      salvar();
      volta();
      return false;
    }
  });
}
/** Deixa o dinheiro do app igual ao do banco, anotando a diferença. */
function fAcertar() {
  const b = D.banco, livre = C.totais(D).livre, separado = soma(D.metas, C.naConta), tem = saldoBanco(), dif = junto => cent(tem - livre - (junto ? separado : 0));
  const JA = JA_ESTAVA, outra = D.receb.some(r => r.nome === JA);
  if (b.fila.length) return fMovs("Confira estes movimentos antes de acertar o saldo.");
  folha({
    titulo: "Acertar com o banco", ok: "Acertar",
    corpo: `<div><div class="lin"><span>No ${esc(b.nome)}</span><b>${Rv(tem)}</b></div><div class="lin"><span>Livre no app</span><b>${Rv(livre)}</b></div></div><p class="nota">Saldo de ${bancoQuando()}.</p>${separado ? liga("junto", "O dinheiro das metas também está nessa conta", `São ${Rv(separado)} separados`, b.junto) : ""}<p class="nota" id="dif" style="font-size:15px"></p>`,
    aoMudar: f => { const d = dif(f.junto); $("#dif").textContent = !d ? "Já está igual." : d > 0 ? `O banco tem ${Rv(d)} a mais. O app anota esse valor como ${outra ? "recebimento" : "dinheiro que já estava na conta"}.` : `O banco tem ${Rv(-d)} a menos. O app anota esse valor como gasto.`; $("#fok").disabled = !d; },
    acao: f => {
      const d = dif(f.junto);
      muda(() => {
        b.junto = !!f.junto;
        if (d > 0) D.receb.push({ id: nid(), nome: outra ? ACERTO : JA, data: hoje(), prev: d, real: d });
        else D.gastos.push({ id: nid(), nome: ACERTO, valor: -d, data: hoje(), cat: "Outros" });
      }, "App igual ao banco");
    }
  });
}

/* ---------- toques ---------- */
const A = {
  ir(id) {
    if (id === "tudo") { casca.setState({ folha: "tudo", cursor: null, foco: null }); return; }
    if (id === "calendario") { tela = "dinheiro"; aba = "cal"; mesC = mesHoje(); diaC = hoje(); pilha = []; return desenha(true); }
    if (!DENTRO.includes(id)) pilha = []; else if (tela !== id) pilha.push(tela);
    tela = id;
    casca.filtro = null;
    if (id === "habitos") Object.keys(anoH).forEach(k => delete anoH[k]); // o carnê abre no ano de agora
    $("#aviso").classList.remove("on");
    desenha(true);
    if (id === "sobra" || id === "habitos" || id === "precos") lerMercado();
    if (id === "mes") viuMes();
  },
  voltar() { tela = pilha.pop() || "inicio"; desenha(true); },
  aba(id) { aba = id; casca.filtro = null; casca.aoTrocar(); desenha(); },
  verGastosMes(m) { pilha = []; tela = "dinheiro"; aba = "gastos"; mesG = m; desenha(true); },
  verEntradas(m) { mesG = m; desenha(); },
  /** Uma meta, com o desenho dela. */
  verMeta(id) { A.ir("metas"); casca.setState({ meta: id }); },
  verData(id) { A.ir("datas"); casca.setState({ dataI: id }); },
  verHolerite(f) { A.ir("holerite"); if (f) casca.setState({ hol: f }); },
  /** A conta do pagamento que cai em um dia. */
  verFolha(d) { const f = [-2, -1, 0, 1, 2].map(n => somaMes(d.slice(0, 7), n)).find(m => { const c = conta(m); return c.dataR === d || c.dataA === d; }); A.verHolerite(f); },
  verDias(m) { mes = m; A.ir("salario"); },
  mesR(n) { mesR = somaMes(mesDoResumo(), +n); desenha(); viuMes(); },
  verResumo(m) { mesR = m; if (tela === "mes") desenha(); else A.ir("mes"); viuMes(); },
  anoH(k) { const [id, a] = k.split("@"); anoH[id] = +a; desenha(); },
  novoHabito: fNovoHabito, papel: fPapel, repetida: fRepetida, guardeiEm: fGuardeiEm,
  editHabito(id) { fHabito(acha(D.metas, id)); },
  convite(id) { fConvite(acha(D.metas, id)); },
  /** Guardou o que o hábito pediu. O id vem como "meta@2027-01-r". */
  guardei(k) {
    const [id, ref] = k.split("@"), m = acha(D.metas, id), x = C.habitosDevidos(D, hoje()).find(y => y.id === id && y.ref === ref);
    if (!x) return desenha();
    if (C.totais(D).livre < x.v) return fGuardei(m, x);
    toque();
    muda(() => { mexeMeta(m, x.v); m.hab.feitos[ref] = x.v; }, `${R(x.v)} em ${nomeMeta(m)}`, [["Outro valor", () => fGuardei(acha(D.metas, id), x)]]);
  },
  pular(k) { const [id, ref] = k.split("@"); muda(() => { acha(D.metas, id).hab.feitos[ref] = 0; }, "Pulado. O app lembra no próximo."); },
  perguntar() { veioDaVoz = false; fPergunta(); },
  possoV(k) { const [v, n] = k.split("@"); fPosso({ v: +v, vezes: +n }); },
  verSobra(v) { D.ui.sobra = sobraV = +v; salvar(); A.ir("sobra"); },
  claude(q) { if (F) fecha(); casca.setState({ folha: "dica", duvida: q || "", cursor: null, foco: null }); },
  ganhar(k) { const [v, f] = (k || "").split("@"); fGanhar(k ? { v: +v, f } : {}); },
  simular(k) { const j = D.sal.jornada[0] || 8; fSimular(k ? k.split("@").map(h => cent(h / j)) : undefined); },
  conferir(f) { fConferir(f || (holeriteNovo() || folhaDe(somaMes(mesHoje(), -1)))); },
  semHolerite(f) { D.ui.nao.push("hol" + f); salvar(); desenha(); },
  vista() { A.ir("vista"); }, casa() { A.ir("casa"); }, cofrinho() { fTroco(); },
  guardeiTroco() {
    const x = C.troco(D), m = D.troco && acha(D.metas, D.troco.meta), v = m ? (m.alvo ? Math.min(x.v, faltaMeta(m)) : x.v) : 0;
    if (!m || m.feita || !v) return fTroco();
    if (C.totais(D).livre < v) return avisa(`Você só tem ${R(Math.max(0, C.totais(D).livre))} livre agora`);
    toque();
    muda(() => { x.gastos.forEach(g => { g.tr = true; }); guardaNa(m, v); }, `${R(v)} de troco em ${nomeMeta(m)}`);
  },
  trabalhei(d) { const w = D.sal.meses[d.slice(0, 7)]; if (w && w.modo !== "horas" && w.dias[d.slice(8)]) return avisa("Esse dia já está marcado"); marcaExtra({ data: d }); },
  trabalhei70(d) { marcaExtra({ data: d, t: 70 }); },
  naoTrabalhei(d) { D.ui.naoExtra.push(d); salvar(); desenha(); avisa("Certo, sem hora extra nesse dia"); },
  emprestei() { fEmprestei(); }, editDeve(id) { fEmprestei(acha(D.deve, id)); },
  pagou(id) { const x = acha(D.deve, id); if (x && C.devem(x)) fPagou(x); else A.ir("deve"); },
  lembrar(id) { const x = acha(D.deve, id), v = Rv(C.devem(x)); fMandar("Lembrar " + x.nome, `Oi, ${x.nome.split(" ")[0]}! Tudo bem? Passando para lembrar ${x.de ? `da sua parte em ${x.de}, ${v}` : `dos ${v} que te emprestei em ${diaMes(x.data)}`}${x.volta ? `, que a gente combinou para ${x.volta === hoje() ? "hoje" : diaMes(x.volta)}` : ""}. Pode me mandar no Pix? Obrigado!`); },
  procurar(q) { A.verGastos(); setTimeout(() => { if (q) return casca.setState({ busca: q, diaF: null }); const b = $("#busca"); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: "center" }); } else avisa("Anote alguns gastos primeiro"); }, 60); },
  mesC(n) { mesC = somaMes(mesC, +n); diaC = mesC === mesHoje() ? hoje() : mesC + "-01"; desenha(); },
  diaC(d) { diaC = d; desenha(); },
  noDia() { fNovo({ tipo: diaC > hoje() ? "receb" : "gasto", data: diaC }); },
  /** A semana em páginas. Sem gasto nenhum, abre a lista por dia. */
  semana() {
    const s = semanaDoResumo(), x = C.semana(D, s);
    if (!x.gastou) return fSemana();
    if (x.fim <= hoje() && s > D.ui.semV) { D.ui.semV = s; salvar(); casca.nova(); }
    casca.setState({ folha: "semana", pag: 0, cursor: null, foco: null, de: null });
  },
  datas() { A.ir("datas"); },
  novaData() { fData(); },
  editData(id) { fData(acha(D.datas, id)); },
  teto(cat) {
    folha({
      titulo: "Limite para " + cat, ok: "Salvar", foco: '[name="v"]',
      corpo: grande("v", D.tetos[cat] || null, "Limite do mês para " + cat) + `<p class="nota" style="text-align:center">Em ${mesDe(mesG)}, foram ${R(soma(gastosDe(mesG).filter(x => x.cat === cat), x => x.valor))}. Vazio, fica sem limite.</p>`,
      acao: f => { const v = valor(f.v); muda(() => { if (v) D.tetos[cat] = v; else delete D.tetos[cat]; }, v ? `Limite de ${R(v)} para ${cat}` : `${cat} sem limite`); }
    });
  },
  copiaAuto: fCopia,
  nuvem: fNuvem,
  conta: () => fEntrar(), qualVale() { if (S.escolha) fQualVale(); },
  semConta() { D.ui.semConta = true; salvar(); desenha(); avisa("Dá para criar depois, em Ajustes"); },
  semNuvem() { D.ui.semNuvem = true; salvar(); desenha(); avisa("Dá para ligar depois, em Ajustes"); },
  porAzulejo() { if (!nat || !nat.porAzulejo || !nat.porAzulejo()) avisa("Puxe a tela de cima, toque no lápis e arraste Anotar gasto para o painel."); },
  verReceb() { pilha = []; tela = "dinheiro"; aba = "receb"; mesG = mesHoje(); desenha(true); },
  verGastosDe(m) { mesG = m; desenha(); },
  verGastos() { pilha = []; tela = "dinheiro"; aba = "gastos"; mesG = mesHoje(); desenha(true); },
  mesG(n) { mesG = somaMes(mesG, +n); desenha(); },
  olho() { D.ui.oculto = !D.ui.oculto; salvar(); desenha(); },
  tema(id) { D.ui.tema = id; salvar(); desenha(); },
  cor(id) { D.ui.cor = id; salvar(); desenha(); },
  /** O botão + de baixo: um gasto em poucos toques. Em Entradas, um recebimento. */
  novo() { if (tela === "dinheiro" && aba === "receb") return fNovo({ tipo: "receb" }); if (F) fecha(); $("#aviso").classList.remove("on"); /* o aviso ficava em cima do zero */ casca.setState({ folha: "gasto", digitado: "", cursor: null, foco: null }); },
  novoReceb() { fNovo({ tipo: "receb" }); },
  marcar(id) {
    const r = acha(D.receb, id), caiu = r.real == null;
    novoId = id;
    toque();
    muda(() => { r.real = caiu ? r.prev : null; }, caiu ? r.nome + " caiu" : r.nome + " voltou para a espera", caiu ? [["Outro valor", () => fReceb(acha(D.receb, id), true)]] : []);
  },
  editReceb(id) { fReceb(acha(D.receb, id)); },
  editGasto(id) { fGasto(acha(D.gastos, id)); },
  novaConta() { fConta(); }, rachar(id) { if (id) fRachar(id); else fNovo({ rachar: true }); }, novaCat() { fCat(null); }, editCat(id) { fCat(acha(D.cats, id)); },
  varios() { fVarios(); }, novoDesejo() { fDesejo(null); }, editDesejo(id) { fDesejo(acha(D.desejos, id)); }, verDesejo(id) { const x = acha(D.desejos, id); fPosso({ v: x.valor, nome: x.nome, desejo: id }); }, compreiDesejo(id) { const x = acha(D.desejos, id); fNovo({ valor: x.valor, nome: x.nome, cat: "Compras", desejo: id, pronto: true }); },
  editConta(id) { fConta(acha(D.contas, id)); },
  /** Marca ou desmarca o pagamento de uma conta fixa. O id vem como "conta@2027-01". */
  pagar(ref) {
    const [id, m] = ref.split("@"), c = acha(D.contas, id), g = D.gastos.find(x => x.conta === id && x.cm === m), novo = nid();
    toque();
    if (g) return muda(() => tiraGasto(g.id), c.nome + " voltou para pagar");
    muda(() => D.gastos.push({ id: novo, nome: c.nome, valor: c.valor, data: m < mesHoje() ? C.noMes(m, c.dia) : hoje(), cat: c.cat, conta: id, cm: m }), "Pagamento anotado: " + c.nome, [["Outro valor", () => fGasto(acha(D.gastos, novo))]]);
  },
  /** Marca de uma vez o que cai em um dia. */
  caiuDia(ids) { const l = ids.split(" ").map(id => acha(D.receb, id)).filter(r => r && r.real == null).map(r => r.id); if (!l.length) return; toque(); muda(() => l.forEach(id => { const r = acha(D.receb, id); r.real = r.prev; }), l.length === 1 ? acha(D.receb, l[0]).nome + " caiu" : plural(l.length, "recebimento marcado", "recebimentos marcados"), l.length === 1 ? [["Outro valor", () => fReceb(acha(D.receb, l[0]), true)]] : []); },
  /** Marca de uma vez tudo que já era para ter caído. */
  caiuTudo() {
    const l = pendentes().filter(r => r.data <= hoje()).map(r => r.id), um = l.length === 1 ? l[0] : null;
    if (!l.length) return;
    toque();
    muda(() => l.forEach(id => { const r = acha(D.receb, id); r.real = r.prev; }), um ? acha(D.receb, um).nome + " caiu" : plural(l.length, "recebimento marcado", "recebimentos marcados"), [["Outro valor", () => (um ? fReceb(acha(D.receb, um), true) : A.verReceb())]]);
  },
  posso() { fPosso(); },
  falar() { if (nat && nat.ouvir) nat.ouvir(); else if (IPHONE) { fPergunta(); veioDaVoz = true; casca.focaPergunta(); } else avisa("Só funciona no app instalado"); },
  atualizar() { fAtualizar(); },
  procurarVersao() { procuraVersao(); },
  sobraV(v) { sobraV = +v; D.ui.sobra = sobraV; salvar(); desenha(); },
  tempo(n) { tempo12 = +n; desenha(); },
  moeda(m) { moedaQ = m; desenha(); },
  lugar: fLugar,
  cotacao() { lerMercado(true); }, fipe() { fFipe(); }, leiOk() { D.ui.leiVista = true; salvar(); desenha(); },
  verLei() {
    const b = D.sal.bruto, l = (t, d) => `<div class="lin"><span>${t}</span><b>${R(cent(b / d * 2))}</b></div>`;
    folha({ titulo: "Hora extra pela lei nova", ok: "Entendi", acao: () => { D.ui.leiVista = true; salvar(); desenha(); }, corpo: `<p>A jornada baixou de 44 para 42 horas por semana. O salário não muda, mas passa a ser dividido por menos horas. Por isso, cada hora extra vale mais.</p><div>${l("Hora a 100% até 15/12/2026", D.sal.divisor)}${l("Desde 16/12/2026", Math.min(D.sal.divisor, 210))}${l("A partir de 16/12/2027", Math.min(D.sal.divisor, 200))}</div><p class="nota">Pela Emenda 141 e pelo Decreto 13.173, de 2026. Se a sua convenção tiver um número menor, vale o menor. O app já fez a conta das suas folhas: confira com o holerite. Para desligar, vá em Meu salário e jornada.</p><button type="button" class="bot leve peq larg" data-a="cfgSalario">Meu salário e jornada</button>` });
  },
  porWidget(id) { if (nat && nat.porWidget && (id === "metas" ? nat.porWidgetMetas && nat.porWidgetMetas() : nat.porWidget())) return; avisa("Segure um espaço vazio da tela inicial, toque em Widgets e procure Meu Dinheiro."); },
  plano() { fPlano(); },
  banco: fBanco, movs() { fMovs(); }, mov: fMov, acertar: fAcertar,
  site(id) { foiSite = true; if (nat && nat.abrirSite) nat.abrirSite(id); },
  lerBanco() { fecha(); atualizaBanco(); },
  trocarBanco() { fLigarBanco(true); },
  desligarBanco() {
    folha({
      titulo: `Desligar ${D.banco.nome}?`, ok: "Desligar", perigo: true,
      corpo: "<p>O app apaga as chaves e para de ler o banco. O que já foi anotado continua aqui. Para tirar também a autorização, abra a Carteira da Pluggy.</p>",
      acao: () => { nat.esquecerBanco(); D.banco = null; salvar(); desenha(); avisa("Banco desligado"); }
    });
  },
  separar: fSeparar,
  guardar(id) { fGuardar(acha(D.metas, id)); },
  guardarSobra(id) { fGuardar(acha(D.metas, id), false, sobraV); },
  concluir(id) { const m = acha(D.metas, id); muda(() => { m.feita = true; m.fim = hoje(); }, nomeMeta(m) + " concluída"); },
  editMeta(id) { fMeta(acha(D.metas, id)); },
  novaMeta() { fMeta(); },
  ano(n) { mes = somaMes(mes, 12 * n); verDias = false; desenha(); },
  verMes(id) { mes = id; verDias = false; desenha(); irAte($("#m-" + id), !calmo.matches); },
  /** Troca entre um mês por vez e o ano todo. */
  todos(id) { D.ui.todos = id === "sim"; salvar(); desenha(); irAte($("#m-" + mes) || $("#horas")); },
  abrirMes(id) { mes = id; verDias = false; A.todos("nao"); },
  usarDias(id) { mes = id; muda(() => C.mudaRegra(D, () => { garante(id).modo = "dias"; }), `Agora ${mesDe(id)} usa os dias marcados`); },
  /** O que o toque no calendário marca: 100% ou 70%. "horas" troca o calendário por dois campos. */
  pincel(id) {
    const modo = id === "horas" ? "horas" : "dias";
    if (modo === "dias") pincel = +id;
    if (!D.ui.todos && dadosMes(mes).modo !== modo) {
      const c = modo === "horas" ? conta(folhaDe(mes)) : null; // começa pelas horas dos dias marcados: trocar sem querer não zera nada
      C.mudaRegra(D, () => { const x = garante(mes); x.modo = modo; if (c && !x.h100 && !x.h70) { x.h100 = c.h100; x.h70 = c.h70; } });
      salvar();
    }
    desenha();
  },
  dia(d) {
    mes = d.slice(0, 7);
    const x = garante(mes), dia = d.slice(8), v = x.dias[dia];
    $("#aviso").classList.remove("on"); // o Desfazer de antes apagaria este dia
    toque();
    const marca = !(v && v.t === pincel);
    C.mudaRegra(D, () => { if (marca) x.dias[dia] = { t: pincel, h: v ? v.h : D.sal.jornada[dataDe(d).getDay()] }; else delete x.dias[dia]; });
    salvar();
    desenha();
    if (marca && D.sal.fecha && +dia > D.sal.fecha && !disseCorte) { disseCorte = true; const f = C.folhaDoDia(D, d); avisa(`Dia ${+dia} já é da folha seguinte: cai em ${diaMes(conta(f).dataR)}`, [["Ver", () => { mes = somaMes(mes, 1); desenha(); }]]); }
  },
  marcarTodos(id) {
    const fer = C.feriados(+mes.slice(0, 4)), x = garante(mes), l = [];
    for (let i = 1; i <= C.ultimoDia(mes); i++) {
      const dia = String(i).padStart(2, "0"), d = mes + "-" + dia, s = dataDe(d).getDay();
      if (id === "dom" ? s === 0 : id === "sab" ? s === 6 : fer[d]) l.push([dia, s]);
    }
    const todos = l.every(([dia]) => x.dias[dia] && x.dias[dia].t === pincel);
    toque();
    muda(() => C.mudaRegra(D, () => l.forEach(([dia, s]) => { const x2 = garante(mes); if (todos) delete x2.dias[dia]; else x2.dias[dia] = { t: pincel, h: x2.dias[dia] ? x2.dias[dia].h : D.sal.jornada[s] }; })), todos ? "Dias desmarcados" : plural(l.length, "dia marcado", "dias marcados") + ` a ${pincel}%`);
  },
  limparDias() { muda(() => C.mudaRegra(D, () => { garante(mes).dias = {}; }), "Calendário limpo"); },
  proxMes() { mes = somaMes(mes, 1); desenha(true); },
  irConta() { A.verHolerite(folhaDe(mes)); },
  editDia: fDia,
  lancar() {
    const f = folhaDe(mes), s = situacao(f);
    muda(() => lancarMes(f), `Salário de ${mesDe(f)} ${s === "mudou" ? "atualizado" : "lançado"} nos recebimentos`, [["Ver", () => { pilha = []; tela = "dinheiro"; aba = "receb"; mesG = conta(f).dataA.slice(0, 7); desenha(true); }]]);
    toque();
  },
  cfgSalario: fSalario, tabInss: fTabela, quandoCai: fQuandoCai, ferias: fFerias, fgts: fFgts, admissao: fAdmissao,
  lancar13() { const ano = ano13(); muda(() => { lancar13(ano); D.sal.auto13 = Math.max(D.sal.auto13, ano); }, `13º de ${ano} nos recebimentos`); toque(); },
  contarFgts(id) { const m = acha(D.metas, id); muda(() => soUmaFgts(m), `O FGTS agora conta em ${nomeMeta(m)}`); },
  partes(id) { fPartes(acha(D.metas, id)); },
  limite() {
    folha({
      titulo: "Limite de gastos do mês", ok: "Salvar", foco: '[name="v"]', corpo: grande("v", D.limite || null, "Limite do mês") + `<p class="nota" style="text-align:center">O app avisa quando passar e deixa esse valor de fora na hora de separar. Vazio, fica sem limite.</p>`,
      acao: f => { muda(() => { D.limite = valor(f.v) || 0; }, "Limite atualizado"); }
    });
  },
  ligarAvisos() { if (nat) nat.pedirAvisos(); },
  exportar() { baixar("meu-dinheiro-" + hoje() + ".json", "application/json", JSON.stringify(D, null, 1)); if (IPHONE) { D.ui.copiaEm = hoje(); salvar(); desenha(); } },
  copiaDepois() { D.ui.copiaEm = C.somaDias(hoje(), -23); salvar(); desenha(); avisa("Lembro você de novo daqui a uma semana"); },
  noCalendario: fCalendario,
  semCalendario() { D.ui.calEm = "0"; salvar(); desenha(); avisa("Dá para colocar depois, em Ajustes"); },
  planilha() { baixar64("meu-dinheiro-" + hoje() + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", C.planilha(D, hoje())); },
  importar() { $("#arq").click(); },
  apagar() {
    folha({
      titulo: "Apagar tudo?", ok: "Apagar tudo", perigo: true, corpo: `<p>Recebimentos, gastos${temBanco() ? ", metas e a ligação com o banco" : " e metas"} somem ${dentroC() ? "daqui e do outro aparelho, porque a conta é a mesma" : "deste celular"}. Salve uma cópia antes, se quiser guardar.</p>`,
      acao: () => { if (nat && nat.esquecerBanco) nat.esquecerBanco(); muda(() => { const ui = D.ui; D = C.inicial(); D.ui = ui; }, "Tudo apagado"); }
    });
  },
  fechar: fecha
};
function irAte(el, suave) { if (el) el.scrollIntoView({ block: "start", behavior: suave ? "smooth" : "auto" }); }
function baixar(nome, tipo, conteudo) {
  if (nat) { nat.salvarArquivo(nome, tipo, conteudo); return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  a.download = nome;
  a.click();
}

/** Como baixar(), para arquivos que não são de texto. */
function baixar64(nome, tipo, b64) {
  if (nat && nat.salvarBase64) { nat.salvarBase64(nome, tipo, b64); return; }
  const a = document.createElement("a");
  a.href = `data:${tipo};base64,${b64}`;
  a.download = nome;
  a.click();
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-a],[data-f]");
  if (!b) { if (e.target.id === "fundo") fecha(); return; }
  if (!F && b.closest("#folha")) return; // toque repetido, com a janela já fechando
  if (b.dataset.f) {
    if (b.dataset.f === "excluir") { const f = F.excluir[1]; fecha(); f(); } else F.cliques[b.dataset.f](b.dataset.v);
  } else A[b.dataset.a](b.dataset.id);
});
/* ---------- segurar o dedo em um lançamento, no celular ---------- */
/** O que dá para fazer com um gasto ou uma entrada, em um toque. No PC, é o botão direito. */
function fMexer(tipo, id) {
  const g = tipo === "g" && acha(D.gastos, id), r = tipo === "r" && acha(D.receb, id), x = g || r;
  if (!x) return;
  const iguais = g ? D.gastos.filter(y => C.simples(y.nome) === C.simples(g.nome)) : [], op = (f, i, t, s = "") => `<button type="button" class="opcao" data-f="${f}"><span class="ic">${ico(i)}</span><span><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span></button>`;
  const vai = f => () => { fecha(); f(); };
  folha({
    titulo: x.nome, ok: "", excluir: null,
    corpo: `<p class="nota" style="font-size:15px">${R(g ? g.valor : r.real != null ? r.real : r.prev)}, ${diaMes(x.data)}${iguais.length > 1 ? `. ${iguais.length} vezes, ${R(soma(iguais, y => y.valor))} ao todo` : ""}</p>`
      + (g && !g.conta ? `<div class="fichas trocaC" role="group" aria-label="Trocar a categoria">${CATEGORIAS.map(c => `<button type="button" class="ficha" data-f="cat" data-v="${c}" aria-pressed="${c === g.cat}">${c}</button>`).join("")}</div>` : "")
      + `<div class="opcoes">${g ? op("denovo", "repete", "Anotar de novo hoje") + (g.conta ? "" : op("imp", "info", g.imp ? "Não foi por impulso" : "Foi por impulso") + op("rachar", "pessoas", "Rachar com alguém") + op("fixa", "recibo", "Virar conta fixa")) + (iguais.length > 1 ? op("ver", "lupa", `Ver os ${iguais.length}`) : "") : op("marcar", "check", r.real != null ? "Ainda não caiu" : "Já caiu")}${op("editar", "ajustes", "Editar")}${op("tirar", "lixo", "Excluir")}</div>`,
    cliques: {
      cat: c => { fecha(); if (c !== g.cat) muda(() => { acha(D.gastos, id).cat = c; }, `${g.nome} em ${c}`, iguais.some(y => y !== g && y.cat !== c && !y.conta) ? [["Mudar todos", () => muda(() => D.gastos.forEach(y => { if (!y.conta && C.simples(y.nome) === C.simples(g.nome)) y.cat = c; }), `Todos os de ${g.nome} em ${c}`)]] : []); },
      denovo: vai(() => anotar({ nome: g.nome, valor: g.valor, data: hoje(), cat: g.cat }, `${g.nome}, ${R(g.valor)}, hoje`)),
      imp: vai(() => muda(() => { const y = acha(D.gastos, id); if (y.imp) delete y.imp; else y.imp = true; }, g.imp ? `${g.nome} sem a marca` : `${g.nome} por impulso`)),
      rachar: () => fRachar(id), fixa: () => fConta(null, { nome: g.nome, valor: g.valor, dia: +g.data.slice(8), cat: g.cat }), marcar: vai(() => A.marcar(id)), editar: () => (g ? fGasto(g) : fReceb(r)),
      ver: vai(() => { A.verGastos(); casca.setState({ busca: g.nome }); }),
      tirar: vai(() => muda(() => { const l = g ? D.gastos : D.receb; l.splice(l.indexOf(acha(l, id)), 1); }, g ? "Gasto excluído" : "Recebimento excluído"))
    }
  });
}
let segura = 0, seguraDe = null, comeu = 0;
const abreMexer = b => { soltaDedo(); comeu = Date.now(); vibra(18); fMexer(b.dataset.a === "editGasto" ? "g" : "r", b.dataset.id); };
const soltaDedo = () => { clearTimeout(segura); seguraDe = null; };
document.addEventListener("pointerdown", e => {
  soltaDedo();
  const b = !PC && !F && e.isPrimary && e.target.closest && e.target.closest('#app [data-a="editGasto"], #app [data-a="editReceb"]');
  if (!b) return;
  seguraDe = [e.clientX, e.clientY];
  segura = setTimeout(() => abreMexer(b), 480);
}, { passive: true });
document.addEventListener("pointermove", e => { if (seguraDe && Math.hypot(e.clientX - seguraDe[0], e.clientY - seguraDe[1]) > 9) soltaDedo(); }, { passive: true });
["pointerup", "pointercancel", "scroll"].forEach(t => document.addEventListener(t, () => { soltaDedo(); if (comeu && t === "pointerup") comeu = Date.now(); }, { passive: true, capture: true }));
document.addEventListener("click", e => { if (comeu && Date.now() - comeu < 350) { e.preventDefault(); e.stopImmediatePropagation(); } comeu = 0; }, true); // soltar o dedo não vale como toque
document.addEventListener("contextmenu", e => {
  const m = !PC && e.target.closest('#app [data-a="editGasto"], #app [data-a="editReceb"]'); // alguns celulares avisam antes do nosso tempo
  if (m) { e.preventDefault(); if (!F && seguraDe) abreMexer(m); return; }
  const b = e.target.closest(".cal button, .cal2 button"), d = b && (b.dataset.dia || b.dataset.id);
  if (d) { e.preventDefault(); toque(); fDia(d); }
});
document.addEventListener("toggle", e => { if (e.target.id === "verDias") verDias = e.target.open; }, true);
document.addEventListener("input", e => {
  const el = e.target;
  if (el.dataset.din !== undefined) { // os números entram pela direita, como no app do banco
    const n = el.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 10), apagou = (e.inputType || "").startsWith("delete");
    el.value = !n || (apagou && !+n) ? "" : fmt(+n / 100);
    el.setSelectionRange(el.value.length, el.value.length);
    ajustaGrande();
  }
  if (el.id === "sobraV") { // refaz as contas sem tirar o teclado
    sobraV = valor(el.value) || 0;
    D.ui.sobra = sobraV;
    casca.guardaDepois();
    casca.forceUpdate();
  }
  if (F && F.aoMudar && el.closest("#folha")) F.aoMudar(dadosFolha());
  if (F && el.closest("#folha")) $("#folha .erro").textContent = "";
});
document.addEventListener("change", e => {
  const el = e.target, k = el.dataset.aj;
  if (el.id === "arq") {
    const arq = el.files[0];
    el.value = "";
    if (!arq) return;
    arq.text().then(t => {
      let d = null;
      try { d = C.migrar(JSON.parse(t)); } catch (x) { /* não é cópia */ }
      if (!d) return avisa("Esse arquivo não é uma cópia do Meu Dinheiro");
      muda(() => {
        const { ui, banco } = D, ligado = temBanco(), velho = d.banco, zerado = !D.receb.length && !D.gastos.length && !D.metas.length;
        D = d;
        D.ui = zerado ? { ...d.ui, viu: ui.viu } : ui; // no app recém-instalado, a cor e o tema voltam junto
        D.banco = ligado ? { ...banco, ult: "", fila: [], vistos: velho ? velho.vistos : {} } : null; // lê de novo o que a cópia não tem
      }, `Cópia aberta: ${plural(d.receb.length, "recebimento", "recebimentos")}, ${plural(d.gastos.length, "gasto", "gastos")}`);
      tentou = 0;
      bancoSeVelho();
    }).catch(() => avisa("Não deu para ler o arquivo"));
    return;
  }
  if (!k) return;
  if (k === "trava") {
    if (!nat) { el.checked = false; return avisa("Só funciona no app instalado"); }
    if (IPHONE) return void nat.travar(el.checked).then(mudou => { if (mudou) avisa(el.checked ? "O app vai pedir a senha ao abrir" : "Senha desligada"); else el.checked = !el.checked; });
    if (!nat.travar(el.checked)) { el.checked = false; return avisa("Crie antes uma senha nas configurações do celular"); }
    agendar(); // com a senha ligada, o widget esconde os valores
    return avisa(el.checked ? "O app vai pedir a senha ao abrir" : "Senha desligada");
  }
  if (k === "copiaAuto") { if (!el.checked) return ligaCopia(false); el.checked = false; return fCopia(); }
  if (k === "salAuto") { D.sal.auto = el.checked; salvar(); desenha(); return avisa(el.checked ? "O app lança o salário todo mês" : "O salário não entra mais sozinho"); }
  if (/^auto:/.test(k)) { const c = acha(D.contas, k.slice(5)); if (!c) return; if (el.checked) c.auto = hoje(); else delete c.auto; salvar(); desenha(); return avisa(el.checked ? `${c.nome}: o app anota no vencimento` : `${c.nome}: agora é você quem marca`); }
  if (k === "falar") { D.ui.falar = el.checked; salvar(); return; }
  if (k === "sozinho") { D.ui.sozinho = el.checked; salvar(); return avisa(el.checked ? "As próximas versões entram sozinhas" : "O app só avisa quando sair versão nova"); }
  if (/^hora[RGD]$/.test(k)) { if (el.value) D.avisos[k] = el.value; } else {
    D.avisos[k] = el.checked;
    if (el.checked && nat && !nat.podeAvisar()) nat.pedirAvisos();
  }
  salvar();
  desenha();
});
document.addEventListener("keydown", e => {
  const g = e.target.closest && e.target.closest(".graf"), passo = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
  if (g && passo) { const x = GRAF[g.dataset.g]; e.preventDefault(); clearTimeout(soltou); escolhe(g, (x.i == null ? x.agora || 0 : x.i) + passo); soltou = setTimeout(() => { if (g.isConnected) larga(g); }, 6000); }
  if (e.key === "Escape") voltar();
  if (e.key !== "Tab" || !F) return;
  const l = $$("button:not(:disabled), input, select", $("#folha")).filter(x => x.offsetParent), i = l.indexOf(document.activeElement);
  if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
});

/* ---------- chamadas do Android ---------- */
/** Botão voltar do celular. Devolve false quando é para sair do app. */
function voltar() {
  if (F) { if (F.volta) F.volta(); else fecha(); return true; }
  if (casca.state.folha) { casca.fechaFolha({ pag: 0 }); return true; }
  if (DENTRO.includes(tela)) { A.voltar(); return true; }
  if (tela === "agentes" && Agentes.volta()) return true; // de um agente para todos
  if (tela !== "inicio") { A.ir("inicio"); return true; }
  return false;
}
/** Para o menu do PC. */
function telaAberta() { return tela; }
/** Abre a tela pedida por um atalho do ícone ou por uma notificação. */
function atender() {
  const p = nat ? nat.pedido() : "";
  if (!p) return;
  if (F) fecha();
  const f = /^fazer:(\w+):?(.*)$/.exec(p); // o botão de uma notificação, como "Já caiu"
  if (f) {
    tela = "inicio"; desenha(true);
    if (f[1] === "caiuTudo") A.caiuTudo();
    else if (f[1] === "trabalhei" && C.ehData(f[2])) A.trabalhei(f[2]);
    else if (f[1] === "pagou" && acha(D.deve, f[2])) A.pagou(f[2]);
    else if (f[1] === "pagar") { const [id, m] = f[2].split("@"); if (acha(D.contas, id) && !D.gastos.some(g => g.conta === id && g.cm === m)) A.pagar(f[2]); }
    return;
  }
  if (p === "gasto") { if (tela === "dinheiro") tela = "inicio", desenha(true); A.novo(); }
  else if (p === "perguntar") A.perguntar();
  else if (p === "deve") A.ir("deve");
  else if (p === "agentes") A.ir("agentes");
  else if (p === "falar") A.falar();
  else if (p === "atualizar") { tela = "inicio"; desenha(true); fAtualizar(); }
  else if (p === "banco") { tela = "inicio"; desenha(true); if (temBanco() && D.banco.fila.length) fMovs(); }
  else if (p === "receber") A.verReceb();
  else if (p === "separar") { tela = "inicio"; desenha(true); if (C.totais(D).livre >= 1 && metasAbertas().length) fSeparar(); }
  else if (p === "ponto") { tela = "salario"; desenha(true); }
  else if (p === "contas") A.ir("contas");
  else if (p === "habitos" || p === "metas") A.ir(p);
  else if (p === "datas") A.ir("datas");
  else if (p === "semana") { A.ir("inicio"); A.semana(); }
  else if (p === "mes") A.verResumo(somaMes(mesHoje(), -1));
}
/** O app voltou para a frente: o dia pode ter mudado. */
function acordar() {
  if (foiSite && leBanco()) lerAteMudar(D.banco.em, 3);
  foiSite = false;
  if (continuaInstalando()) return;
  contaVoltou();
  if (F) return teclado();
  autoLancar();
  autoPagar();
  usaColheita();
  agendar(); // o dia mudou, e os avisos também
  desenha();
  contaSincroniza();
  bancoSeVelho();
  versaoSeVelha();
}

const casca = new Casca();
aplicarTema();
usaColheita();
casca.abre($("#app"), Modelo);
desenha(true);
agendar();
contaComeca(perdeu || zerado);
if (perdeu) avisa("Não consegui ler os dados antigos. Guardei uma cópia deles no celular.");
if (!D.ui.regra27) { D.ui.regra27 = true; if (C.regrasNovas(D)) salvar(); else guardaAqui(); }
if (D.ui.viu < 19) { if (PC && D.ui.viu < 3) { D.ui.viu = 19; guardaAqui(); } else fNovidades(); }
autoLancar();
autoPagar();
atender();
continuaInstalando();
bancoSeVelho();
procuraVersao(true); // ao abrir, sempre: a versão nova aparece na hora no Painel
setTimeout(() => lerMercado().then(fipeDoMes), 3000); // uma vez por dia, para já estar pronto em Sobrou dinheiro
