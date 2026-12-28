"use strict";
/* Os mesmos dados no celular e no PC, com e-mail e senha. O app funciona sem internet: ele guarda aqui, e troca com a conta quando dá.
   Conta.java (no celular) e pc/conta-web.js (no PC) só fazem os pedidos. O que decide o que mudou e junta os dois lados fica aqui e em contas.js. */
let cta = { email: "", dentro: false, dono: "" };
/** v: versão que está na conta; dono: de quem é; base: os dados dessa versão, para saber o que mudou aqui e lá. */
let marcaC = null;
const S = { rodando: false, deNovo: false, falhou: "", em: 0, escolha: null, espera: false, senha: "", tempo: 0, poll: 0 };
const temConta = () => !!(nat && nat.conta), dentroC = () => temConta() && cta.dentro;
function leConta() { try { cta = { ...cta, ...JSON.parse(nat.conta()) }; } catch (e) { /* fica como estava */ } }
const copiaDe = x => JSON.parse(JSON.stringify(x)), soDados = () => copiaDe(C.paraConta(D));
function guardaMarca(v, base) { const t = JSON.stringify({ v, dono: cta.dono, base }); marcaC = JSON.parse(t); nat.guardarContaBase(t); } // uma cópia: a base não pode mudar junto com D

/** Dá para trocar os dados agora? Com uma janela aberta ou com o Desfazer na tela, espera. */
const podeTrocar = () => !F && !casca.state.folha && !($("#aviso").classList.contains("on") && $("#aviso button")) && !document.body.classList.contains("trancado");
function poeDados(x) {
  D = x;
  guardaAqui();
  desenha();
}
/** Chamado a cada mudança nos dados. Junta as seguidas em um envio só. */
function contaDepois(ms = 1500) {
  if (!dentroC()) return;
  clearTimeout(S.tempo);
  S.tempo = setTimeout(contaSincroniza, ms);
}
/** O app foi para trás: manda logo o que falta. */
function saindo() { if (dentroC() && S.tempo) contaSincroniza(); }

async function contaSincroniza() {
  if (!dentroC() || S.escolha) return;
  if (S.rodando) { S.deNovo = true; return; }
  if (S.espera && !podeTrocar()) { S.tempo = setTimeout(contaSincroniza, 1500); return; }
  clearTimeout(S.tempo);
  S.tempo = 0;
  S.rodando = true;
  let erro = "";
  try { erro = await trocaComConta(); } catch (e) { erro = "estranho"; }
  S.rodando = false;
  if (!erro) S.em = Date.now();
  if (erro === "sem" || erro === "saiu") leConta();
  const mudou = S.falhou !== erro;
  S.falhou = erro;
  S.espera = erro === "espera";
  if (S.espera) contaDepois(1500);
  else if (S.deNovo) contaDepois(300);
  S.deNovo = false;
  if (F && F.conta) F.conta(); else if (mudou && podeTrocar()) desenha();
}
/** Leva o que mudou aqui e traz o que mudou lá, até os dois lados ficarem iguais. Devolve "" ou o motivo de não ter dado. */
async function trocaComConta() {
  if (!marcaC || marcaC.dono !== cta.dono) return primeiraTroca();
  for (let i = 0; i < 8; i++) {
    const meu = soDados(), mudou = C.canon(meu) !== C.canon(marcaC.base);
    const [s, t] = await pede(n => (mudou ? nat.contaGuardar(n, marcaC.v, JSON.stringify(meu)) : nat.contaLer(n, marcaC.v)));
    if (s !== "200") return s;
    const r = JSON.parse(t);
    if (mudou && r.ok) { guardaMarca(r.versao, meu); continue; } // confere se mudou mais alguma coisa, aqui ou lá
    const la = mudou ? r : r[0];
    if (!la) return "";
    if (!la.dados) { guardaMarca(0, marcaC.base); if (C.canon(soDados()) === C.canon(marcaC.base)) marcaC.base = null; continue; } // a conta foi esvaziada: manda tudo
    if (la.dados.f > C.FORMATO) return "velho";
    if (!podeTrocar()) return "espera";
    const deles = C.daConta(la.dados, D);
    if (!deles) return "estranho";
    const x = C.paraConta(deles), junto = C.daConta(copiaDe(C.juntarDados(marcaC.base || undefined, soDados(), x)), D);
    poeDados(junto); // primeiro os dados, depois a base: se o app fechar no meio, nada se perde
    guardaMarca(la.versao, x);
  }
  return "";
}
/** A primeira vez deste aparelho na conta: um dos lados costuma estar vazio. Se os dois têm dados, a pessoa escolhe. */
async function primeiraTroca() {
  const [s, t] = await pede(n => nat.contaLer(n, 0));
  if (s !== "200") return s;
  const la = JSON.parse(t)[0], deles = la && C.daConta(la.dados, D);
  if (la && la.dados.f > C.FORMATO) return "velho";
  if (la && !deles) return "estranho";
  if (la && C.temDados(deles) && !podeTrocar() && !(F && F.conta)) return "espera";
  const usa = () => { nat.guardarAntigo(JSON.stringify(D)); poeDados(deles); guardaMarca(la.versao, C.paraConta(deles)); };
  if (!la) { guardaMarca(0, null); return trocaComConta(); }
  if (!C.temDados(D)) { usa(); return ""; }
  if (!C.temDados(deles) || C.canon(C.paraConta(deles)) === C.canon(soDados())) { guardaMarca(la.versao, C.paraConta(deles)); return trocaComConta(); }
  S.escolha = { usa, fica: () => guardaMarca(la.versao, C.paraConta(deles)), deles };
  fQualVale();
  return "escolha";
}
const AQUI = () => (PC ? "deste computador" : IPHONE ? "deste iPhone" : "deste celular");
function fQualVale() {
  const conto = x => `${plural(x.receb.length, "recebimento", "recebimentos")}, ${plural(x.gastos.length, "gasto", "gastos")} e ${plural(x.metas.length, "meta", "metas")}`, { usa, fica, deles } = S.escolha;
  const vai = f => { S.escolha = null; f(); fecha(); contaSincroniza(); avisa("Pronto! Agora os dados são os mesmos nos dois lados"); };
  folha({
    titulo: "Quais dados valem?", corpo: `<p class="nota" style="font-size:15px">A sua conta já tem dados, e este aparelho também. Escolha quais ficam. Os outros saem.</p>
      <button type="button" class="escolha" data-f="usa"><b>Os da conta</b><small>${conto(deles)}</small></button><button type="button" class="escolha" data-f="fica"><b>Os ${AQUI()}</b><small>${conto(D)}</small></button>`,
    cliques: { usa: () => vai(usa), fica: () => vai(fica) }, conta: () => {},
    fechou: () => { if (S.escolha) avisa("Falta escolher quais dados valem", [["Escolher", fQualVale]]); }
  });
}

/* ---------- janelas ---------- */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
function erroConta(s, motivo) {
  if (s === "rede") return "Sem internet agora. Tente de novo daqui a pouco.";
  if (motivo === "invalid_credentials") return "O e-mail ou a senha não bate. Confira os dois.";
  if (motivo === "email_not_confirmed") return "Falta tocar no link que foi para o seu e-mail.";
  if (motivo === "user_already_exists" || motivo === "email_exists") return "Esse e-mail já tem conta. Toque em Entrar.";
  if (motivo === "weak_password") return "Essa senha é fácil de adivinhar. Use 8 letras ou números, ou mais.";
  if (motivo === "email_address_invalid" || motivo === "validation_failed") return "Confira o e-mail.";
  if (motivo === "over_email_send_rate_limit") return "O servidor só manda 2 e-mails por hora. Espere um pouco e tente de novo.";
  if (/over_.*rate_limit/.test(motivo) || s === "429") return "Foram muitas tentativas. Espere uns minutos e tente de novo.";
  if (motivo === "signup_disabled") return "Esta conta é só do dono do app. Toque em Entrar.";
  if (s === "cofre") return "O celular não conseguiu guardar a sua entrada. Reinicie e tente de novo.";
  return "O servidor não respondeu direito. Tente de novo daqui a pouco.";
}
const contaDiz = () => (!cta.dentro ? "Os mesmos dados no celular e no PC" : S.falhou === "rede" ? "Sem internet. Troca os dados quando ela voltar" : S.falhou === "velho" ? "Atualize o app para continuar trocando os dados" : S.escolha ? "Falta escolher quais dados valem" : S.falhou && S.falhou !== "espera" ? "Não deu para trocar agora. O app tenta de novo" : S.em ? `Atualizado ${quandoFoi(S.em).replace(", às", " às")}` : esc(cta.email));
/** Um pedido da janela: o botão espera a resposta, e o erro aparece embaixo. */
async function pedeConta(texto, f, deu) {
  const b = $("#fok"), eu = F, antes = b.textContent;
  b.disabled = true;
  b.textContent = texto;
  const [s, m] = await pede(f);
  if (F !== eu) return;
  if (deu(s, m)) return;
  b.disabled = false;
  b.textContent = antes;
  $("#folha .erro").textContent = erroConta(s, m);
}
function fEntrar(modo, email) {
  if (!temConta()) return avisa("Só funciona no app instalado");
  if (cta.dentro) return fMinhaConta();
  const sabido = email == null ? cta.email : "", nova = (modo || (cta.email ? "entrar" : "criar")) === "criar", e = email == null ? cta.email : email;
  const troca = m => { const f = dadosFolha(); fEntrar(m, f.email == null ? undefined : f.email); };
  folha({
    titulo: nova ? "Criar a sua conta" : "Entrar na conta", ok: nova ? "Criar conta" : "Entrar", foco: sabido && !nova ? '[name="senha"]' : '[name="email"]', conta: () => {},
    corpo: (sabido && !nova ? `<div class="quem"><span class="ic">${ico("pessoas")}</span><b>${esc(sabido)}</b><button type="button" class="link" data-f="outro">Trocar</button></div>`
      : `<p class="nota" style="font-size:15px">${nova ? "Com ela, o celular e o PC ficam com os mesmos dados. Você faz isto uma vez só." : "Use o e-mail e a senha que você criou."}</p>` + campo("email", "E-mail", e, 'type="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="120"').replace('autocomplete="off"', 'autocomplete="username"'))
      + campo("senha", nova ? "Crie uma senha, com 8 letras ou números" : "Senha", "", `type="password" maxlength="72"`).replace('autocomplete="off"', `autocomplete="${nova ? "new" : "current"}-password"`)
      + `<label class="ver"><input type="checkbox" name="ver">Mostrar a senha</label>`
      + (nova ? `<p class="nota">Não use a senha do banco nem a do e-mail.</p><button type="button" class="link larg" data-f="entrar">Já tenho conta: entrar</button>`
        : `<button type="button" class="link larg" data-f="esqueci">Esqueci a senha</button><button type="button" class="link larg" data-f="criar">Ainda não tenho conta</button>`),
    aoMudar: f => { const s = $('#folha [name="senha"]'); if (s) s.type = f.ver ? "text" : "password"; },
    cliques: { entrar: () => troca("entrar"), criar: () => troca("criar"), outro: () => fEntrar("entrar", ""), esqueci: () => fEsqueci(dadosFolha().email || sabido || "") },
    acao: f => {
      const mail = (sabido && !nova ? sabido : f.email || "").trim().toLowerCase(), senha = f.senha || "";
      if (!EMAIL.test(mail)) return "Confira o e-mail.";
      if (nova && senha.length < 8) return "A senha precisa de 8 letras ou números, ou mais.";
      if (!senha) return "Digite a senha.";
      if (nova) pedeConta("Criando…", n => nat.criarConta(n, mail, senha), s => (s === "200" ? entrou() : s === "confirmar" ? (leConta(), S.senha = senha, fConfirmar(mail), true) : false));
      else entraNaConta(mail, senha);
      return false;
    }
  });
}
const entraNaConta = (mail, senha) => pedeConta("Entrando…", n => nat.entrarConta(n, mail, senha), (s, m) => { if (s === "200") return entrou(); if (m !== "email_not_confirmed") return false; S.senha = senha; if (F.confirma) { F.confirma(); return false; } fConfirmar(mail); return true; });
/** A conta foi criada: falta o toque no link do e-mail. Ao voltar para o app, ele tenta entrar sozinho. */
function fConfirmar(mail) {
  folha({
    titulo: "Falta só confirmar", ok: "Já toquei no link", conta: () => {}, confirma: () => {}, cliques: { outro: () => { S.senha = ""; fEntrar("criar", mail); } },
    corpo: `<p class="nota" style="font-size:15px">Mandamos um e-mail para <b>${esc(mail)}</b>. Ele vem em inglês, da Supabase, que é onde os seus dados ficam guardados.</p><ol class="ordem"><li>Abra o e-mail e toque em <b>Confirm email address</b>.</li><li>Volte aqui. O app entra sozinho.</li></ol><p class="nota">Não achou? Veja no Spam.</p><button type="button" class="link larg" data-f="outro">Errei o e-mail</button>`,
    acao: () => { if (!S.senha) { fEntrar("entrar"); return false; } entraNaConta(mail, S.senha); return false; }
  });
}
/** Voltou do e-mail com a janela de confirmar aberta. */
function contaVoltou() { if (F && F.confirma && S.senha && cta.email && !$("#fok").disabled) entraNaConta(cta.email, S.senha); }
function fEsqueci(email) {
  folha({
    titulo: "Criar outra senha", ok: "Mandar o e-mail", foco: email ? "" : '[name="email"]', conta: () => {},
    corpo: `<p class="nota" style="font-size:15px">A gente manda um link para o seu e-mail. Nele, você escolhe a senha nova.</p>` + campo("email", "E-mail", email, 'type="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="120"'),
    acao: f => {
      const mail = f.email.trim().toLowerCase();
      if (!EMAIL.test(mail)) return "Confira o e-mail.";
      pedeConta("Mandando…", n => nat.esqueciSenha(n, mail), s => { if (s !== "200") return false; fEntrar("entrar", mail); avisa("E-mail mandado. Depois de trocar a senha, entre aqui."); return true; });
      return false;
    }
  });
}
function entrou() {
  S.senha = "";
  S.falhou = "";
  leConta();
  const semTrava = !PC && !IPHONE && !nat.temTrava(), travou = semTrava && nat.travar(true);
  fecha();
  if (travou) agendar();
  desenha();
  contaSincroniza().then(() => { if (!S.escolha && !F) avisa(S.falhou ? contaDiz() : travou ? "Pronto! Daqui em diante, é só a digital" : "Pronto! Os mesmos dados no celular e no PC"); });
  return true;
}
const SITE_PC = "https://enesa-teste.github.io/pc/";
function fMinhaConta() {
  const diz = () => `<div class="feito${S.falhou && S.falhou !== "espera" ? " espera" : ""}">${ico(S.falhou && S.falhou !== "espera" ? "repete" : "check")}<span>${S.rodando ? "Trocando os dados…" : contaDiz()}</span></div>`;
  folha({
    titulo: "Minha conta", ok: "Atualizar agora", conta: () => { const x = $("#cdiz"); if (x) x.innerHTML = diz(); },
    corpo: `<div class="quem"><span class="ic">${ico("pessoas")}</span><b>${esc(cta.email)}</b></div><div id="cdiz">${diz()}</div>
      ${PC ? `<p class="nota" style="font-size:15px">O que você anota aqui aparece no celular, e o contrário também. Sem internet, funciona igual: os dados se juntam quando ela voltar.</p>`
        : `<p class="nota" style="font-size:15px">No PC, abra este endereço no Chrome e entre com o mesmo e-mail:</p><button type="button" class="ender" data-f="manda">${SITE_PC.replace("https://", "").replace(/\/$/, "")}${ico("enviar")}</button><p class="nota" style="font-size:15px">O que você anota em um aparece no outro. Sem internet, funciona igual: os dados se juntam quando ela voltar.</p>`}
      <button type="button" class="link larg" data-f="sair">Sair da conta</button>`,
    cliques: { sair: fSairConta, manda: () => nat.compartilhar(SITE_PC) },
    acao: () => { contaSincroniza(); if (F && F.conta) F.conta(); return false; }
  });
}
function fSairConta() {
  folha({
    titulo: "Sair da conta?", ok: "Sair", perigo: true, conta: () => {},
    corpo: `<p>${PC ? "Os dados saem deste computador e continuam na sua conta e no celular." : "Os dados continuam neste celular, mas o que mudar aqui não vai mais para o PC."}</p>`,
    acao: () => {
      (async () => {
        const b = $("#fok");
        b.disabled = true;
        b.textContent = "Saindo…";
        await contaSincroniza();
        if (PC && S.falhou) { b.disabled = false; b.textContent = "Sair"; $("#folha .erro").textContent = "Falta mandar o que mudou aqui. Ligue a internet antes de sair."; return; }
        await pede(n => nat.sairConta(n));
        leConta();
        fecha();
        desenha();
        avisa("Você saiu da conta");
      })();
      return false;
    }
  });
}

/* ---------- começo ---------- */
/** "novo": o app abriu sem dados guardados ou não conseguiu ler os que tinha. Aí a base não vale: seria como apagar tudo na conta. */
function contaComeca(novo) {
  if (!temConta()) return;
  leConta();
  try { marcaC = JSON.parse(nat.contaBase() || "null"); } catch (e) { marcaC = null; }
  if (novo || !marcaC || typeof marcaC.v !== "number") marcaC = null;
  contaSincroniza();
  // com o app na tela, olha de tempo em tempo se o outro aparelho mudou algo
  setInterval(() => { if (document.visibilityState === "visible" && !S.tempo) contaSincroniza(); }, PC ? 20000 : 40000);
  addEventListener("online", () => contaSincroniza());
}
