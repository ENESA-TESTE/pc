"use strict";
/* Só do PC: Gráficos, em que clicar em um pedaço filtra os outros, e Limites, com um controle para cada categoria. */
(() => {
  Object.assign(NOMES_T, { graficos: "Gráficos", limites: "Limites" });
  DENTRO.push("graficos", "limites");
  const { num0, semacento, abreTabela } = Mesa;
  const DS = [1, 2, 3, 4, 5, 6, 0]; // a semana começa na segunda, como a folha
  let G = { per: "", cat: "", dia: null, nome: "" }, corte = { cat: "", p: 20 };
  const PERS = () => { const a = mesHoje(); return [[a, "Este mês"], [somaMes(a, -1), "Mês passado"], ["3", "3 meses"], ["12", "12 meses"], ["tudo", "Tudo"]]; };
  const dentro = p => (p === "tudo" ? () => true : p.length < 7 ? d => d > C.somaDias(hoje(), -(p === "3" ? 91 : 365)) && d <= hoje() : d => d.startsWith(p));
  const passa = (g, sem) => (sem === "cat" || !G.cat || g.cat === G.cat) && (sem === "dia" || G.dia == null || dataDe(g.data).getDay() === G.dia) && (sem === "nome" || !G.nome || semacento(g.nome) === G.nome);
  const total = l => soma(l, g => g.valor);
  function acumulado(m) {
    const at = m === mesHoje() ? +hoje().slice(8) : C.ultimoDia(m), ant = somaMes(m, -1), n = Math.max(C.ultimoDia(m), C.ultimoDia(ant)), curva = (mm, ate) => { let s = 0; const por = {}; D.gastos.filter(g => g.data.startsWith(mm) && passa(g)).forEach(g => { por[+g.data.slice(8)] = (por[+g.data.slice(8)] || 0) + g.valor; }); return Array.from({ length: ate }, (_, i) => (s = cent(s + (por[i + 1] || 0)))); };
    return { a: curva(m, at), b: curva(ant, C.ultimoDia(ant)), n, m, ant };
  }
  /** O gasto do mês somando dia a dia, contra o mês de antes. */
  function linhaAc({ a, b, n, m, ant }) {
    const W = 640, H = 200, max = Math.max(1, ...a, ...b) * 1.08, X = i => (n < 2 ? 0 : i / (n - 1) * W), Y = v => H - v / max * H, cam = l => l.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(""), fa = a[a.length - 1] || 0, fb = b[Math.min(b.length, a.length) - 1] || 0, dif = cent(fa - fb);
    return `<div class="topoG"><h2>Somando dia a dia</h2><p class="legenda"><span><i class="q1"></i>${Maiusc(mesDe(m))}</span><span><i class="traco"></i>${Maiusc(mesDe(ant))}</span></p></div>
      <div class="acG" data-max="${max}" data-n="${n}" data-a="${a.join()}" data-b="${b.join()}" data-m="${m}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Até agora ${R(fa)}, contra ${R(fb)} no mesmo dia do mês de antes"><path d="M0 ${H}H${W}M0 ${H / 2}H${W}" class="gradeG"/><path d="${cam(b)}" class="lb"/>${a.length ? `<path d="${cam(a)}L${X(a.length - 1)} ${H}L0 ${H}Z" class="aa"/><path d="${cam(a)}" class="la"/>` : ""}</svg><i class="miraG" hidden></i><div class="dizG" hidden></div></div><div class="eixoG" aria-hidden="true"><span>1</span><span>${Math.round(n / 2)}</span><span>${n}</span></div>
      <p class="fraseG">${!b.length || !b[b.length - 1] ? `Até agora, ${R(fa)}.` : dif > 0 ? `<b>${R(dif)} a mais</b> que em ${mesDe(ant)}, no mesmo dia.` : dif < 0 ? `<b>${R(-dif)} a menos</b> que em ${mesDe(ant)}, no mesmo dia.` : `Igual a ${mesDe(ant)}, no mesmo dia.`}</p>`;
  }
  function porMes(l) {
    const ms = [...new Set(l.map(g => g.data.slice(0, 7)))].sort().slice(-12), v = ms.map(m => total(l.filter(g => g.data.startsWith(m)))), max = Math.max(1, ...v);
    return `<div class="topoG"><h2>Mês a mês</h2><p class="nota">Clique para abrir o mês</p></div><div class="colG">${ms.map((m, i) => `<button type="button" data-a="gPer" data-id="${m}" aria-label="${nomeMes(m)}, ${R(v[i])}"><b>${num0(v[i])}</b><i style="height:${v[i] / max * 150}px"></i><span>${mesDe(m).slice(0, 3)}</span></button>`).join("")}</div>`;
  }
  function telaG() {
    const ok = dentro(G.per), base = D.gastos.filter(g => ok(g.data)), l = base.filter(g => passa(g)), mes = G.per.length === 7, cs = CATEGORIAS.map(c => ({ c, v: total(base.filter(g => g.cat === c && passa(g, "cat"))) })).filter(x => x.v || x.c === G.cat).sort((a, b) => b.v - a.v), tc = soma(cs, x => x.v) || 1, mc = Math.max(1, ...cs.map(x => x.v));
    const sd = base.filter(g => passa(g, "dia")), dias = DS.map(d => { const y = sd.filter(g => dataDe(g.data).getDay() === d); return { d, v: total(y), n: y.length }; }), md = Math.max(1, ...dias.map(x => x.v));
    const nomes = {}; base.filter(g => passa(g, "nome")).forEach(g => { const k = semacento(g.nome), x = nomes[k] = nomes[k] || { k, nome: g.nome, cat: g.cat, v: 0, n: 0 }; x.v = cent(x.v + g.valor); x.n++; });
    const tn = Object.values(nomes).sort((a, b) => b.v - a.v).slice(0, 7), mn = Math.max(1, ...tn.map(x => x.v)), maiores = [...l].sort((a, b) => b.valor - a.valor).slice(0, 6);
    const filtros = [G.cat && ["cat", G.cat], G.dia != null && ["dia", DIAS[G.dia]], G.nome && ["nome", (nomes[G.nome] || { nome: G.nome }).nome]].filter(Boolean);
    return `<div class="barG"><div class="segG" role="group" aria-label="Período">${PERS().map(([v, t]) => `<button type="button" data-a="gPer" data-id="${v}" aria-pressed="${v === G.per}">${t}</button>`).join("")}</div>${mes && !PERS().some(x => x[0] === G.per) ? `<span class="fG">${nomeMes(G.per)}</span>` : ""}
      ${filtros.map(([k, t]) => `<button type="button" class="fG" data-a="gTira" data-id="${k}" aria-label="Tirar o filtro ${esc(t)}">${esc(Maiusc(t))}${ico("x")}</button>`).join("")}<button type="button" class="bot leve peq fimG" data-a="gTabela">${ico("lupa")}Ver na tabela</button></div>
      ${!base.length ? '<div class="blocoG"><div class="vazio"><b>Nenhum gasto nesse período</b><p>Escolha outro, aí em cima.</p></div></div>' : `<div class="gradG"><section class="blocoG larG">${mes ? linhaAc(acumulado(G.per)) : porMes(l)}</section>
      <section class="blocoG"><div class="topoG"><h2>Por categoria</h2><p class="nota">Clique para filtrar tudo</p></div>${cs.map(x => `<button type="button" class="barraG" data-a="gCat" data-id="${x.c}" aria-pressed="${G.cat === x.c}" ${G.cat && G.cat !== x.c ? 'data-fora' : ""}>${icCat(x.c)}<span><span>${x.c}<b>${R(x.v)}</b></span><i style="width:${x.v / mc * 100}%"></i></span><em>${Math.round(x.v / tc * 100)}%</em></button>`).join("")}</section>
      <section class="blocoG"><div class="topoG"><h2>Dias da semana</h2><p class="nota">Em que dia você mais gasta</p></div><div class="colG sete">${dias.map(x => `<button type="button" data-a="gDia" data-id="${x.d}" aria-pressed="${G.dia === x.d}" ${G.dia != null && G.dia !== x.d ? "data-fora" : ""} aria-label="${DIAS[x.d]}, ${R(x.v)} em ${plural(x.n, "gasto", "gastos")}"><b>${x.v ? num0(x.v) : ""}</b><i style="height:${x.v / md * 150}px"></i><span>${DIAS[x.d].slice(0, 3)}</span></button>`).join("")}</div></section>
      <section class="blocoG"><div class="topoG"><h2>Onde mais foi</h2><p class="nota">Somando os de mesmo nome</p></div>${tn.map(x => `<button type="button" class="barraG" data-a="gNome" data-id="${esc(x.k)}" aria-pressed="${G.nome === x.k}" ${G.nome && G.nome !== x.k ? "data-fora" : ""}>${icCat(x.cat)}<span><span>${esc(x.nome)}<b>${R(x.v)}</b></span><i style="width:${x.v / mn * 100}%"></i></span><em>${x.n}x</em></button>`).join("")}</section>
      <section class="blocoG"><div class="topoG"><h2>Os maiores</h2><p class="nota">Clique para abrir</p></div>${maiores.map(g => `<button type="button" class="linA" data-k="saiu|${esc(g.id)}" data-a="editGasto" data-id="${esc(g.id)}"><span><b>${esc(g.nome)}</b><small>${diaMes(g.data)}, ${g.cat}</small></span><b>${R(g.valor)}</b></button>`).join("")}</section>
      <section class="blocoG larG" id="corteG">${corteG()}</section></div>`}`;
  }
  /** E se eu gastar menos? Pela média dos últimos meses completos. */
  const media = c => { const a = mesHoje(), ms = [1, 2, 3].map(n => somaMes(a, -n)).filter(m => D.gastos.some(g => g.data.startsWith(m))), usa = ms.length ? ms : [a]; return total(D.gastos.filter(g => (!c || g.cat === c) && usa.includes(g.data.slice(0, 7)))) / usa.length; };
  function corteG() {
    const cs = CATEGORIAS.filter(c => media(c) > 0);
    if (!cs.length) return "";
    if (!cs.includes(corte.cat)) corte.cat = cs.sort((a, b) => media(b) - media(a))[0];
    return `<div class="topoG"><h2>E se eu gastar menos?</h2><p class="nota">Pela média dos últimos meses</p></div><div class="corteL"><div><div class="fichas">${CATEGORIAS.filter(c => media(c) > 0).map(c => `<button type="button" class="ficha" data-a="gCorte" data-id="${c}" aria-pressed="${c === corte.cat}">${c}</button>`).join("")}</div>
      <label class="desl"><span>Cortar <b id="cortP">${corte.p}%</b> de ${corte.cat}</span><input type="range" min="0" max="100" step="5" value="${corte.p}" data-corte style="--p:${corte.p}%" aria-label="Quanto cortar de ${corte.cat}"></label></div><div class="caixG" id="cortR">${corteR()}</div></div>`;
  }
  function corteR() {
    const md = media(corte.cat), v = cent(md * corte.p / 100);
    return `<p><span>Hoje, por mês</span><b>${R(cent(md))}</b></p><p><span>Passaria a</span><b>${R(cent(md - v))}</b></p><p class="gr"><span>Sobra a mais em 1 ano</span><b>${R(cent(v * 12))}</b></p>`;
  }
  casca.v_graficos = () => {
    if (!G.per) G.per = mesHoje();
    const ok = dentro(G.per), l = D.gastos.filter(g => ok(g.data) && passa(g)), t = total(l), nd = new Set(l.map(g => g.data)).size, onde = { 3: "nos últimos 3 meses", 12: "nos últimos 12 meses", tudo: "ao todo" }[G.per] || "em " + nomeMes(G.per);
    return { v: t, rotulo: `${G.cat || "Gastos"} ${onde}`, resumo: l.length ? `${plural(l.length, "gasto", "gastos")} em ${plural(nd, "dia", "dias")}, média de ${R(cent(t / l.length))} cada` : "Nada com esse filtro", ...(G.per.length === 7 ? { mesCurto: mesAno(G.per), mesAntes: () => { G.per = somaMes(G.per, -1); desenha(); }, mesDepois: () => { G.per = somaMes(G.per, 1); desenha(); } } : {}), temCorpo: true, corpo: telaG() };
  };
  const vira = (k, v) => { G[k] = G[k] === v ? (k === "dia" ? null : "") : v; desenha(); };
  Object.assign(A, {
    gPer(p) { G.per = p; desenha(); }, gCat(c) { vira("cat", c); }, gDia(d) { vira("dia", +d); }, gNome(k) { vira("nome", k); }, gTira(k) { G[k] = k === "dia" ? null : ""; desenha(); }, gCorte(c) { corte.cat = c; desenha(); },
    gTabela() { abreTabela({ tipo: "gastos", cat: G.cat, per: G.per.length === 7 ? G.per : G.per === "tudo" ? "tudo" : hoje().slice(0, 4), q: G.nome ? (D.gastos.find(g => semacento(g.nome) === G.nome) || { nome: "" }).nome : "" }); }
  });
  document.addEventListener("input", e => { const c = e.target.dataset; if (c.corte === undefined) return; corte.p = +e.target.value; e.target.style.setProperty("--p", corte.p + "%"); $("#cortP").textContent = corte.p + "%"; $("#cortR").innerHTML = corteR(); });
  document.addEventListener("pointermove", e => {
    const g = e.target.closest && e.target.closest(".acG"), some = () => $$(".acG").forEach(x => { x.children[1].hidden = x.children[2].hidden = true; });
    if (!g) return some();
    const q = g.getBoundingClientRect(), n = +g.dataset.n, i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - q.left) / q.width * (n - 1)))), a = g.dataset.a.split(",").map(Number), b = g.dataset.b.split(",").map(Number), x = i / (n - 1) * 100, [, mira, diz] = g.children;
    mira.hidden = diz.hidden = false;
    mira.style.left = x + "%";
    diz.innerHTML = `<b>Dia ${i + 1}</b>${i < a.length ? `<span>${Maiusc(mesDe(g.dataset.m))}<em>${R(a[i])}</em></span>` : ""}${i < b.length ? `<span>${Maiusc(mesDe(somaMes(g.dataset.m, -1)))}<em>${R(b[i])}</em></span>` : ""}`;
    diz.style.left = x + "%";
    diz.style.transform = `translateX(${x > 60 ? "calc(-100% - 12px)" : "12px"})`;
  });

  /* ---------- limites ---------- */
  const gastoCat = (m, c) => total(D.gastos.filter(g => g.data.startsWith(m) && g.cat === c)), redondo = v => Math.max(10, Math.round(v / 10) * 10);
  function estado(foi, lim) { // o que falta, e o ritmo até o fim do mês
    const n = C.ultimoDia(mesHoje()) - +hoje().slice(8) + 1, resta = cent(lim - foi);
    return !lim ? ["", "Sem limite"] : resta < 0 ? ["passou", `Passou ${R(-resta)}`] : foi > lim * 0.85 ? ["perto", `Restam ${R(resta)}, ${R(cent(resta / n))} por dia`] : ["", `Restam ${R(resta)}, ${R(cent(resta / n))} por dia`];
  }
  function linhaL(c) {
    const m = mesHoje(), geral = c === "*", foi = geral ? C.gastosDia(D, m) : gastoCat(m, c), lim = (geral ? D.limite : D.tetos[c]) || 0, md = geral ? media("") : media(c), max = redondo(Math.max(geral ? 1000 : 300, md * 2.2, lim * 1.5, foi * 1.2)), [cls, t] = estado(foi, lim);
    return `<div class="limL ${geral ? "geral" : ""}" data-c="${c}">${geral ? `<span class="ic">${ico("limite")}</span>` : icCat(c)}<div class="limN"><b>${geral ? "O mês todo" : c}</b><small>${md ? `média de ${R(cent(md))}` : "sem gastos ainda"}</small></div>
      <div class="limB"><div class="trilhoL"><i class="${cls}" style="width:${Math.min(100, foi / max * 100)}%"></i>${md ? `<u style="left:${Math.min(100, md / max * 100)}%" title="Média: ${R(cent(md))}"></u>` : ""}<input type="range" min="0" max="${max}" step="10" value="${Math.min(max, lim)}" data-lim="${c}" aria-label="Limite de ${geral ? "gastos do mês" : c}"></div><p><span>Foram ${R(foi)}</span><span class="limT ${cls}">${t}</span></p></div>
      <button type="button" class="limV" data-a="${geral ? "limite" : "teto"}" data-id="${geral ? "" : c}" title="Digitar o valor"><b>${lim ? R(lim) : "Sem limite"}</b></button></div>`;
  }
  casca.v_limites = () => {
    const m = mesHoje(), foi = C.gastosDia(D, m), st = soma(CATEGORIAS, c => D.tetos[c] || 0), passou = CATEGORIAS.filter(c => D.tetos[c] && gastoCat(m, c) > D.tetos[c]);
    return { v: D.limite ? cent(D.limite - foi) : foi, rotulo: D.limite ? (D.limite < foi ? "Passou do limite do mês" : `Resta do limite de ${mesDe(m)}`) : `Gastos do dia a dia em ${mesDe(m)}`, resumo: passou.length ? `Passou em ${passou.join(", ").replace(/, ([^,]*)$/, " e $1")}` : D.limite || st ? "Nenhuma categoria passou" : "Arraste para escolher um limite", temCorpo: true,
      corpo: `<div class="topoG"><h2>Arraste para mudar o limite</h2><p class="legenda"><span><i class="q1"></i>Já foi</span><span><i class="riscoL"></i>Sua média</span></p></div>${["*", ...CATEGORIAS].map(linhaL).join("")}<div class="peL"><p>${st ? `As categorias somam <b>${R(st)}</b>${D.limite ? `, e o mês todo, <b>${R(D.limite)}</b>` : ""}.` : "O app avisa quando você chega perto e quando passa."}</p><button type="button" class="bot leve peq" data-a="limMedia">Usar a minha média, com 10% a menos</button>${st ? '<button type="button" class="link" data-a="limTira">Tirar das categorias</button>' : ""}</div>` };
  };
  document.addEventListener("input", e => {
    const c = e.target.dataset.lim;
    if (c === undefined) return;
    const v = +e.target.value, l = e.target.closest(".limL"), [cls, t] = estado(c === "*" ? C.gastosDia(D, mesHoje()) : gastoCat(mesHoje(), c), v);
    $(".limV b", l).textContent = v ? R(v) : "Sem limite"; $(".limT", l).textContent = t; $(".limT", l).className = "limT " + cls; $(".trilhoL i", l).className = cls;
  });
  document.addEventListener("change", e => {
    const c = e.target.dataset.lim;
    if (c === undefined) return;
    const v = +e.target.value, nome = c === "*" ? "o mês todo" : c;
    muda(() => { if (c === "*") D.limite = v; else if (v) D.tetos[c] = v; else delete D.tetos[c]; }, v ? `Limite de ${R(v)} para ${nome}` : `Sem limite para ${nome}`);
    const i = $(`[data-lim="${c}"]`); if (i) i.focus({ preventScroll: true });
  });
  A.limMedia = () => { const l = CATEGORIAS.filter(c => media(c) >= 10); if (!l.length) return avisa("Ainda não há gastos para fazer a média"); muda(() => l.forEach(c => { D.tetos[c] = redondo(media(c) * 0.9); }), `Limite em ${plural(l.length, "categoria", "categorias")}`); };
  A.limTira = () => muda(() => { D.tetos = {}; }, "Categorias sem limite");
})();
