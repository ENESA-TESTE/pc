"use strict";
/* A conta no navegador: o mesmo que Conta.java faz no Android. Só os pedidos pela internet e a sessão guardada.
   A sessão fica cifrada, com uma chave que não sai deste navegador. A senha nunca fica guardada. */
const ContaWeb = (() => {
  const SERVIDOR = "https://aivmdlaymwxxuzszumxn.supabase.co", CHAVE = "sb_publishable_JEf9hekN22sxMDYFwCLLMQ_EBBBsvzJ"; // a chave é pública: quem protege é a senha
  let ap = null, sessao = null, email = "", base = "", vez = Promise.resolve();
  /** Uma troca de sessão por vez: a chave de renovar só vale uma vez. */
  const naVez = f => { const p = vez.then(f, f); vez = p.catch(() => {}); return p; };
  const pedir = (metodo, caminho, acesso, corpo) => ap.pedir(SERVIDOR + caminho, { method: metodo, headers: { apikey: CHAVE, Accept: "application/json", ...(acesso ? { Authorization: "Bearer " + acesso } : {}), ...(corpo ? { "Content-Type": "application/json" } : {}) }, ...(corpo ? { body: corpo } : {}) });
  const motivo = t => { try { const o = JSON.parse(t); return String(o.error_code || o.code || ""); } catch (e) { return ""; } };
  async function guardar(t, mail) {
    const r = JSON.parse(t);
    sessao = { acesso: r.access_token, renova: r.refresh_token, ate: Date.now() + (r.expires_in || 3600) * 1000, dono: r.user.id };
    email = mail || r.user.email || email;
    ap.local.por("email", email);
    await ap.fecha("sessao", JSON.stringify(sessao));
    return ["200", ""];
  }
  async function renovar() {
    const [s, t] = await pedir("POST", "/auth/v1/token?grant_type=refresh_token", null, JSON.stringify({ refresh_token: sessao.renova }));
    if (s === "200") return guardar(t);
    if (!/^40[013]$/.test(s)) return [s, ""]; // fora do ar: a sessão continua
    await esquece();
    return ["saiu", ""];
  }
  async function esquece() { sessao = null; await ap.reserva.por("sessao", null); }
  async function comSessao(metodo, caminho, corpo) {
    for (let i = 0; ; i++) {
      const recusa = await naVez(async () => {
        if (!sessao) return ["sem", ""];
        if (!i && Date.now() < sessao.ate - 60000) return null;
        const r = await renovar();
        return r[0] === "200" ? null : r;
      });
      if (recusa) return recusa;
      const r = await pedir(metodo, caminho, sessao.acesso, corpo);
      if (r[0] !== "401" || i) return r;
    }
  }
  const comErro = async p => { const [s, t] = await p; return [s, s === "200" ? t : motivo(t)]; };
  return {
    /** ap: o que casca.js empresta (pedir, local, reserva, fecha e abre). */
    async comeca(x) {
      ap = x;
      email = ap.local.ler("email") || "";
      base = (await ap.reserva.ler("base")) || "";
      try { sessao = JSON.parse(await ap.abre("sessao")); } catch (e) { sessao = null; }
    },
    situacao: () => ({ email, dentro: !!sessao, dono: sessao ? sessao.dono : "" }),
    base: () => base, guardarBase(t) { base = t; return ap.reserva.por("base", t); },
    entrar: (mail, senha) => naVez(async () => { const [s, t] = await comErro(pedir("POST", "/auth/v1/token?grant_type=password", null, JSON.stringify({ email: mail, password: senha }))); return s === "200" ? guardar(t, mail) : [s, t]; }),
    criar: (mail, senha) => naVez(async () => { const [s, t] = await comErro(pedir("POST", "/auth/v1/signup", null, JSON.stringify({ email: mail, password: senha }))); if (s !== "200") return [s, t]; email = mail; ap.local.por("email", mail); return JSON.parse(t).access_token ? guardar(t, mail) : ["confirmar", ""]; }),
    esqueci: mail => comErro(pedir("POST", "/auth/v1/recover", null, JSON.stringify({ email: mail }))),
    /** Entra com o que veio no link do e-mail. */
    async peloLink(h) {
      const acesso = h.get("access_token"), [s, t] = await pedir("GET", "/auth/v1/user", acesso);
      if (s !== "200") return false;
      await naVez(() => guardar(JSON.stringify({ access_token: acesso, refresh_token: h.get("refresh_token"), expires_in: +h.get("expires_in") || 3600, user: JSON.parse(t) }), JSON.parse(t).email));
      return true;
    },
    trocarSenha: senha => comErro(comSessao("PUT", "/auth/v1/user", JSON.stringify({ password: senha }))),
    async sair() { const s = sessao; await naVez(esquece); if (s) await pedir("POST", "/auth/v1/logout?scope=local", s.acesso, "{}"); },
    ler: v => comSessao("GET", `/rest/v1/dados?select=versao,dados&versao=neq.${v}`),
    guardar: (v, json) => comSessao("POST", "/rest/v1/rpc/guardar", `{"esperada":${v},"novo":${json}}`)
  };
})();
