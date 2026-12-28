"use strict";
/* Gráficos, em que tocar em um pedaço filtra os outros; Limites, com um controle para cada categoria; Simular o futuro; Desejos; e Preços e juros.
   Carrega depois de app.js e usa as funções dele. No PC, a tabela de pc/mesa.js entra no lugar do Extrato. */
(() => {
  Object.assign(NOMES_T, { graficos: "Gráficos", limites: "Limites", futuro: "Simular o futuro", desejos: "Desejos", precos: "Preços e juros" });
  Object.assign(DA_BARRA, { graficos: "dinheiro", limites: "dinheiro", futuro: "metas", desejos: "metas", precos: "dinheiro" });
  DENTRO.push("graficos", "limites", "futuro", "desejos", "precos");
  const semacento = C.simples, num0 = v => (D.ui.oculto ? "••••" : Math.round(v).toLocaleString("pt-BR"));
  const DS = [1, 2, 3, 4, 5, 6, 0]; // a semana começa na segunda, como a folha
  let G = { per: "", cat: "", dia: null, nome: "" };
  const PERS = () => { const a = mesHoje(); return [[a, "Este mês"], [somaMes(a, -1), "Mês passado"], ["3", "3 meses"], ["12", "12 meses"], ["tudo", "Tudo"]]; };
  const dentro = p => (p === "tudo" ? () => true : p.length < 7 ? d => d > C.somaDias(hoje(), -(p === "3" ? 91 : 365)) && d <= hoje() : d => d.startsWith(p));
  const passa = (g, sem) => (sem === "cat" || !G.cat || g.cat === G.cat) && (sem === "dia" || G.dia == null || dataDe(g.data).getDay() === G.dia) && (sem === "nome" || !G.nome || semacento(g.nome) === G.nome);
  const total = l => soma(l, g => g.valor);
  function acumulado(m) {
    const at = m === mesHoje() ? +hoje().slice(8) : C.ultimoDia(m), ant = somaMes(m, -1), n = Math.max(C.ultimoDia(m), C.ultimoDia(ant)), curva = (mm, ate) => { let s = 0; const por = {}; D.gastos.filter(g => g.data.startsWith(mm) && passa(g)).forEach(g => { por[+g.data.slice(8)] = (por[+g.data.slice(8)] || 0) + g.valor; }); return Array.from({ length: ate }, (_, i) => (s = cent(s + (por[i + 1] || 0)))); };
    return { a: curva(m, at), b: curva(ant, C.ultimoDia(ant)), n, m, ant };
  }
  /** Onde o mês fecha neste ritmo: a média do dia a dia até hoje, mais as contas fixas que ainda vencem. Nos primeiros dias, é cedo para dizer. */
  function ritmo(m) {
    const d = +hoje().slice(8), n = C.ultimoDia(m);
    if (m !== mesHoje() || d < 5 || d >= n || G.dia != null || G.nome) return null;
    const l = D.gastos.filter(g => g.data.startsWith(m) && g.data <= hoje() && passa(g)), solto = total(l.filter(g => !g.conta));
    if (!solto) return null;
    const dia = cent(solto / d * n), contas = soma(C.contasDe(D, m).filter(c => !c.gasto && (!G.cat || c.cat === G.cat)), c => c.valor), lim = G.cat ? D.tetos[G.cat] : D.limite;
    return { v: cent(total(l) - solto + dia + contas), dia: G.cat ? cent(total(l) - solto + dia + contas) : dia, contas, lim };
  }
  /** O gasto do mês somando dia a dia, contra o mês de antes. */
  function linhaAc({ a, b, n, m, ant }) {
    const rt = ritmo(m);
    const W = 640, H = 200, max = Math.max(1, ...a, ...b, rt ? rt.v : 0) * 1.08, X = i => (n < 2 ? 0 : i / (n - 1) * W), Y = v => H - v / max * H, cam = l => l.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(""), fa = a[a.length - 1] || 0, fb = b[Math.min(b.length, a.length) - 1] || 0, dif = cent(fa - fb);
    return `<div class="topoG"><h2>Somando dia a dia</h2><p class="legenda"><span><i class="q1"></i>${Maiusc(mesDe(m))}</span><span><i class="traco"></i>${Maiusc(mesDe(ant))}</span>${rt ? '<span><i class="ponto"></i>No ritmo de hoje</span>' : ""}</p></div>
      <div class="acG" data-max="${max}" data-n="${n}" data-a="${a.join()}" data-b="${b.join()}" data-m="${m}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Até agora ${R(fa)}, contra ${R(fb)} no mesmo dia do mês de antes"><path d="M0 ${H}H${W}M0 ${H / 2}H${W}" class="gradeG"/><path d="${cam(b)}" class="lb"/>${a.length ? `<path d="${cam(a)}L${X(a.length - 1)} ${H}L0 ${H}Z" class="aa"/><path d="${cam(a)}" class="la"/>` : ""}${rt ? `<path d="M${X(a.length - 1)} ${Y(fa)}L${W} ${Y(rt.v)}" class="lr"/>` : ""}</svg>${rt ? `<i class="fimR" style="top:${Y(rt.v) / H * 100}%"></i>` : ""}<i class="miraG" hidden></i><div class="dizG" hidden></div></div><div class="eixoG" aria-hidden="true"><span>1</span><span>${Math.round(n / 2)}</span><span>${n}</span></div>
      <p class="fraseG">${!b.length || !b[b.length - 1] ? `Até agora, ${R(fa)}.` : dif > 0 ? `<b>${R(dif)} a mais</b> que em ${mesDe(ant)}, no mesmo dia.` : dif < 0 ? `<b>${R(-dif)} a menos</b> que em ${mesDe(ant)}, no mesmo dia.` : `Igual a ${mesDe(ant)}, no mesmo dia.`}${rt ? `</p><p class="fraseG">No ritmo de hoje, ${mesDe(m)} fecha perto de <b>${R(Math.round(rt.v))}</b>${rt.contas ? `, já com ${R(rt.contas)} de contas que faltam` : ""}.${rt.lim ? ` ${G.cat ? "É" : "Sem as contas fixas, são"} ${R(Math.round(rt.dia))}: ${rt.dia > rt.lim ? `<b class="menos-v">${R(Math.round(rt.dia - rt.lim))} acima</b>` : `<b class="mais-v">${R(Math.round(rt.lim - rt.dia))} abaixo</b>`} do limite.` : ""}` : ""}</p>`;
  }
  function porMes(l) {
    const ms = [...new Set(l.map(g => g.data.slice(0, 7)))].sort().slice(-12), v = ms.map(m => total(l.filter(g => g.data.startsWith(m)))), max = Math.max(1, ...v);
    return `<div class="topoG"><h2>Mês a mês</h2><p class="nota">Toque para abrir o mês</p></div><div class="colG">${ms.map((m, i) => `<button type="button" data-a="gPer" data-id="${m}" aria-label="${nomeMes(m)}, ${R(v[i])}"><b>${num0(v[i])}</b><i style="height:${v[i] / max * 150}px"></i><span>${mesDe(m).slice(0, 3)}</span></button>`).join("")}</div>`;
  }
  function telaG() {
    const ok = dentro(G.per), base = D.gastos.filter(g => ok(g.data)), l = base.filter(g => passa(g)), mes = G.per.length === 7, cs = CATEGORIAS.map(c => ({ c, v: total(base.filter(g => g.cat === c && passa(g, "cat"))) })).filter(x => x.v || x.c === G.cat).sort((a, b) => b.v - a.v), tc = soma(cs, x => x.v) || 1, mc = Math.max(1, ...cs.map(x => x.v));
    const sd = base.filter(g => passa(g, "dia")), dias = DS.map(d => { const y = sd.filter(g => dataDe(g.data).getDay() === d); return { d, v: total(y), n: y.length }; }), md = Math.max(1, ...dias.map(x => x.v));
    const nomes = {}; base.filter(g => passa(g, "nome")).forEach(g => { const k = semacento(g.nome), x = nomes[k] = nomes[k] || { k, nome: g.nome, cat: g.cat, v: 0, n: 0 }; x.v = cent(x.v + g.valor); x.n++; });
    const tn = Object.values(nomes).sort((a, b) => b.v - a.v).slice(0, 7), mn = Math.max(1, ...tn.map(x => x.v)), maiores = [...l].sort((a, b) => b.valor - a.valor).slice(0, 6);
    const filtros = [G.cat && ["cat", G.cat], G.dia != null && ["dia", DIAS[G.dia]], G.nome && ["nome", (nomes[G.nome] || { nome: G.nome }).nome]].filter(Boolean);
    return `<div class="barG"><div class="segG trilho" role="group" aria-label="Período">${PERS().map(([v, t]) => `<button type="button" data-a="gPer" data-id="${v}" aria-pressed="${v === G.per}">${t}</button>`).join("")}</div>${mes && !PERS().some(x => x[0] === G.per) ? `<span class="fG">${nomeMes(G.per)}</span>` : ""}
      ${filtros.map(([k, t]) => `<button type="button" class="fG" data-a="gTira" data-id="${k}" aria-label="Tirar o filtro ${esc(t)}">${esc(Maiusc(t))}${ico("x")}</button>`).join("")}${PC || mes ? `<button type="button" class="bot leve peq fimG" data-a="gTabela">${ico("lupa")}${PC ? "Ver na tabela" : "Ver no Extrato"}</button>` : ""}</div>
      ${!base.length ? '<div class="blocoG"><div class="vazio"><b>Nenhum gasto nesse período</b><p>Escolha outro, aí em cima.</p></div></div>' : `<div class="gradG"><section class="blocoG larG">${mes ? linhaAc(acumulado(G.per)) : porMes(l)}</section>
      <section class="blocoG"><div class="topoG"><h2>Por categoria</h2><p class="nota">Toque para filtrar tudo</p></div>${cs.map(x => `<button type="button" class="barraG" data-a="gCat" data-id="${x.c}" aria-pressed="${G.cat === x.c}" ${G.cat && G.cat !== x.c ? 'data-fora' : ""}>${icCat(x.c)}<span><span>${x.c}<b>${R(x.v)}</b></span><i style="width:${x.v / mc * 100}%"></i></span><em>${Math.round(x.v / tc * 100)}%</em></button>`).join("")}</section>
      <section class="blocoG"><div class="topoG"><h2>Dias da semana</h2><p class="nota">Em que dia você mais gasta</p></div><div class="colG sete">${dias.map(x => `<button type="button" data-a="gDia" data-id="${x.d}" aria-pressed="${G.dia === x.d}" ${G.dia != null && G.dia !== x.d ? "data-fora" : ""} aria-label="${DIAS[x.d]}, ${R(x.v)} em ${plural(x.n, "gasto", "gastos")}"><b>${x.v ? num0(x.v) : ""}</b><i style="height:${x.v / md * 150}px"></i><span>${DIAS[x.d].slice(0, 3)}</span></button>`).join("")}</div></section>
      <section class="blocoG"><div class="topoG"><h2>Onde mais foi</h2><p class="nota">Somando os de mesmo nome</p></div>${tn.map(x => `<button type="button" class="barraG" data-a="gNome" data-id="${esc(x.k)}" aria-pressed="${G.nome === x.k}" ${G.nome && G.nome !== x.k ? "data-fora" : ""}>${icCat(x.cat)}<span><span>${esc(x.nome)}<b>${R(x.v)}</b></span><i style="width:${x.v / mn * 100}%"></i></span><em>${x.n}x</em></button>`).join("")}</section>
      <section class="blocoG"><div class="topoG"><h2>Os maiores</h2><p class="nota">Toque para abrir</p></div>${maiores.map(g => `<button type="button" class="linA" data-k="saiu|${esc(g.id)}" data-a="editGasto" data-id="${esc(g.id)}"><span><b>${esc(g.nome)}</b><small>${diaMes(g.data)}, ${g.cat}</small></span><b>${R(g.valor)}</b></button>`).join("")}</section></div>`}`;
  }
  /** Quanto sai por mês, pela média dos últimos meses completos. */
  const media = c => { const a = mesHoje(), ms = [1, 2, 3].map(n => somaMes(a, -n)).filter(m => D.gastos.some(g => g.data.startsWith(m))), usa = ms.length ? ms : [a]; return total(D.gastos.filter(g => (!c || g.cat === c) && usa.includes(g.data.slice(0, 7)))) / usa.length; };
  casca.v_graficos = () => {
    if (!G.per) G.per = mesHoje();
    const ok = dentro(G.per), l = D.gastos.filter(g => ok(g.data) && passa(g)), t = total(l), nd = new Set(l.map(g => g.data)).size, onde = { 3: "nos últimos 3 meses", 12: "nos últimos 12 meses", tudo: "ao todo" }[G.per] || "em " + nomeMes(G.per);
    return { v: t, rotulo: `${G.cat || "Gastos"} ${onde}`, resumo: l.length ? `${plural(l.length, "gasto", "gastos")} em ${plural(nd, "dia", "dias")}, média de ${R(cent(t / l.length))} cada` : "Nada com esse filtro", ...(G.per.length === 7 ? { mesCurto: mesAno(G.per), mesAntes: () => { G.per = somaMes(G.per, -1); desenha(); }, mesDepois: () => { G.per = somaMes(G.per, 1); desenha(); } } : {}), temCorpo: true, corpo: telaG() };
  };
  const vira = (k, v) => { G[k] = G[k] === v ? (k === "dia" ? null : "") : v; desenha(); };
  Object.assign(A, {
    gPer(p) { G.per = p; desenha(); }, gCat(c) { vira("cat", c); }, gDia(d) { vira("dia", +d); }, gNome(k) { vira("nome", k); }, gTira(k) { G[k] = k === "dia" ? null : ""; desenha(); },
    gTabela() { if (!PC) return A.verGastosMes(G.per); Mesa.abreTabela({ tipo: "gastos", cat: G.cat, per: G.per.length === 7 ? G.per : G.per === "tudo" ? "tudo" : hoje().slice(0, 4), q: G.nome ? (D.gastos.find(g => semacento(g.nome) === G.nome) || { nome: "" }).nome : "" }); }
  });
  const olhaG = e => {
    const g = e.target.closest && e.target.closest(".acG"), some = () => $$(".acG").forEach(x => { $$(".miraG,.dizG", x).forEach(y => { y.hidden = true; }); });
    if (!g) return some();
    const q = g.getBoundingClientRect(), n = +g.dataset.n, i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - q.left) / q.width * (n - 1)))), a = g.dataset.a.split(",").map(Number), b = g.dataset.b.split(",").map(Number), x = i / (n - 1) * 100, mira = $(".miraG", g), diz = $(".dizG", g), [t, na, nb] = g.dataset.d ? [diaMes(C.somaDias(hoje(), i * +g.dataset.p)), "Simulado", "Como hoje"] : [`Dia ${i + 1}`, Maiusc(mesDe(g.dataset.m)), Maiusc(mesDe(somaMes(g.dataset.m, -1)))];
    mira.hidden = diz.hidden = false;
    mira.style.left = x + "%";
    diz.innerHTML = `<b>${t}</b>${i < a.length ? `<span>${na}<em>${R(a[i])}</em></span>` : ""}${i < b.length ? `<span>${nb}<em>${R(b[i])}</em></span>` : ""}`;
    diz.style.left = x + "%";
    diz.style.transform = `translateX(${x > 50 ? "calc(-100% - 12px)" : "12px"})`;
  };
  document.addEventListener("pointermove", olhaG);
  document.addEventListener("pointerdown", olhaG);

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
      corpo: `<div class="topoG"><h2>Arraste para mudar o limite</h2><p class="legenda"><span><i class="q1"></i>Já foi</span><span><i class="riscoL"></i>Sua média</span></p></div>${["*", ...CATEGORIAS].map(linhaL).join("")}<div class="peL"><p>${st ? `As categorias somam <b>${R(st)}</b>${D.limite ? `, e o mês todo, <b>${R(D.limite)}</b>` : ""}.` : "O app avisa quando você chega perto e quando passa."}</p><button type="button" class="bot leve peq" data-a="limMedia">Usar a minha média, com 10% a menos</button>${st ? '<button type="button" class="link" data-a="limTira">Tirar das categorias</button>' : ""}</div><section class="blocoG suasC"><div class="topoG"><h2>Suas categorias</h2><p class="nota">Além das que já vêm no app</p></div><div class="fichas">${D.cats.map(c => `<button type="button" class="ficha" data-a="editCat" data-id="${esc(c.id)}">${icCat(c.nome)}${c.nome}</button>`).join("")}${D.cats.length < C.MAXCATS ? `<button type="button" class="ficha" data-a="novaCat">${ico("mais")}Nova categoria</button>` : ""}</div></section>` };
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

  /* ---------- desejos ---------- */
  const julga = x => casca.mem("des" + x.id + x.valor, () => C.posso(D, x.valor, 1, hoje()));
  const dizD = r => (r.cabe ? ["sim", "Cabe hoje", ""] : r.aperta ? ["quase", "Aperta hoje", r.quando ? `Sem apertar, em ${quandoFica(r.quando)}` : "Usa o que está reservado para o mês"] : ["nao", r.quando ? `Cabe em ${quandoFica(r.quando)}` : "Ainda sem data", r.quando ? "Pelo que está previsto" : "Não cabe nos próximos 12 meses"]);
  casca.v_desejos = () => {
    const l = D.desejos.map(x => ({ x, r: julga(x) })).sort((a, b) => (a.r.cabe !== b.r.cabe ? (a.r.cabe ? -1 : 1) : a.x.valor - b.x.valor)), n = l.filter(y => y.r.cabe).length;
    return { v: soma(D.desejos, x => x.valor), rotulo: "Tudo que está na lista", resumo: !l.length ? "Nada por enquanto" : `${plural(l.length, "coisa", "coisas")}. ${n ? `${plural(n, "cabe", "cabem")} no que está livre hoje` : "Nenhuma cabe hoje"}`, temCorpo: true,
      corpo: `${l.length ? `<div class="gradD">${l.map(({ x, r }) => {
        const [c, t, s1] = dizD(r), dias = diasEntre(x.data, hoje());
        return `<article class="desejo"><button type="button" class="desN" data-a="editDesejo" data-id="${esc(x.id)}" aria-label="Mudar ${esc(x.nome)}"><span><b>${esc(x.nome)}</b><small>${x.fipe ? (x.fipe.antes ? `${x.fipe.antes === x.valor ? "Mesmo preço" : `${x.fipe.antes > x.valor ? "Caiu" : "Subiu"} ${R(Math.abs(cent(x.valor - x.fipe.antes)))}`} desde ${esc(x.fipe.refAntes.replace(/ de \d{4}$/, "") || "antes")}` : `Tabela FIPE de ${esc(x.fipe.ref)}`) : dias ? `na lista há ${plural(dias, "dia", "dias")}` : "entrou hoje"}</small></span><b>${R(x.valor)}</b></button>
          <p class="desV ${c}">${ico(c === "sim" ? "check" : c === "quase" ? "info" : "contagem")}<span><b>${t}</b>${r.cabe ? `Sobram ${R(cent(r.folga - x.valor))} livres depois` : s1}${r.metas.length ? `. ${r.metas.length > 1 ? `${r.metas.length} metas atrasam` : `${esc(nomeMeta(acha(D.metas, r.metas[0].id)))} atrasa`}` : ""}</span></p>
          <div><button type="button" class="bot leve peq" data-a="verDesejo" data-id="${esc(x.id)}">Ver melhor</button><button type="button" class="bot peq" data-a="compreiDesejo" data-id="${esc(x.id)}">Comprei</button></div></article>`; }).join("")}</div>` : `<div class="vazio"><b>O que você quer comprar?</b><p>Anote o preço. O app diz em que dia cabe no seu dinheiro, e você decide com calma.</p></div>`}
        <button type="button" class="bot ${l.length ? "leve" : ""} larg novoD" data-a="novoDesejo">${ico("mais")}Pôr um desejo</button>${window.Android && window.Android.lerFipe ? `<button type="button" class="bot leve larg novoD" data-a="fipe">${ico("carro")}Preço de carro ou moto</button>` : ""}${l.length ? '<p class="nota">Cada um é visto sozinho, com o que está anotado hoje. Nada é descontado.</p>' : ""}` };
  };

  /* ---------- preços e juros ---------- */
  const PRECOS = [["comida", "Comida", "Mercado e comer fora"], ["casa", "Casa", "Aluguel, luz, gás e água"], ["transporte", "Transporte", "Gasolina, passagem e conserto"], ["saude", "Saúde", "Farmácia, plano e higiene"], ["roupa", "Compras", "Roupa e calçado"], ["pessoal", "Lazer", "Lazer e serviços"]];
  let pMeses = "12", pTempo = 6, pAum = null;
  const quantoP = k => { const s = C.precosDe(D)[k], u = s.length ? s[s.length - 1][0] : ""; return pMeses === "ano" ? C.subiu(s, +u.slice(5), u) : C.subiu(s, +pMeses); };
  const sinalP = v => (v > 0 ? "+" : v < 0 ? "−" : "") + pc(Math.abs(v * 100), 1);
  /** Mil reais devendo por n meses. No cartão, o rotativo vale só no primeiro mês, e a lei não deixa os juros passarem do valor da dívida. */
  const DIVIDAS = [["Cartão, sem pagar a fatura", n => Math.min(2000, 1000 * (1 + ultimoDe("rotativo") / 100) * Math.pow(1 + ultimoDe("parcelado") / 100, n - 1)), () => `${pc(ultimoDe("rotativo"), 1)} no 1º mês`], ["Cheque especial", n => 1000 * Math.pow(1 + ultimoDe("cheque") / 100, n), () => `${pc(ultimoDe("cheque"), 1)} ao mês`], ["Empréstimo pessoal", n => 1000 * Math.pow(1 + ultimoDe("credito") / 100, n), () => `${pc(ultimoDe("credito"), 1)} ao mês`]];
  function saidaAum() {
    const b = D.sal.bruto, i = C.subiu(C.precosDe(D).inpc, 12), novo = cent(b * (1 + pAum / 100)), m = somaMes(mesHoje(), 1), liq = v => C.salario({ ...D.sal, bruto: v }, m, C.mesNovo(), C.tabelaDe(D, +m.slice(0, 4))).liquido, mais = cent(liq(novo) - liq(b)), real = (1 + pAum / 100) / (1 + i.v) - 1, dia = C.horaEm({ ...D.sal, bruto: novo }, m + "-01");
    return `<div class="pesoC"><p><span>Salário bruto</span><b>${R(novo)}</b></p><p><span>Limpo a mais</span><b>${R(mais)}</b></p><p><span>Hora a 100%</span><b>${R(cent(dia * 2))}</b></p></div><p class="fraseG">${Math.abs(real) < 0.001 ? "Empata com a inflação: compra o mesmo que há um ano." : real < 0 ? `<b class="menos-v">Perde da inflação.</b> Para comprar o mesmo que há um ano, faltam ${R(cent(b * (1 + i.v) - novo))} por mês.` : `<b class="mais-v">Ganha da inflação.</b> São ${R(cent(novo - b * (1 + i.v)))} por mês a mais do que só empatar.`}</p>`;
  }
  casca.v_precos = () => {
    const P = C.precosDe(D), tudo = C.subiu(P.ipca, 12), ate = P.ipca[P.ipca.length - 1][0], l = PRECOS.map(([k, cat, sub]) => ({ k, cat, sub, x: quantoP(k), md: media(cat) })).filter(y => y.x).sort((a, b) => b.x.v - a.x.v), g = quantoP("ipca"), max = Math.max(0.001, Math.abs(g ? g.v : 0), ...l.map(y => Math.abs(y.x.v))), i = C.subiu(P.inpc, 12);
    if (pAum == null) pAum = i ? Math.round(i.v * 200) / 2 : 5;
    const pesa = l.filter(y => y.md >= 20).map(y => ({ ...y, r: cent(y.md - y.md / (1 + y.x.v)) })), total1 = soma(pesa, y => y.r), T = [["12", "12 meses"], ["ano", "Este ano"], ["1", "Último mês"]], dv = DIVIDAS.map(([n, f, t]) => ({ n, v: cent(f(pTempo)), t: t() })), cdb = C.rende(1000, pTempo, taxasHoje()).cdi, md = Math.max(...dv.map(x => x.v));
    const barra = (ic, nome, sub, v) => `<div class="barraG precoG ${v < 0 ? "cai" : ""}">${ic}<span><span>${nome}<b>${sinalP(v)}</b></span><small>${sub}</small><i style="width:${Math.max(1, Math.abs(v) / max * 100)}%"></i></span></div>`;
    return { v: tudo ? cent(100 * (1 + tudo.v)) : 100, rotulo: "O que custava R$\u00a0100 há um ano", resumo: tudo ? `Os preços subiram ${pc(tudo.v * 100, 1)} em 12 meses` : "Sem os dados do ano", temCorpo: true,
      corpo: `<div class="barG"><div class="segG trilho" role="group" aria-label="Período">${T.map(([v, t]) => `<button type="button" data-a="pPer" data-id="${v}" aria-pressed="${v === pMeses}">${t}</button>`).join("")}</div></div>
      <div class="gradG"><section class="blocoG"><div class="topoG"><h2>Quanto cada coisa subiu</h2><p class="nota">Média do Brasil, até ${nomeMes(ate)}</p></div>${g ? barra(`<span class="ic">${ico("resumo")}</span>`, "Todos os preços", "A inflação oficial (IPCA)", g.v) : ""}${l.map(y => barra(icCat(y.cat), y.cat, y.sub, y.x.v)).join("")}</section>
      ${pesa.length ? `<section class="blocoG"><div class="topoG"><h2>Nos seus gastos</h2><p class="nota">Pela sua média do mês</p></div>${pesa.map(y => `<div class="linA"><span><b>${y.cat}</b><small>${R(cent(y.md))} por mês</small></span><b class="${y.r > 0 ? "menos-v" : "mais-v"}">${Math.abs(y.r) < 0.01 ? "igual" : `${y.r > 0 ? "+" : "−"} ${R(Math.abs(y.r))}`}</b></div>`).join("")}<p class="fraseG">${total1 > 0 ? `Dos seus gastos de hoje, perto de <b>${R(total1)} por mês</b> são só aumento de preço.` : "No período, os preços quase não pesaram nos seus gastos."}</p></section>` : ""}
      ${D.sal.bruto && i ? `<section class="blocoG"><div class="topoG"><h2>E se o salário subir?</h2><p class="nota">Inflação do reajuste (INPC): ${pc(i.v * 100, 1)}</p></div><label class="desl"><span class="rotA">Aumento de <b data-av>${pc(pAum, 1)}</b></span><input type="range" min="0" max="20" step="0.5" value="${pAum}" data-aum style="--p:${pAum * 5}%" aria-label="Aumento do salário"></label><div id="saiA">${saidaAum()}</div></section>` : ""}
      <section class="blocoG"><div class="topoG"><h2>Quanto cresce uma dívida</h2><p class="nota">Para cada R$\u00a01.000</p></div><div class="segG trilho" role="group" aria-label="Por quanto tempo">${[1, 3, 6, 12].map(n => `<button type="button" data-a="pTempo" data-id="${n}" aria-pressed="${n === pTempo}">${n === 12 ? "1 ano" : plural(n, "mês", "meses")}</button>`).join("")}</div><div class="divG">${dv.map(x => `<div class="barraG cresce"><span><span>${x.n}<b>${R(x.v)}</b></span><small>${x.t}</small><i style="width:${x.v / md * 100}%"></i></span></div>`).join("")}<div class="barraG guarda"><span><span>Guardado no CDB<b>${R(cent(1000 + cdb))}</b></span><small>Já sem o imposto</small><i style="width:${(1000 + cdb) / md * 100}%"></i></span></div></div><p class="nota">Juros médios do Brasil. No cartão, a lei não deixa os juros passarem do valor da dívida. O seu banco pode cobrar mais ou menos.</p></section></div>
      <p class="nota fonteP">IBGE e Banco Central. O app lê sozinho quando sai um número novo.</p>` };
  };
  document.addEventListener("input", e => {
    if (e.target.dataset.aum === undefined) return;
    pAum = +e.target.value; e.target.style.setProperty("--p", pAum * 5 + "%"); $("[data-av]").textContent = pc(pAum, 1); $("#saiA").innerHTML = saidaAum();
  });
  Object.assign(A, { pPer(v) { pMeses = v; toque(); desenha(); }, pTempo(n) { pTempo = +n; toque(); desenha(); } });

  /* ---------- simular o futuro ---------- */
  const ANO = 365, PASSO = 5; // um ponto a cada cinco dias
  let X = null;
  /** Quanto sai por mês no dia a dia, sem as contas fixas, pela média dos últimos meses completos. */
  const diaADiaM = () => { const l = [1, 2, 3].map(n => C.gastosDia(D, somaMes(mesHoje(), -n))).filter(v => v > 0); return l.length ? soma(l, v => v) / l.length : 0; };
  const hojeX = () => { const g = redondo(D.limite || diaADiaM() || C.gastosDia(D, mesHoje()) || 600); return { gasto: g, dom: 0, mais: 0, preco: 0, vezes: 1 }; };
  const maisPorDia = k => guardaDia(k), guardaDia = guarda1(f => (D.sal.bruto ? C.simulaExtras(D, f, D.sal.jornada[0] || 8, 0).mais : 0));
  function guarda1(f) { let de = "", m = {}; return k => { const t = JSON.stringify(D.sal); if (t !== de) { de = t; m = {}; } return k in m ? m[k] : (m[k] = f(k)); }; }
  /** Os dados com as mudanças da simulação. Nada disto é salvo. */
  function comX(x) {
    const h = hoje(), a = mesHoje(), d = { ...D, limite: x.gasto, receb: [...D.receb], contas: [...D.contas] };
    for (let i = 0; i <= 13; i++) {
      const f = somaMes(a, i), c = C.folha(D, f), dia = C.noMes(f, 28);
      if (x.dom && D.sal.bruto && i && c.dataR > h) d.receb.push({ id: "x" + i, nome: "Domingos", data: c.dataR, prev: cent(maisPorDia(f) * x.dom), real: null });
      if (x.mais && dia > h) d.receb.push({ id: "y" + i, nome: "Renda a mais", data: dia, prev: x.mais, real: null });
    }
    if (x.preco && x.vezes > 1) d.contas.push({ id: "xc", nome: "Compra", valor: cent(x.preco / x.vezes), dia: +h.slice(8), cat: "Compras", desde: somaMes(a, 1), vezes: x.vezes });
    return d;
  }
  function contaX(x) {
    const h = hoje(), d = comX(x), tira = x.preco && x.vezes === 1 ? x.preco : 0, tem = cent(C.totais(D).livre + soma(D.metas.filter(m => !m.feita), m => C.resta(m)));
    return { l: C.previsao(d, h, ANO, cent(tem - tira)).filter((_, i) => i % PASSO === 0).map(p => p.v), fim: C.plano(d, h, tira).fim };
  }
  let base = null, baseK = "";
  const contaBase = () => { const k = JSON.stringify([D.limite, D.sal, D.receb, D.gastos.length, D.contas, D.metas, D.datas, hoje()]); if (k !== baseK) { baseK = k; base = contaX(hojeX()); } return base; };
  const mudouX = () => { const z = hojeX(); return Object.keys(z).some(k => k !== "vezes" && z[k] !== X[k]); };
  function graficoX(a, b) {
    const W = 640, H = 200, n = a.length, top = Math.max(1, ...a, ...b) * 1.06, low = Math.min(0, ...a, ...b), xx = i => i / (n - 1) * W, Y = v => H - (v - low) / (top - low) * H, cam = l => l.map((v, i) => `${i ? "L" : "M"}${xx(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(""), meses = [0, 3, 6, 9, 12].map(i => mesDe(somaMes(mesHoje(), i)).slice(0, 3));
    return `<div class="acG" data-d="1" data-p="${PASSO}" data-n="${n}" data-a="${a.join()}" data-b="${b.join()}"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Em um ano, ${R(a[n - 1])}, contra ${R(b[n - 1])} do jeito de hoje"><path d="M0 ${Y(0)}H${W}M0 ${H / 2}H${W}" class="gradeG"/><path d="${cam(b)}" class="lb"/><path d="${cam(a)}L${W} ${Y(low)}L0 ${Y(low)}Z" class="aa"/><path d="${cam(a)}" class="la"/></svg><i class="miraG" hidden></i><div class="dizG" hidden></div></div><div class="eixoG" aria-hidden="true">${meses.map(m => `<span>${m}</span>`).join("")}</div>`;
  }
  const quantoAntes = (de, para) => { const n = diasEntre(para, de); return Math.abs(n) < 3 ? "" : `${Math.abs(n) >= 45 ? plural(Math.round(Math.abs(n) / 30), "mês", "meses") : plural(Math.abs(n), "dia", "dias")} ${n > 0 ? "antes" : "depois"}`; };
  /** O gráfico com a frase, e as metas: os dois pedaços que mudam enquanto a pessoa arrasta. */
  function saidaX() {
    const a = contaX(X), b = contaBase(), vivas = metasVivas().filter(m => m.alvo), ult = l => l[l.length - 1], dif = cent(ult(a.l) - ult(b.l));
    return [`<p class="fraseG">${!mudouX() ? `<b>${R(ult(a.l))}</b> em um ano, do jeito de hoje. Mexa nos controles.` : `<b>${R(ult(a.l))}</b> em um ano. ${dif >= 1 ? `<b class="mais-v">${R(dif)} a mais</b> que do jeito de hoje.` : dif <= -1 ? `<b class="menos-v">${R(-dif)} a menos</b> que do jeito de hoje.` : "Quase o mesmo de hoje."}`}</p>${graficoX(a.l, b.l)}`,
      vivas.map(m => { const x = a.fim[m.id], y = b.fim[m.id], q = x && y ? quantoAntes(y, x) : x && !y ? "agora dá" : !x && y ? "não dá" : ""; return `<p><span>${esc(nomeMeta(m))}</span><b>${x ? (x <= hoje() ? "já dá" : quandoFica(x)) : "sem data"}</b><em class="${/antes|agora/.test(q) ? "mais-v" : q ? "menos-v" : ""}">${q}</em></p>`; }).join("")];
  }
  const desl = (k, t, v, max, step, diz) => `<label class="desl"><span>${t}<b data-xv="${k}">${diz}</b></span><input type="range" min="0" max="${max}" step="${step}" value="${v}" data-x="${k}" style="--p:${v / max * 100}%" aria-label="${t}"></label>`;
  const DIZX = { gasto: v => R(v), dom: v => (v ? plural(+v, "domingo", "domingos") : "nenhum"), mais: v => (+v ? R(+v) : "nada"), preco: v => (+v ? R(+v) : "nada") };
  casca.v_futuro = () => {
    if (!X) X = hojeX();
    const a = contaX(X), z = hojeX(), maxG = redondo(Math.max(2000, z.gasto * 2)), v = a.l[a.l.length - 1], ligado = mudouX(), sai = saidaX();
    return { v, rotulo: `Em um ano, em ${nomeMes(somaMes(mesHoje(), 12))}`, resumo: "Tudo que você teria, livre e guardado", temCorpo: true,
      corpo: `<div class="futX"><section class="blocoG fA"><div class="topoG"><h2>Daqui a um ano</h2><p class="legenda"><span><i class="q1"></i>Simulado</span><span><i class="traco"></i>Como hoje</span></p></div><div id="saiX">${sai[0]}</div></section>
        <section class="blocoG fB"><div class="topoG"><h2>O que muda</h2>${ligado ? '<button type="button" class="link" data-a="xZera">Voltar ao começo</button>' : ""}</div>
        <div class="prontX trilho"><button type="button" class="ficha" data-a="xPronto" data-id="corta">Gastar 20% a menos</button>${D.sal.bruto ? '<button type="button" class="ficha" data-a="xPronto" data-id="dom">2 domingos por mês</button>' : ""}<button type="button" class="ficha" data-a="xPronto" data-id="compra">Comprar um celular</button></div>
        ${desl("gasto", "Gastos do dia a dia, por mês", X.gasto, maxG, 10, DIZX.gasto(X.gasto))}${D.sal.bruto ? desl("dom", "Domingos trabalhados por mês", X.dom, 4, 1, DIZX.dom(X.dom)) : ""}${desl("mais", "Renda a mais, por mês", X.mais, 3000, 50, DIZX.mais(X.mais))}${desl("preco", "Comprar alguma coisa", X.preco, 10000, 100, DIZX.preco(X.preco))}
        ${X.preco ? `<div class="segG vezX" role="group" aria-label="Em quantas vezes">${[1, 3, 6, 10, 12].map(n => `<button type="button" data-a="xVezes" data-id="${n}" aria-pressed="${n === X.vezes}">${n === 1 ? "À vista" : n + "x"}</button>`).join("")}</div>` : ""}</section>
        <section class="blocoG fC">${sai[1] ? `<div class="topoG"><h2>As suas metas</h2><p class="nota">Quando cada uma fica pronta</p></div><div class="metX" id="metX">${sai[1]}</div>` : ""}${X.gasto !== D.limite ? `<button type="button" class="bot leve larg" data-a="xLimite">Usar ${R(X.gasto)} como limite do mês</button>` : ""}
        <p class="nota">É uma conta com o que está anotado, e não uma promessa. Não conta aumento de preço nem rendimento.</p></section></div>` };
  };
  let marcaX = 0;
  document.addEventListener("input", e => {
    const k = e.target.dataset.x;
    if (k === undefined) return;
    X[k] = +e.target.value;
    e.target.style.setProperty("--p", X[k] / +e.target.max * 100 + "%");
    $(`[data-xv="${k}"]`).textContent = DIZX[k](X[k]);
    cancelAnimationFrame(marcaX);
    marcaX = requestAnimationFrame(() => { const s = $("#saiX"), m = $("#metX"), y = s && saidaX(); if (s) s.innerHTML = y[0]; if (m) m.innerHTML = y[1]; });
  });
  document.addEventListener("change", e => { const k = e.target.dataset.x; if (k === undefined) return; desenha(); const i = $(`[data-x="${k}"]`); if (i) i.focus({ preventScroll: true }); });
  Object.assign(A, {
    futuro() { A.ir("futuro"); }, xZera() { X = hojeX(); desenha(); }, xVezes(n) { X.vezes = +n; desenha(); },
    xPronto(q) { const z = hojeX(); if (q === "corta") X.gasto = redondo(z.gasto * 0.8); else if (q === "dom") X.dom = 2; else Object.assign(X, { preco: 2000, vezes: 10 }); toque(); desenha(); },
    xLimite() { const v = X.gasto; muda(() => { D.limite = v; }, `Limite do mês em ${R(v)}`); }
  });
})();
