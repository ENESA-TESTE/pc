"use strict";
/* Motor das telas. O modelo devolve uma lista de nós, e só o que mudou é trocado na tela:
   assim as barras, os números e o dedo continuam andando enquanto os dados mudam. */
const Motor = (() => {
  const SVG = "http://www.w3.org/2000/svg";
  const no = (t, a, f) => ({ t, a, f });
  const despacha = function (e) { const f = this.__ouve && this.__ouve[e.type]; if (f) f(e); };
  const evento = k => (k === "onChange" ? "input" : k.slice(2).toLowerCase());
  function atributo(el, k, v, svg) {
    if (k === "ref") return;
    if (k[0] === "o" && k[1] === "n") {
      const t = evento(k), o = el.__ouve || (el.__ouve = {});
      if (!(t in o)) el.addEventListener(t, despacha, t === "scroll" || t === "wheel" ? { passive: true } : false);
      o[t] = v;
    } else if (k === "style") el.style.cssText = v || "";
    else if (k === "value" && !svg) { if (el.value !== String(v)) el.value = v; }
    else if (k === "checked" || k === "disabled" || k === "hidden" || k === "inert") el[k] = !!v;
    else if (k === "html") el.innerHTML = v || "";
    else if (v == null || (v === false && k.slice(0, 5) !== "aria-")) el.removeAttribute(k);
    else el.setAttribute(k, v);
  }
  function cria(x, svg) {
    if (typeof x !== "object") return { tipo: "#", el: document.createTextNode(x), x };
    const s = svg || x.t === "svg", el = s ? document.createElementNS(SVG, x.t) : document.createElement(x.t), a = x.a;
    for (const k in a) if (k !== "value") atributo(el, k, a[k], s);
    if (x.f && x.f.length) filhos(el, x.f, s && x.t !== "foreignObject");
    if ("value" in a) atributo(el, "value", a.value, s); // depois do mínimo, do máximo e das opções
    if (a.ref) a.ref(el);
    return { tipo: x.t, el, x };
  }
  function atualiza(o, x, svg) {
    const y = o.x;
    if (y === x) return;
    o.x = x;
    if (o.tipo === "#") { if (y !== x) o.el.nodeValue = x; return; }
    const s = svg || o.tipo === "svg", a = x.a, b = y.a, el = o.el;
    for (const k in b) if (!(k in a)) atributo(el, k, k[0] === "o" && k[1] === "n" ? null : k === "style" || k === "html" ? "" : null, s);
    for (const k in a) if (k !== "value" && a[k] !== b[k]) atributo(el, k, a[k], s);
    if (!("html" in a)) filhos(el, x.f || [], s && o.tipo !== "foreignObject");
    if ("value" in a) atributo(el, "value", a.value, s);
  }
  function solta(o) {
    if (o.x && o.x.a && o.x.a.ref) o.x.a.ref(null);
    if (o.el.__filhos) o.el.__filhos.forEach(solta);
  }
  /** Cada filho tem uma chave pelo lugar dele no modelo: o que aparece e some não empurra os outros. */
  function filhos(pai, lista, svg) {
    const velhos = pai.__filhos || new Map(), novos = new Map();
    let pos = pai.firstChild;
    const anda = (l, k) => {
      for (let i = 0; i < l.length; i++) {
        const x = l[i];
        if (x == null || x === false || x === true || x === "") continue;
        const c = k + i;
        if (Array.isArray(x)) { anda(x, c + "."); continue; }
        const v = typeof x === "number" ? String(x) : x, tipo = typeof v === "object" ? v.t : "#";
        let o = velhos.get(c);
        if (o && o.tipo !== tipo) { if (o.el === pos) pos = pos.nextSibling; solta(o); o.el.remove(); velhos.delete(c); o = null; }
        if (o) { velhos.delete(c); atualiza(o, v, svg); } else o = cria(v, svg);
        if (o.el === pos) pos = pos.nextSibling; else pai.insertBefore(o.el, pos);
        novos.set(c, o);
      }
    };
    anda(lista, "");
    velhos.forEach(o => { solta(o); o.el.remove(); });
    pai.__filhos = novos;
  }
  /** Base das telas: guarda o estado e redesenha uma vez só, mesmo com várias mudanças seguidas. */
  class Base {
    constructor() { this.state = {}; this.__fila = []; this.__marcado = false; }
    setState(x, depois) { this.state = { ...this.state, ...(typeof x === "function" ? x(this.state) : x) }; if (depois) this.__fila.push(depois); this.pede(); }
    forceUpdate() { this.pede(); }
    pede() { if (this.__marcado) return; this.__marcado = true; queueMicrotask(() => { if (this.__marcado) this.agora(); }); }
    agora() {
      this.__marcado = false;
      if (!this.casa) return;
      filhos(this.casa, this.modelo(this.renderVals()), false);
      if (!this.nasceu) { this.nasceu = true; if (this.componentDidMount) this.componentDidMount(); } else if (this.componentDidUpdate) this.componentDidUpdate();
      const f = this.__fila;
      this.__fila = [];
      f.forEach(x => x());
    }
    abre(casa, modelo) { this.casa = casa; this.modelo = modelo; this.agora(); }
  }
  return { no, filhos, Base };
})();
