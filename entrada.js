"use strict";
/* Só do PC: a tela de entrar na conta, a senha do Windows (ou de 4 números) e uma aba por vez.
   A senha do Windows é o Windows Hello: PIN, digital ou rosto. Quem confere é o Windows; a página só recebe o sim. */
const Entrada = (() => {
  const el = (s, r = document) => r.querySelector(s), esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, noCelular = matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600;
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  let ap = null;

  /* ---------- a tela ---------- */
  /** Mostra a tela de entrada. "faz" recebe os campos e devolve o texto do erro, ou nada se deu certo. */
  function tela({ titulo, texto = "", corpo = "", ok = "", ocupado = "Entrando…", links = {}, faz }) {
    fechaTela();
    const t = document.createElement("section");
    t.id = "entrada";
    t.innerHTML = `<div class="arte"><img src="gravura.svg" alt=""><b>Meu Dinheiro</b><p>Os mesmos dados no celular e no computador.</p></div>
      <div class="form"><form novalidate><h1>${titulo}</h1>${texto ? `<p>${texto}</p>` : ""}${corpo}<p class="erro" role="alert"></p>${ok ? `<button class="bot">${ok}</button>` : ""}${Object.entries(links).map(([k, [nome]]) => `<button type="button" class="link" data-l="${k}">${nome}</button>`).join("")}</form></div>`;
    document.body.append(t);
    document.body.classList.add("trancado");
    const f = el("form", t), b = el(".bot", f), erro = el(".erro", f), ver = el('[name="ver"]', f);
    if (ver) ver.onchange = () => t.querySelectorAll('[data-senha]').forEach(i => { i.type = ver.checked ? "text" : "password"; });
    f.oninput = () => { erro.textContent = ""; };
    f.onclick = e => { const l = e.target.closest("[data-l]"); if (l) links[l.dataset.l][1](Object.fromEntries(new FormData(f)), x => { erro.textContent = x; }); };
    f.onsubmit = async e => {
      e.preventDefault();
      if (!faz || (b && b.disabled)) return;
      erro.textContent = "";
      const p = faz(Object.fromEntries(new FormData(f)));
      if (b && p instanceof Promise) { b.disabled = true; b.textContent = ocupado; }
      const x = await p;
      if (!t.isConnected) return;
      if (b) { b.disabled = false; b.textContent = ok; }
      if (x) erro.textContent = x;
    };
    // o Chrome põe sozinho a senha de outra página deste endereço. Campo travado ele não preenche: destrava no primeiro toque ou tecla
    const campos = f.querySelectorAll("input:not([type=checkbox])");
    campos.forEach(i => { i.readOnly = true; });
    f.onpointerdown = f.onkeydown = () => campos.forEach(i => { i.readOnly = false; });
    const c = f.querySelector("input:not([type=checkbox])");
    if (c) (c.value && f.querySelector("[data-senha]") || c).focus();
    return t;
  }
  function fechaTela() { const t = el("#entrada"); if (t) t.remove(); if (!el("#tranca")) document.body.classList.remove("trancado"); }
  const campoEmail = v => `<label><span>E-mail</span><input name="email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="120" value="${esc(v || "")}"></label>`;
  const campoSenha = (nome, nova) => `<label><span>${nome}</span><input name="senha" type="password" data-senha autocomplete="${nova ? "new" : "current"}-password" maxlength="72"></label><label class="ver"><input type="checkbox" name="ver">Mostrar a senha</label>`;
  function erroDe(s, m) {
    if (s === "rede") return "Sem internet agora. Tente de novo daqui a pouco.";
    if (m === "invalid_credentials") return "O e-mail ou a senha não bate. Confira os dois.";
    if (m === "email_not_confirmed") return "Falta clicar no link que foi para o seu e-mail.";
    if (m === "user_already_exists" || m === "email_exists") return "Esse e-mail já tem conta. Clique em Já tenho conta.";
    if (m === "weak_password") return "Essa senha é fácil de adivinhar. Use 8 letras ou números, ou mais.";
    if (m === "same_password") return "Essa já é a sua senha. Escolha outra.";
    if (m === "over_email_send_rate_limit") return "O servidor só manda 2 e-mails por hora. Espere um pouco e tente de novo.";
    if (/over_.*rate_limit/.test(m) || s === "429") return "Foram muitas tentativas. Espere uns minutos e tente de novo.";
    if (m === "email_address_invalid" || m === "validation_failed") return "Confira o e-mail.";
    if (m === "signup_disabled") return "Esta conta é só do dono do app.";
    return "O servidor não respondeu direito. Tente de novo daqui a pouco.";
  }

  /* ---------- entrar na conta ---------- */
  /** Espera a pessoa entrar. Com "volta", dá para desistir. Devolve true ou false. */
  function entrar(volta, aviso) {
    return new Promise(fim => {
      const pronto = async () => { fechaTela(); await limpaDeOutro(); fim(true); };
      const mostra = (mail = ContaWeb.situacao().email, texto = aviso) => tela({
        titulo: "Entre na sua conta", texto: texto || "Use o mesmo e-mail e a mesma senha do celular.", ok: "Entrar",
        corpo: campoEmail(mail) + campoSenha("Senha"),
        links: { esqueci: ["Esqueci a senha", f => esqueci(f.email)], ...(volta ? { volta: ["Voltar", () => { fechaTela(); fim(false); }] } : { criar: ["Ainda não tenho conta", f => criar(f.email)] }) },
        faz: f => {
          const m = f.email.trim().toLowerCase();
          if (!EMAIL.test(m)) return "Confira o e-mail.";
          if (!f.senha) return "Digite a senha.";
          return ContaWeb.entrar(m, f.senha).then(([s, x]) => (s === "200" ? void pronto() : erroDe(s, x)));
        }
      });
      const criar = mail => tela({
        titulo: "Criar a sua conta", texto: "Se você já criou no celular, clique em Já tenho conta.", ok: "Criar conta", ocupado: "Criando…",
        corpo: campoEmail(mail) + campoSenha("Crie uma senha, com 8 letras ou números", true), links: { tem: ["Já tenho conta", f => mostra(f.email)] },
        faz: f => {
          const m = f.email.trim().toLowerCase();
          if (!EMAIL.test(m)) return "Confira o e-mail.";
          if (f.senha.length < 8) return "A senha precisa de 8 letras ou números, ou mais.";
          return ContaWeb.criar(m, f.senha).then(([s, x]) => (s === "200" ? void pronto() : s === "confirmar" ? void mostra(m, `Mandamos um e-mail para ${esc(m)}. Ele vem em inglês, da Supabase. Clique em <b>Confirm email address</b> e depois entre aqui.`) : erroDe(s, x)));
        }
      });
      const esqueci = mail => tela({
        titulo: "Criar outra senha", texto: "Mandamos um link para o seu e-mail. Nele, você escolhe a senha nova.", ok: "Mandar o e-mail", ocupado: "Mandando…",
        corpo: campoEmail(mail), links: { volta: ["Voltar", () => mostra(mail)] },
        faz: f => { const m = f.email.trim().toLowerCase(); return !EMAIL.test(m) ? "Confira o e-mail." : ContaWeb.esqueci(m).then(([s, x]) => (s === "200" ? void mostra(m, "E-mail mandado. Abra o link dele para escolher a senha nova.") : erroDe(s, x))); }
      });
      mostra();
    });
  }
  /** Entrou outra pessoa: o que era da conta de antes sai deste computador. */
  async function limpaDeOutro() {
    let de = "";
    try { de = JSON.parse(ContaWeb.base()).dono; } catch (e) { /* ainda não trocou dados */ }
    if (de && de !== ContaWeb.situacao().dono) await ap.zeraDados();
  }
  /** O link do e-mail volta para cá, com a sessão no endereço. Devolve true se é para parar por aqui (no celular). */
  async function peloLink() {
    const h = new URLSearchParams(location.hash.slice(1)), tipo = h.get("type");
    if (!h.get("access_token") && !h.get("error")) return false;
    history.replaceState(null, "", location.pathname);
    if (h.get("error")) { await new Promise(ok => tela({ titulo: "Esse link não vale mais", texto: "Cada link serve uma vez só e vence depois de um tempo. Se você já confirmou o e-mail, é só entrar.", ok: "Continuar", faz: () => { ok(); } })); return false; }
    const deu = await ContaWeb.peloLink(h);
    if (deu && tipo === "recovery") await new Promise(ok => tela({
      titulo: "Escolha a senha nova", ok: "Trocar a senha", ocupado: "Trocando…", corpo: `<input name="email" type="email" autocomplete="username" value="${esc(ContaWeb.situacao().email)}" hidden>` + campoSenha("Senha nova, com 8 letras ou números", true),
      faz: f => (f.senha.length < 8 ? "A senha precisa de 8 letras ou números, ou mais." : ContaWeb.trocarSenha(f.senha).then(([s, x]) => (s === "200" ? void ok() : erroDe(s, x))))
    }));
    if (noCelular) { await ContaWeb.sair(); tela(deu ? { titulo: tipo === "recovery" ? "Senha trocada" : "E-mail confirmado", texto: "Agora volte para o app Meu Dinheiro." + (tipo === "recovery" ? " Entre com a senha nova." : " Ele entra sozinho.") } : { titulo: "Não deu para abrir o link", texto: "Volte para o app e tente entrar. Se não der, peça outro e-mail." }); return true; }
    if (deu) await limpaDeOutro();
    return false;
  }

  /* ---------- a senha do Windows ---------- */
  const trava = () => { try { return JSON.parse(ap.local.ler("trava")) || {}; } catch (e) { return {}; } }, comWindows = () => !!trava().win;
  const temWindows = async () => { try { return !!window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; } };
  const sorte = n => crypto.getRandomValues(new Uint8Array(n));
  async function criaWindows() {
    const c = await navigator.credentials.create({ publicKey: {
      challenge: sorte(32), rp: { name: "Meu Dinheiro" }, user: { id: sorte(16), name: ContaWeb.situacao().email || "Meu Dinheiro", displayName: "Meu Dinheiro" }, pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "discouraged" }, hints: ["client-device"], timeout: 120000 } });
    ap.local.por("trava", JSON.stringify({ win: b64(c.rawId) }));
  }
  /** O Windows conferiu mesmo quem é? O sinal vem junto na resposta. */
  async function pedeWindows() {
    const r = await navigator.credentials.get({ publicKey: { challenge: sorte(32), allowCredentials: [{ type: "public-key", id: deB64(trava().win), transports: ["internal"] }], userVerification: "required", hints: ["client-device"], timeout: 120000 } });
    return !!(new Uint8Array(r.response.authenticatorData)[32] & 4);
  }
  function destranca() {
    return new Promise(fim => {
      let pedindo = false;
      const tenta = async () => {
        if (pedindo) return;
        pedindo = true;
        try { if (await pedeWindows()) { fechaTela(); return fim(true); } } catch (e) { /* cancelou, ou o Windows não respondeu */ }
        pedindo = false;
        const x = el("#entrada .erro");
        if (x) x.textContent = "O Windows não confirmou. Tente de novo.";
      };
      tela({ titulo: "É você?", texto: esc(ContaWeb.situacao().email), ok: "Entrar com a senha do Windows", faz: () => { tenta(); }, links: { conta: ["Entrar com o e-mail e a senha", () => esqueceu().then(sim => (sim ? fim(true) : destranca().then(fim)))] } });
      tenta();
    });
  }
  /** Não consegue abrir pela senha daqui: entra pela conta e escolhe outra. */
  async function esqueceu() {
    if (!(await entrar(true, "Entre com a senha da sua conta. Depois, você escolhe de novo como abrir aqui."))) return false;
    ap.semTrava();
    await escolheTrava();
    return true;
  }
  /** Como abrir daqui em diante: a senha do Windows ou uma de 4 números. */
  async function escolheTrava(sair = "Agora não") {
    const win = await temWindows();
    return new Promise(fim => {
      const mostra = erro => {
        const numeros = async () => { fechaTela(); if (await ap.criaNumeros()) fim(true); else mostra(); }, windows = () => criaWindows().then(() => { fechaTela(); fim(true); }, () => "O Windows não confirmou. Tente de novo, ou crie uma senha de 4 números.");
        const nada = { nada: [sair, () => { fechaTela(); fim(false); }] };
        tela(win ? { titulo: "Abrir com a senha do Windows", texto: "Da próxima vez, é só a senha do computador: PIN, digital ou rosto. Não precisa mais do e-mail.", ok: "Usar a senha do Windows", ocupado: "Confirme no Windows…", faz: windows, links: { numeros: ["Prefiro uma senha de 4 números", numeros], ...nada } }
          : { titulo: "Crie uma senha para abrir aqui", texto: "São 4 números, só deste computador. Para usar a senha do Windows, ligue antes o PIN em Configurações, Contas, Opções de entrada. Depois, troque em Ajustes.", ok: "Criar a senha", faz: () => { numeros(); }, links: nada });
        if (erro) el("#entrada .erro").textContent = erro;
      };
      mostra();
    });
  }
  async function mudaTrava(liga) {
    if (liga) return escolheTrava("Cancelar");
    const sim = comWindows() ? await pedeWindows().catch(() => false) : await ap.comNumeros();
    if (sim) ap.semTrava();
    return sim;
  }

  /* ---------- começo ---------- */
  /** Duas abas abertas brigariam pelos mesmos dados: só uma fica valendo. */
  function umaAba() {
    if (!navigator.locks) return Promise.resolve();
    const outra = () => { tela({ titulo: "Aberto em outra aba", texto: "O Meu Dinheiro já está aberto neste computador.", ok: "Usar aqui", faz: () => { location.reload(); } }); return new Promise(() => {}); };
    let toma = false;
    try { toma = sessionStorage.getItem("mdpc.toma") === "1"; sessionStorage.removeItem("mdpc.toma"); } catch (e) { /* sem isso, só avisa */ }
    return new Promise(ok => {
      navigator.locks.request("mdpc", toma ? { steal: true } : { ifAvailable: true }, l => {
        if (!l) { outra(); el("#entrada form").onsubmit = e => { e.preventDefault(); try { sessionStorage.setItem("mdpc.toma", "1"); } catch (x) { /* só recarrega */ } location.reload(); }; return; }
        ok();
        return new Promise(() => {}); // segura até fechar a aba
      }).catch(() => location.reload()); // outra aba tomou o lugar
    });
  }
  async function comeca(x) {
    ap = x;
    if (noCelular && !/access_token|error/.test(location.hash)) { tela({ titulo: "Esta página é do computador", texto: "No celular, use o app Meu Dinheiro. Os dados são os mesmos." }); await new Promise(() => {}); }
    if (!noCelular) await umaAba();
    await ContaWeb.comeca(ap);
    if (await peloLink()) await new Promise(() => {});
    if (!ContaWeb.situacao().dentro) { await entrar(); await escolheTrava(); } else if (!ap.travado()) { if (!ap.local.ler("nuncaTrava")) { ap.local.por("nuncaTrava", "1"); await escolheTrava(); } } else if (!ap.trocouAgora) await (comWindows() ? destranca() : ap.comNumeros());
  }
  /** Os atalhos da esquerda, para as telas que no celular ficam nos quadradinhos. */
  function atalhos() {
    const l = [["calendario", "Calendário", "agenda", "agenda"], ["resumo", "Relatórios", "ir", "graficos", ["mes", "ano", "precos"]], ["plano", "Planejar", "ir", "limites", ["futuro", "desejos"]], ["tabela", "Tabela", "verTabela", "tabela"], ["recibo", "Contas fixas", "ir", "contas"], ["contagem", "Datas e folga", "ir", "datas"], ["pessoas", "Quem me deve", "ir", "deve"], ["ajustes", "Ajustes", "ir", "ajustes"]];
    const x = document.createElement("div");
    x.id = "atalhos";
    x.innerHTML = l.map(([i, n, a, id, mais = []]) => `<button type="button" data-a="${a}" data-id="${id}" data-junto="${[id, ...mais].join(" ")}" title="${n}">${ico(i)}<span>${n}</span></button>`).join("") + `<div class="peM"><button type="button" class="conta" data-a="conta">${ico("nuvem")}<span></span></button></div>`;
    x.querySelector(".peM").prepend(Mesa.barraT);
    document.body.append(x);
    const olha = () => { x.querySelectorAll('[data-id]').forEach(b => b.classList.toggle("aqui", b.dataset.junto.split(" ").includes(tela1()))); document.body.classList.toggle("no-atalho", !!x.querySelector(".aqui")); const s = x.querySelector(".conta span"), t = S.falhou === "rede" ? "Sem internet" : S.falhou && S.falhou !== "espera" ? "Veja a sua conta" : "Dados em dia"; if (s.textContent !== t) s.textContent = t; if (s.parentNode.title !== contaDiz()) s.parentNode.title = contaDiz(); };
    new MutationObserver(olha).observe(document.getElementById("app"), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["aria-current"] });
    setInterval(olha, 1000);
    // no computador, ninguém toca: clica
    const troca = t => t.replace(/\bToque ou passe o dedo\b/g, "Clique ou arraste").replace(/\bPasse o dedo\b/g, "Passe o mouse").replace(/\bpasse o dedo\b/g, "passe o mouse").replace(/\bToque\b/g, "Clique").replace(/\btoque\b/g, "clique").replace(/\bTocar\b/g, "Clicar").replace(/\btoca\b/g, "clica");
    const palavras = raiz => { const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) { const t = troca(n.data); if (t !== n.data) n.data = t; } };
    ["app", "folha", "aviso"].forEach(id => { const r = document.getElementById(id); palavras(r); new MutationObserver(l => l.forEach(m => palavras(m.target.nodeType === 3 ? m.target.parentNode || r : m.target))).observe(r, { childList: true, subtree: true, characterData: true }); });
    olha();
    // o teclado do computador faz o papel dos números da tela
    document.addEventListener("keydown", e => {
      const f = casca.state.folha;
      if (!f || e.ctrlKey || e.altKey || e.metaKey || e.target.matches("input, textarea, select")) return;
      const l = [...document.querySelectorAll("#app .folha")].filter(y => getComputedStyle(y).visibility === "visible").flatMap(y => [...y.querySelectorAll("button")]), acha = r => l.find(b => r.test(b.textContent.trim()) || r.test(b.getAttribute("aria-label") || ""));
      const b = /^\d$/.test(e.key) ? acha(new RegExp(`^${e.key}$`)) : e.key === "Backspace" ? acha(/^Apagar/) : e.key === "Enter" && e.target.closest(".folha") === null ? acha(/^(Anotar|Guardar) R\$/) : null;
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    });
  }
  const tela1 = () => (typeof window.telaAberta === "function" ? telaAberta() : "");
  /** Fala no microfone do computador. Quem transforma em texto é o Chrome. */
  function ouvir() {
    const v = new webkitSpeechRecognition();
    let ouviuAlgo = false;
    v.lang = "pt-BR";
    v.onstart = () => avisa("Pode falar…");
    v.onresult = e => { ouviuAlgo = true; ouviu(e.results[0][0].transcript); };
    v.onerror = e => { ouviuAlgo = true; avisa(e.error === "not-allowed" ? "O Chrome está sem permissão para usar o microfone" : e.error === "network" ? "Para falar, precisa de internet" : "Não ouvi. Tente de novo."); };
    v.onend = () => { if (!ouviuAlgo) avisa("Não ouvi. Tente de novo."); };
    v.start();
  }
  /** O que o app chama no lugar de MainActivity.java. */
  const ponte = ({ responde, guardaReserva }) => ({
    pc: true, conta: () => JSON.stringify(ContaWeb.situacao()), contaBase: () => ContaWeb.base(),
    guardarContaBase(t) { guardaReserva(); ContaWeb.guardarBase(t); }, // primeiro os dados, depois a base
    contaLer: (n, v) => responde(n, ContaWeb.ler(v)), contaGuardar: (n, v, t) => responde(n, ContaWeb.guardar(v, t)),
    entrarConta: (n, m, s) => responde(n, ContaWeb.entrar(m, s)), criarConta: (n, m, s) => responde(n, ContaWeb.criar(m, s)), esqueciSenha: (n, m) => responde(n, ContaWeb.esqueci(m)),
    async sairConta() { await ContaWeb.sair(); await ap.zera(); location.reload(); },
    ...(window.webkitSpeechRecognition && !window.MeuDinheiroExe ? { ouvir } : {}) // dentro do programa do Windows, o reconhecimento de voz do Chrome não existe
  });
  return { comeca, atalhos, comWindows, destranca, esqueceu, mudaTrava, ponte };
})();
