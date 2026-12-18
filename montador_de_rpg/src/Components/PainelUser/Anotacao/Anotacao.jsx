import { useState, useEffect, useRef, useCallback } from "react";
import {
  Type,
  FileText,
  Group,
  Square,
  Layers,
  BookOpen,
  MousePointer,
  Hand,
  Lasso,
  PenTool,
  Eraser,
  Grid,
  Download,
  Link2,
  CornerDownRight,
  Search,
  Star,
  Clock,
  FolderOpen,
  BookMarked,
  ExternalLink,
  X,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  List,
  Quote,
  Code,
  Palette,
  RotateCcw,
} from "lucide-react";
import styles from "./styles.Anotacao.module.css";

const CAMPANHAS_INICIAIS = [
  { id: 1, nome: "Crônica Principal", cor: "#3b82f6", favorita: true },
  { id: 2, nome: "Arco Secundário", cor: "#a855f7", favorita: false },
  { id: 3, nome: "Notas Rápidas", cor: "#10b981", favorita: false },
];

const PRESETS_ELEMENTOS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
  "#ffffff",
];

const PRESETS_POSTIT = [
  "#fffbbf",
  "#fde68a",
  "#bbf7d0",
  "#bfdbfe",
  "#fecaca",
  "#e9d5ff",
  "#fed7aa",
];

const PRESETS_CANETA = [
  "#ffffff",
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#a855f7",
  "#000000",
];

const PDFS_COMPENDIO_PADRAO = [
  {
    id: "pdf-guia-mestre",
    titulo: "Guia do Mestre — Regras & Perigos",
    arquivo: "guia_do_mestre_v2.pdf",
    pagina: "p. 142",
    resumo: "Tabelas de perigos ambientais, armadilhas complexas e recompensas por nível.",
  },
  {
    id: "pdf-atlas-reinos",
    titulo: "Atlas dos Reinos Antigos",
    arquivo: "atlas_reinos_antigos.pdf",
    pagina: "p. 58",
    resumo: "Mapas regionais, rotas comerciais, facções e pontos de interesse da crônica.",
  },
];

const ENTIDADES_WIKI_PADRAO = [
  {
    id: "wiki-npc-elara",
    nome: "Elara, a Sombra",
    tipo: "PNJ",
    resumo: "Agente furtiva da facção Sussurros de Tenebra; observa a rota antes de agir.",
  },
  {
    id: "wiki-local-ponte",
    nome: "Ponte Quebrada do Vale",
    tipo: "Local",
    resumo: "Passagem suspensa sobre corredeiras rápidas, ponto estratégico de emboscada.",
  },
];

const NIVEIS_MD = [
  { label: "H1", chave: "h1", tag: "H1", size: "1.65rem", weight: "700" },
  { label: "H2", chave: "h2", tag: "H2", size: "1.35rem", weight: "700" },
  { label: "H3", chave: "h3", tag: "H3", size: "1.15rem", weight: "600" },
  { label: "H4", chave: "h4", tag: "H4", size: "1rem", weight: "600" },
  { label: "H5", chave: "h5", tag: "H5", size: "0.9rem", weight: "600" },
];

const MAPA_NIVEIS = Object.fromEntries(NIVEIS_MD.map((n) => [n.chave, n]));
const TAMANHO_PARAGRAFO = "0.85rem";

const CORES_TEXTO = [
  { nome: "Amarelo", valor: "#facc15" },
  { nome: "Branco", valor: "#ffffff" },
  { nome: "Vermelho", valor: "#ff6b6b" },
  { nome: "Verde", valor: "#69db7c" },
  { nome: "Azul", valor: "#74c0fc" },
];

const CORES_GRIFO = [
  { nome: "Amarelo", chave: "amarelo", bg: "#facc15", fg: "#141414" },
  { nome: "Azul", chave: "azul", bg: "#38bdf8", fg: "#0b192c" },
  { nome: "Verde", chave: "verde", bg: "#4ade80", fg: "#0d2415" },
  { nome: "Vermelho", chave: "vermelho", bg: "#f87171", fg: "#280b0b" },
];

function normalizarCorGrifo(corOuChave = "") {
  const v = String(corOuChave || "").trim().toLowerCase();
  if (v === "azul" || v === "blue" || v === "#38bdf8") return CORES_GRIFO[1];
  if (v === "verde" || v === "green" || v === "#4ade80") return CORES_GRIFO[2];
  if (v === "vermelho" || v === "red" || v === "#f87171") return CORES_GRIFO[3];
  return CORES_GRIFO[0];
}

function sanitizarCorCss(cor = "") {
  const limpa = String(cor || "").trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(limpa)) return limpa;
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/.test(limpa)) {
    return limpa;
  }
  return "";
}

function escaparHtml(texto = "") {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function criarSpanNivel(nivelObj, texto = "") {
  const span = document.createElement("span");
  span.setAttribute("data-nivel", nivelObj.chave);
  span.style.fontSize = nivelObj.size;
  span.style.fontWeight = nivelObj.weight;
  span.style.lineHeight = "1.25";
  if (texto) span.textContent = texto;
  return span;
}

function formatarInlineMarkdown(linha = "") {
  let html = escaparHtml(linha);

  html = html.replace(/==([^=\n]+?)==/g, (_, mioloRaw) => {
    let corGrifo = CORES_GRIFO[0];
    let textoGrifo = mioloRaw;
    const sep = mioloRaw.indexOf(":");
    if (sep > 0 && sep <= 10) {
      const possivel = mioloRaw.slice(0, sep).trim().toLowerCase();
      if (["amarelo", "azul", "verde", "vermelho"].includes(possivel)) {
        corGrifo = normalizarCorGrifo(possivel);
        textoGrifo = mioloRaw.slice(sep + 1);
      }
    }
    return `<mark data-grifo="${corGrifo.chave}" style="background-color:${corGrifo.bg};color:${corGrifo.fg};padding:0 2px;border-radius:2px">${textoGrifo}</mark>`;
  });

  html = html.replace(
    /&lt;span\s+data-nivel=["'](h[1-5])["']&gt;([\s\S]*?)&lt;\/span&gt;/gi,
    (_, nivelKey, miolo) => {
      const info = MAPA_NIVEIS[nivelKey.toLowerCase()];
      if (!info) return miolo;
      return `<span data-nivel="${info.chave}" style="font-size:${info.size};font-weight:${info.weight};line-height:1.25">${miolo}</span>`;
    }
  );

  html = html.replace(
    /&lt;span\s+style=["']color:\s*([^"';]+)["']&gt;([\s\S]*?)&lt;\/span&gt;/gi,
    (_, corRaw, miolo) => {
      const corSegura = sanitizarCorCss(corRaw);
      return corSegura ? `<span style="color:${corSegura}">${miolo}</span>` : miolo;
    }
  );

  html = html.replace(/&lt;(?:ins|u)&gt;([\s\S]*?)&lt;\/(?:ins|u)&gt;/gi, "<u>$1</u>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/~~(.+?)~~/g, "<del>$1</del>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  return html;
}

function markdownParaHtml(md = "") {
  const linhas = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const blocos = [];
  let itensLista = [];

  const fecharLista = () => {
    if (itensLista.length > 0) {
      blocos.push(`<ul>${itensLista.join("")}</ul>`);
      itensLista = [];
    }
  };

  for (const linha of linhas) {
    const trim = linha.trim();
    if (!trim) {
      fecharLista();
      continue;
    }
    const matchH = trim.match(/^(#{1,5})\s+(.*)$/);
    if (matchH) {
      fecharLista();
      const nivel = matchH[1].length;
      const tag = `h${nivel}`;
      const info = MAPA_NIVEIS[tag];
      blocos.push(
        `<${tag}>${formatarInlineMarkdown(
          matchH[2]
        )}</${tag}>`
      );
      continue;
    }
    if (trim.startsWith("> ")) {
      fecharLista();
      blocos.push(`<blockquote>${formatarInlineMarkdown(trim.slice(2))}</blockquote>`);
      continue;
    }
    if (trim.startsWith("- ") || trim.startsWith("* ")) {
      itensLista.push(`<li>${formatarInlineMarkdown(trim.slice(2))}</li>`);
      continue;
    }
    fecharLista();
    blocos.push(
      `<p>${formatarInlineMarkdown(
        linha
      )}</p>`
    );
  }

  fecharLista();
  return blocos.join("") || `<p><br></p>`;
}

function htmlParaMarkdown(container) {
  if (!container) return "";

  const walkInline = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent || "";
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const tag = node.tagName.toLowerCase();
    const interno = Array.from(node.childNodes).map(walkInline).join("");
    if (!interno) return "";

    if (tag === "mark") {
      const grifo = normalizarCorGrifo(
        node.getAttribute("data-grifo") || node.style?.backgroundColor
      );
      return `==${grifo.chave}:${interno}==`;
    }
    if (tag === "strong" || tag === "b") return `**${interno}**`;
    if (tag === "em" || tag === "i") return `*${interno}*`;
    if (tag === "del" || tag === "s" || tag === "strike") return `~~${interno}~~`;
    if (tag === "u" || tag === "ins") return `<u>${interno}</u>`;
    if (tag === "code") return `\`${interno}\``;
    if (tag === "br") return "\n";

    if (tag === "span" || tag === "font") {
      const nivelAttr = node.getAttribute("data-nivel");
      if (nivelAttr && MAPA_NIVEIS[nivelAttr.toLowerCase()]) {
        return `<span data-nivel="${nivelAttr.toLowerCase()}">${interno}</span>`;
      }
      const cor = sanitizarCorCss(node.style?.color || node.getAttribute("color") || "");
      if (cor) return `<span style="color:${cor}">${interno}</span>`;
    }

    return interno;
  };

  const blocos = [];
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || "").trim();
      if (txt) blocos.push(txt);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const tag = node.tagName.toLowerCase();
    const texto = Array.from(node.childNodes).map(walkInline).join("").trim();

    if (/^h[1-5]$/.test(tag)) {
      const nivel = Number(tag.slice(1));
      if (texto) blocos.push(`${"#".repeat(nivel)} ${texto}`);
    } else if (tag === "blockquote") {
      if (texto) blocos.push(`> ${texto}`);
    } else if (tag === "ul" || tag === "ol") {
      Array.from(node.children).forEach((li) => {
        const itemTxt = Array.from(li.childNodes).map(walkInline).join("").trim();
        if (itemTxt) blocos.push(`- ${itemTxt}`);
      });
    } else {
      const matchUnicoNivel = texto.match(/^<span data-nivel="(h[1-5])">([\s\S]*?)<\/span>$/i);
      if (matchUnicoNivel) {
        const nivel = Number(matchUnicoNivel[1].slice(1));
        const miolo = matchUnicoNivel[2].trim();
        if (miolo) blocos.push(`${"#".repeat(nivel)} ${miolo}`);
        return;
      }
      if (texto) blocos.push(texto);
    }
  });

  return blocos.join("\n\n");
}

function coletarNosTextoNaSelecao(root, range) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const nos = [];
  let atual = walker.nextNode();
  while (atual) {
    if (atual.nodeValue && atual.nodeValue.length > 0 && range.intersectsNode(atual)) {
      nos.push(atual);
    }
    atual = walker.nextNode();
  }
  return nos;
}

function limitesNoTexto(textNode, range) {
  const len = textNode.nodeValue.length;
  let start = 0;
  let end = len;
  if (range.startContainer === textNode) start = Math.max(0, Math.min(len, range.startOffset));
  else if (range.comparePoint(textNode, 0) < 0) start = 0;

  if (range.endContainer === textNode) end = Math.max(start, Math.min(len, range.endOffset));
  else if (range.comparePoint(textNode, len) > 0) end = len;

  return [start, end];
}

// Altera APENAS a seleção parcial (nunca a linha inteira, salvo bloco heading inteiro ao pedir P)
function modificarTamanhoSelecao(root, range, nivelObjOrNull) {
  const nos = coletarNosTextoNaSelecao(root, range);
  if (nos.length === 0) return;

  const trechos = nos.map((n) => [n, ...limitesNoTexto(n, range)]);

  trechos.forEach(([textNode, start, end]) => {
    if (end <= start) return;

    const textoCompleto = textNode.nodeValue;
    const antes = textoCompleto.slice(0, start);
    const meio = textoCompleto.slice(start, end);
    const depois = textoCompleto.slice(end);

    const spanNivelAncestral =
      textNode.parentElement && root.contains(textNode.parentElement)
        ? textNode.parentElement.closest("span[data-nivel]")
        : null;

    const headingAncestral =
      textNode.parentElement && root.contains(textNode.parentElement)
        ? textNode.parentElement.closest("h1,h2,h3,h4,h5")
        : null;

    const nivelAncestralKey = spanNivelAncestral
      ? spanNivelAncestral.getAttribute("data-nivel")?.toLowerCase()
      : headingAncestral
      ? headingAncestral.tagName.toLowerCase()
      : null;

    const nivelAncestralObj = nivelAncestralKey ? MAPA_NIVEIS[nivelAncestralKey] : null;

    if (!nivelObjOrNull && headingAncestral && !spanNivelAncestral) {
      const textoTotalHeading = headingAncestral.textContent || "";
      if (antes.trim() === "" && depois.trim() === "" && meio === textoTotalHeading) {
        const p = document.createElement("p");
        while (headingAncestral.firstChild) {
          p.appendChild(headingAncestral.firstChild);
        }
        headingAncestral.parentNode?.replaceChild(p, headingAncestral);
        return;
      }
    }

    const parent = textNode.parentNode;
    if (!parent) return;

    const frag = document.createDocumentFragment();

    if (antes.length > 0) {
      if (spanNivelAncestral && nivelAncestralObj) {
        frag.appendChild(criarSpanNivel(nivelAncestralObj, antes));
      } else {
        frag.appendChild(document.createTextNode(antes));
      }
    }

    if (meio.length > 0) {
      if (nivelObjOrNull) {
        frag.appendChild(criarSpanNivel(nivelObjOrNull, meio));
      } else if (headingAncestral) {
        const spanP = document.createElement("span");
        spanP.style.fontSize = TAMANHO_PARAGRAFO;
        spanP.style.fontWeight = "400";
        spanP.setAttribute("data-nivel", "p");
        spanP.textContent = meio;
        frag.appendChild(spanP);
      } else {
        frag.appendChild(document.createTextNode(meio));
      }
    }

    if (depois.length > 0) {
      if (spanNivelAncestral && nivelAncestralObj) {
        frag.appendChild(criarSpanNivel(nivelAncestralObj, depois));
      } else {
        frag.appendChild(document.createTextNode(depois));
      }
    }

    if (
      spanNivelAncestral &&
      spanNivelAncestral.childNodes.length === 1 &&
      spanNivelAncestral.firstChild === textNode
    ) {
      const spanParent = spanNivelAncestral.parentNode;
      if (spanParent) {
        spanParent.replaceChild(frag, spanNivelAncestral);
        spanParent.normalize();
      }
    } else {
      parent.replaceChild(frag, textNode);
      parent.normalize();
    }
  });
}

// Isola o trecho selecionado de um nó de texto em um nó próprio
function isolarTrecho(textNode, start, end) {
  let meio = textNode;
  if (start > 0) meio = textNode.splitText(start);
  if (end - start < meio.nodeValue.length) meio.splitText(end - start);
  return meio;
}

// Remove do trecho "meio" o envoltório (mark/span de cor) mantendo as partes
// de fora da seleção dentro do envoltório original.
function desembrulharTrecho(root, meio, seletor) {
  let w = meio.parentElement ? meio.parentElement.closest(seletor) : null;
  while (w && w !== root && root.contains(w)) {
    const parent = w.parentNode;
    const r1 = document.createRange();
    r1.setStart(w, 0);
    r1.setEnd(meio, 0);
    const antes = r1.extractContents();
    const r2 = document.createRange();
    r2.setStart(meio, meio.nodeValue.length);
    r2.setEnd(w, w.childNodes.length);
    const depois = r2.extractContents();

    if ((antes.textContent || "").length > 0) {
      const w1 = w.cloneNode(false);
      w1.appendChild(antes);
      parent.insertBefore(w1, w);
    }
    while (w.firstChild) parent.insertBefore(w.firstChild, w);
    if ((depois.textContent || "").length > 0) {
      const w2 = w.cloneNode(false);
      w2.appendChild(depois);
      parent.insertBefore(w2, w);
    }
    w.remove();
    w = meio.parentElement ? meio.parentElement.closest(seletor) : null;
  }
}

function restaurarSelecao(primeiro, ultimo) {
  if (!primeiro || !ultimo || !primeiro.isConnected || !ultimo.isConnected) return;
  const sel = window.getSelection();
  if (!sel) return;
  const r = document.createRange();
  r.setStart(primeiro, 0);
  r.setEnd(ultimo, ultimo.nodeValue.length);
  sel.removeAllRanges();
  sel.addRange(r);
}

function aplicarEnvoltorioNaSelecao(root, range, seletor, criar) {
  const trechos = coletarNosTextoNaSelecao(root, range)
    .map((n) => [n, ...limitesNoTexto(n, range)])
    .filter(([, st, en]) => en > st);
  const meios = trechos.map(([n, st, en]) => isolarTrecho(n, st, en));

  meios.forEach((meio) => {
    desembrulharTrecho(root, meio, seletor); // remove grifo/cor anterior
    const novo = criar ? criar() : null; // null = só limpar
    if (novo && meio.parentNode) {
      meio.parentNode.insertBefore(novo, meio);
      novo.appendChild(meio);
    }
  });
  restaurarSelecao(meios[0], meios[meios.length - 1]);
}

function aplicarGrifoNaSelecao(root, range, grifoObjOrNull) {
  const info = grifoObjOrNull
    ? normalizarCorGrifo(grifoObjOrNull.chave || grifoObjOrNull)
    : null;
  aplicarEnvoltorioNaSelecao(
    root,
    range,
    "mark",
    info
      ? () => {
          const mark = document.createElement("mark");
          mark.setAttribute("data-grifo", info.chave);
          mark.style.backgroundColor = info.bg;
          mark.style.color = info.fg;
          mark.style.padding = "0 2px";
          mark.style.borderRadius = "2px";
          return mark;
        }
      : null
  );
}

function aplicarCorNaSelecao(root, range, corOrNull) {
  const corLimpa = corOrNull ? sanitizarCorCss(corOrNull) : "";
  aplicarEnvoltorioNaSelecao(
    root,
    range,
    "span[data-cor]",
    corLimpa
      ? () => {
          const span = document.createElement("span");
          span.setAttribute("data-cor", "1");
          span.style.color = corLimpa;
          return span;
        }
      : null
  );
}

// ---------------------------------------------------------------------------
// ARMAZENAMENTO EM HTML LIMPO (em vez de markdown com <span> embutido)
// O conteúdo novo é salvo como HTML sanitizado com o prefixo MARCA_HTML.
// Conteúdo antigo (markdown puro) continua sendo lido via markdownParaHtml.
// ---------------------------------------------------------------------------
const MARCA_HTML = "<!--h-->";
const TAGS_PERMITIDAS = new Set([
  "P","H1","H2","H3","H4","H5","UL","OL","LI","BLOCKQUOTE","PRE",
  "STRONG","EM","U","DEL","CODE","MARK","SPAN","BR",
]);
const TAGS_EQUIVALENTES = { B: "STRONG", I: "EM", S: "DEL", STRIKE: "DEL", INS: "U", DIV: "P", FONT: "SPAN" };

function sanitizarNoHtml(no, doc) {
  const filhos = Array.from(no.childNodes);
  filhos.forEach((filho) => {
    if (filho.nodeType === Node.TEXT_NODE) return;
    if (filho.nodeType !== Node.ELEMENT_NODE) {
      filho.remove();
      return;
    }
    let tag = filho.tagName.toUpperCase();
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME") {
      filho.remove();
      return;
    }

    // Normaliza tags equivalentes (b->strong, div->p, font->span ...)
    let el = filho;
    if (TAGS_EQUIVALENTES[tag]) {
      const novoEl = doc.createElement(TAGS_EQUIVALENTES[tag]);
      if (tag === "FONT" && filho.getAttribute("color")) {
        novoEl.style.color = filho.getAttribute("color");
      } else if (tag === "FONT" && filho.style?.color) {
        novoEl.style.color = filho.style.color;
      }
      if (tag !== "FONT") {
        Array.from(filho.style ? filho.style : []).forEach((prop) => {
          novoEl.style.setProperty(prop, filho.style.getPropertyValue(prop));
        });
      }
      while (filho.firstChild) novoEl.appendChild(filho.firstChild);
      filho.replaceWith(novoEl);
      el = novoEl;
      tag = novoEl.tagName.toUpperCase();
    }

    if (!TAGS_PERMITIDAS.has(tag)) {
      // tag desconhecida: mantém só o conteúdo
      sanitizarNoHtml(el, doc);
      while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
      el.remove();
      return;
    }

    // Guarda apenas atributos/estilos conhecidos
    const nivel = el.getAttribute("data-nivel");
    const grifo = el.getAttribute("data-grifo");
    const cor = sanitizarCorCss(el.style?.color || "");
    const bg = sanitizarCorCss(el.style?.backgroundColor || "");
    const fgMark = sanitizarCorCss(el.style?.color || "");
    Array.from(el.attributes).forEach((a) => el.removeAttribute(a.name));

    if (tag === "SPAN") {
      if (nivel && nivel.toLowerCase() === "p") {
        el.setAttribute("data-nivel", "p");
        el.style.fontSize = TAMANHO_PARAGRAFO;
        el.style.fontWeight = "400";
        el.style.lineHeight = "1.4";
      } else if (nivel && MAPA_NIVEIS[nivel.toLowerCase()]) {
        const info = MAPA_NIVEIS[nivel.toLowerCase()];
        el.setAttribute("data-nivel", info.chave);
        el.style.fontSize = info.size;
        el.style.fontWeight = info.weight;
        el.style.lineHeight = "1.25";
      }
      if (cor) {
        el.style.color = cor;
        if (!el.getAttribute("data-nivel")) el.setAttribute("data-cor", "1");
      }
    } else if (tag === "MARK") {
      const g = normalizarCorGrifo(grifo || bg);
      el.setAttribute("data-grifo", g.chave);
      el.style.backgroundColor = g.bg;
      el.style.color = g.fg;
      el.style.padding = "0 2px";
      el.style.borderRadius = "2px";
    } else if (/^H[1-5]$/.test(tag) || tag === "P") {
      // tamanho/peso vêm do CSS (classes), não de estilo inline
    }
    void fgMark;

    sanitizarNoHtml(el, doc);

    // Remove spans vazios sem nenhum estilo útil
    if (tag === "SPAN" && !el.getAttribute("data-nivel") && !el.style.color) {
      while (el.firstChild) el.parentNode.insertBefore(el.firstChild, el);
      el.remove();
    }
  });
}

function sanitizarHtml(html = "") {
  const doc = document.implementation.createHTMLDocument("");
  const raiz = doc.createElement("div");
  raiz.innerHTML = String(html).replace(MARCA_HTML, "");
  sanitizarNoHtml(raiz, doc);
  // Texto solto na raiz vira parágrafo
  const nodes = Array.from(raiz.childNodes);
  let buffer = null;
  nodes.forEach((n) => {
    const bloco =
      n.nodeType === Node.ELEMENT_NODE &&
      /^(P|H[1-5]|UL|OL|BLOCKQUOTE|PRE)$/.test(n.tagName);
    if (bloco) {
      buffer = null;
    } else {
      if (!buffer) {
        buffer = doc.createElement("p");
        raiz.insertBefore(buffer, n);
      }
      buffer.appendChild(n);
    }
  });
  return raiz.innerHTML;
}

function conteudoParaHtml(conteudo = "") {
  const c = String(conteudo || "");
  if (c.startsWith(MARCA_HTML)) return sanitizarHtml(c) || "<p><br></p>";
  return markdownParaHtml(c);
}

function htmlParaConteudo(container) {
  if (!container) return "";
  const html = sanitizarHtml(container.innerHTML);
  return `${MARCA_HTML}${html}`;
}

function elementoEstaContidoNoQuadro(item, quadro) {
  if (!quadro || item.id === quadro.id || item.tipo === "quadro") return false;
  return (
    item.x >= quadro.x &&
    item.y >= quadro.y &&
    item.x + item.largura <= quadro.x + quadro.largura &&
    item.y + item.altura <= quadro.y + quadro.altura
  );
}

const gerarCorRGBDA = (hex, alpha = 1) => {
  if (!hex || !hex.startsWith("#")) return hex;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const normalizarUrlEmbed = (urlBruta = "") => {
  const limpa = urlBruta.trim();
  if (!limpa) return "";
  const comProtocolo = /^https?:\/\//i.test(limpa) ? limpa : `https://${limpa}`;
  const ytMatch = comProtocolo.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  return ytMatch && ytMatch[1]
    ? `https://www.youtube.com/embed/${ytMatch[1]}`
    : comProtocolo;
};

const obterPontosAncoraElemento = (el) => {
  const { x, y, largura: w, altura: h } = el;
  return [
    { index: 0, x, y },
    { index: 2, x: x + w * 0.5, y },
    { index: 4, x: x + w, y },
    { index: 5, x: x + w, y: y + h * 0.5 },
    { index: 6, x: x + w, y: y + h },
    { index: 8, x: x + w * 0.5, y: y + h },
    { index: 10, x, y: y + h },
    { index: 11, x, y: y + h * 0.5 },
  ];
};

const encontrarAncoraMaisProxima = (lista, px, py, raioMax = 28) => {
  let melhor = null;
  let menorDist = raioMax;
  for (const el of lista) {
    for (const anc of obterPontosAncoraElemento(el)) {
      const dist = Math.hypot(anc.x - px, anc.y - py);
      if (dist <= menorDist) {
        menorDist = dist;
        melhor = { elementoId: el.id, ancoraIndex: anc.index, x: anc.x, y: anc.y };
      }
    }
  }
  return melhor;
};

const pontoNoPoligono = (ponto, poligono) => {
  let inside = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i].x,
      yi = poligono[i].y;
    const xj = poligono[j].x,
      yj = poligono[j].y;
    if (
      yi > ponto.y !== yj > ponto.y &&
      ponto.x < ((xj - xi) * (ponto.y - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
};

const elementoNoLasso = (el, pontosLasso) => {
  if (pontosLasso.length < 3) return false;
  const cantos = [
    { x: el.x, y: el.y },
    { x: el.x + el.largura, y: el.y },
    { x: el.x, y: el.y + el.altura },
    { x: el.x + el.largura, y: el.y + el.altura },
  ];
  return cantos.some((canto) => pontoNoPoligono(canto, pontosLasso));
};

export default function AnotacaoCanvas({
  modoJogo = false,
  campanhas: campanhasProp,
  campanhaIdProp,
  onSelecionarCampanha,
  onAbrirBiblioteca,
  pdfsCompendio = PDFS_COMPENDIO_PADRAO,
  entidadesWiki = ENTIDADES_WIKI_PADRAO,
}) {
  const [campanhasInternas, setCampanhasInternas] = useState(CAMPANHAS_INICIAIS);
  const campanhas =
    campanhasProp && campanhasProp.length > 0 ? campanhasProp : campanhasInternas;

  const [campanhaAtivaId, setCampanhaAtivaId] = useState(
    campanhaIdProp || campanhas[0]?.id || 1
  );
  const [buscaCampanha, setBuscaCampanha] = useState("");

  const [anotacoesPorCampanha, setAnotacoesPorCampanha] = useState(() => ({
    1: { elementos: [], conectores: [], linhas: [], borrachas: [] },
    2: { elementos: [], conectores: [], linhas: [], borrachas: [] },
    3: { elementos: [], conectores: [], linhas: [], borrachas: [] },
  }));

  useEffect(() => {
    if (campanhaIdProp && campanhaIdProp !== campanhaAtivaId) {
      setCampanhaAtivaId(campanhaIdProp);
    }
  }, [campanhaIdProp, campanhaAtivaId]);

  const anotacaoAtual = anotacoesPorCampanha[campanhaAtivaId] || {
    elementos: [],
    conectores: [],
    linhas: [],
    borrachas: [],
  };

  const elementos = anotacaoAtual.elementos || [];
  const conectores = anotacaoAtual.conectores || [];
  const linhas = anotacaoAtual.linhas || [];
  const borrachas = anotacaoAtual.borrachas || [];

  const mutarAnotacaoAtual = useCallback(
    (atualizador) => {
      setAnotacoesPorCampanha((prev) => {
        const base = prev[campanhaAtivaId] || {
          elementos: [],
          conectores: [],
          linhas: [],
          borrachas: [],
        };
        return { ...prev, [campanhaAtivaId]: atualizador(base) };
      });
    },
    [campanhaAtivaId]
  );

  const setElementos = useCallback(
    (fnOrArr) =>
      mutarAnotacaoAtual((b) => ({
        ...b,
        elementos: typeof fnOrArr === "function" ? fnOrArr(b.elementos) : fnOrArr,
      })),
    [mutarAnotacaoAtual]
  );

  const setConectores = useCallback(
    (fnOrArr) =>
      mutarAnotacaoAtual((b) => ({
        ...b,
        conectores: typeof fnOrArr === "function" ? fnOrArr(b.conectores) : fnOrArr,
      })),
    [mutarAnotacaoAtual]
  );

  const setLinhas = useCallback(
    (fnOrArr) =>
      mutarAnotacaoAtual((b) => ({
        ...b,
        linhas: typeof fnOrArr === "function" ? fnOrArr(b.linhas) : fnOrArr,
      })),
    [mutarAnotacaoAtual]
  );

  const setBorrachas = useCallback(
    (fnOrArr) =>
      mutarAnotacaoAtual((b) => ({
        ...b,
        borrachas: typeof fnOrArr === "function" ? fnOrArr(b.borrachas) : fnOrArr,
      })),
    [mutarAnotacaoAtual]
  );

  const [ferramentaAtiva, setFerramentaAtiva] = useState("select");
  const [modoConectorAtivo, setModoConectorAtivo] = useState(false);

  const [corPostitCustom, setCorPostitCustom] = useState("#fffbbf");
  const [corQuadroCustom, setCorQuadroCustom] = useState("#3b82f6");
  const [pendenteAoClicarFora, setPendenteAoClicarFora] = useState(null);

  const [elementosSelecionadosIds, setElementosSelecionadosIds] = useState([]);
  const [elementoSelecionadoId, setElementoSelecionadoId] = useState(null);
  const [conectorSelecionadoId, setConectorSelecionadoId] = useState(null);
  const [editandoTextoId, setEditandoTextoId] = useState(null);
  const [menuAberto, setMenuAberto] = useState(null);
  const [tipoGrid, setTipoGrid] = useState("dots-light");

  const [menuFlutuanteMd, setMenuFlutuanteMd] = useState({
    visivel: false,
    top: 0,
    left: 0,
  });
  const [submenuMd, setSubmenuMd] = useState(null);
  const [corFonteMd, setCorFonteMd] = useState("#facc15");
  const [grifoMd, setGrifoMd] = useState(CORES_GRIFO[0]);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const [lassoPontos, setLassoPontos] = useState([]);

  const [criandoConector, setCriandoConector] = useState(null);
  const [ancoraHover, setAncoraHover] = useState(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [isErasingPaint, setIsErasingPaint] = useState(false);
  const [corCaneta, setCorCaneta] = useState("#ffffff");
  const [raioBorracha, setRaioBorracha] = useState(18);
  const [cursorBorrachaPos, setCursorBorrachaPos] = useState({
    visivel: false,
    x: 0,
    y: 0,
  });
  const [isLassoing, setIsLassoing] = useState(false);

  const [arrastandoId, setArrastandoId] = useState(null);
  const [idsMovidosNoArraste, setIdsMovidosNoArraste] = useState([]);
  const [offsetElemento, setOffsetElemento] = useState({ x: 0, y: 0 });
  const [handleRedimensionamento, setHandleRedimensionamento] = useState(null);
  const [dimensoesIniciais, setDimensoesIniciais] = useState(null);

  const [exportConfig, setExportConfig] = useState({
    area: "visivel",
    fundo: "escuro",
    resolucao: "1x",
  });

  const containerRef = useRef(null);
  const editorMdRef = useRef(null);
  const ignorarInputMdRef = useRef(false);
  const ultimoCliqueSelecaoRef = useRef({ id: null, tempo: 0 });

  const conectorSelecionado = conectores.find((c) => c.id === conectorSelecionadoId);

  const selecionarCampanha = (id) => {
    setCampanhaAtivaId(id);
    setElementosSelecionadosIds([]);
    setElementoSelecionadoId(null);
    setConectorSelecionadoId(null);
    setEditandoTextoId(null);
    setMenuFlutuanteMd({ visivel: false, top: 0, left: 0 });
    ultimoCliqueSelecaoRef.current = { id: null, tempo: 0 };
    if (typeof onSelecionarCampanha === "function") {
      onSelecionarCampanha(id);
    }
  };

  const toggleFavorita = (e, id) => {
    e.stopPropagation();
    setCampanhasInternas((prev) =>
      prev.map((c) => (c.id === id ? { ...c, favorita: !c.favorita } : c))
    );
  };

  const campanhasFiltradas = campanhas.filter((c) =>
    c.nome.toLowerCase().includes(buscaCampanha.toLowerCase())
  );
  const favoritadas = campanhasFiltradas.filter((c) => c.favorita);
  const outras = campanhasFiltradas.filter((c) => !c.favorita);

  const obterTamanhoGrid = () => {
    if (tipoGrid === "dots-light") return 22;
    if (tipoGrid === "dots-small") return 11;
    return 1;
  };

  const snapNoGridX = (val) => {
    const g = obterTamanhoGrid();
    return g === 1 ? val : Math.round((val - 11) / g) * g + 11;
  };

  const snapNoGridY = (val, tipoElemento = "") => {
    const g = obterTamanhoGrid();
    if (g === 1) return val;
    const offsetExtra = tipoElemento === "quadro" ? -4 : 0;
    return Math.round((val - 11 - offsetExtra) / g) * g + 11 + offsetExtra;
  };

  const snapDimensao = (dim) => {
    const g = obterTamanhoGrid();
    return g === 1 ? dim : Math.round(dim / g) * g;
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName || "";
      const editavel = Boolean(document.activeElement?.isContentEditable);
      if (tag === "TEXTAREA" || tag === "INPUT" || editavel) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        if (elementosSelecionadosIds.length > 0) {
          setElementos((prev) =>
            prev.filter((el) => !elementosSelecionadosIds.includes(el.id))
          );
          setConectores((prev) =>
            prev.filter(
              (c) =>
                !elementosSelecionadosIds.includes(c.origemElementoId) &&
                !elementosSelecionadosIds.includes(c.alvoElementoId)
            )
          );
          setElementosSelecionadosIds([]);
          setElementoSelecionadoId(null);
          setEditandoTextoId(null);
        } else if (conectorSelecionadoId !== null) {
          setConectores((prev) => prev.filter((c) => c.id !== conectorSelecionadoId));
          setConectorSelecionadoId(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [elementosSelecionadosIds, conectorSelecionadoId, setElementos, setConectores]);

  useEffect(() => {
    if (!editandoTextoId || !editorMdRef.current) {
      setMenuFlutuanteMd({ visivel: false, top: 0, left: 0 });
      setSubmenuMd(null);
      return;
    }
    const alvo = elementos.find((el) => el.id === editandoTextoId);
    if (!alvo) return;
    ignorarInputMdRef.current = true;
    editorMdRef.current.innerHTML = conteudoParaHtml(alvo.conteudo || "");
    ignorarInputMdRef.current = false;

    requestAnimationFrame(() => {
      if (!editorMdRef.current) return;
      editorMdRef.current.focus();
      try {
        document.execCommand("defaultParagraphSeparator", false, "p");
        document.execCommand("styleWithCSS", false, false);
      } catch (_) {}
      const range = document.createRange();
      range.selectNodeContents(editorMdRef.current);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    });
  }, [editandoTextoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const atualizarMenuFlutuanteMd = useCallback(() => {
    if (!editandoTextoId || !editorMdRef.current) {
      setMenuFlutuanteMd((p) => (p.visivel ? { ...p, visivel: false } : p));
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setMenuFlutuanteMd((p) => (p.visivel ? { ...p, visivel: false } : p));
      return;
    }
    const range = sel.getRangeAt(0);
    if (!editorMdRef.current.contains(range.commonAncestorContainer)) {
      setMenuFlutuanteMd((p) => (p.visivel ? { ...p, visivel: false } : p));
      return;
    }
    const rect = range.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const menuW = 360;
    const menuH = 36;
    const left = Math.max(
      12,
      Math.min(rect.left + rect.width / 2 - menuW / 2, window.innerWidth - menuW - 12)
    );
    const topAcima = rect.top - menuH - 10;
    const top =
      topAcima >= 12 ? topAcima : Math.min(window.innerHeight - menuH - 12, rect.bottom + 10);

    setMenuFlutuanteMd({ visivel: true, top, left });
  }, [editandoTextoId]);

  useEffect(() => {
    document.addEventListener("selectionchange", atualizarMenuFlutuanteMd);
    return () => document.removeEventListener("selectionchange", atualizarMenuFlutuanteMd);
  }, [atualizarMenuFlutuanteMd]);

  const salvarEdicaoMarkdown = (elId) => {
    if (!editorMdRef.current) return;
    const mdAtualizado = htmlParaConteudo(editorMdRef.current);
    setElementos((prev) =>
      prev.map((el) => (el.id === elId ? { ...el, conteudo: mdAtualizado } : el))
    );
    setEditandoTextoId(null);
    setMenuFlutuanteMd({ visivel: false, top: 0, left: 0 });
    setSubmenuMd(null);
  };

  const aplicarMutacaoMarkdown = (elId, mutadora) => {
    const root = editorMdRef.current;
    if (!root) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    if (!root.contains(range.commonAncestorContainer)) return;

    ignorarInputMdRef.current = true;
    mutadora(root, range);
    ignorarInputMdRef.current = false;

    const mdNovo = htmlParaConteudo(root);
    setElementos((prev) =>
      prev.map((el) => (el.id === elId ? { ...el, conteudo: mdNovo } : el))
    );
    setSubmenuMd(null);
  };

  const aplicarComandoMd = (elId, comando, valor = null) => {
    if (!editorMdRef.current) return;
    editorMdRef.current.focus();
    ignorarInputMdRef.current = true;
    try {
      document.execCommand("styleWithCSS", false, false);
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch (_) {}
    document.execCommand(comando, false, valor);
    ignorarInputMdRef.current = false;

    const mdNovo = htmlParaConteudo(editorMdRef.current);
    setElementos((prev) =>
      prev.map((el) => (el.id === elId ? { ...el, conteudo: mdNovo } : el))
    );
  };

  const adicionarElemento = (tipo, propsCustomizadas = {}) => {
    const idUnico = Date.now() + Math.floor(Math.random() * 1000);
    const px =
      propsCustomizadas.x !== undefined
        ? snapNoGridX(propsCustomizadas.x)
        : snapNoGridX(140);
    const py =
      propsCustomizadas.y !== undefined
        ? snapNoGridY(propsCustomizadas.y, tipo)
        : snapNoGridY(120, tipo);

    const novo = {
      id: idUnico,
      tipo,
      x: px,
      y: py,
      largura:
        tipo === "quadro"
          ? 352
          : tipo === "post-it"
          ? 210
          : tipo === "embed"
          ? 300
          : tipo === "bookmark" || tipo === "livro"
          ? 240
          : 154,
      altura:
        tipo === "quadro"
          ? 198
          : tipo === "post-it"
          ? 148
          : tipo === "embed"
          ? 210
          : tipo === "bookmark" || tipo === "livro"
          ? 138
          : 88,
      conteudo:
        tipo === "post-it"
          ? "Nota Rápida\n\nSelecione um trecho para formatar"
          : tipo === "texto"
          ? "Título\n\nSelecione o texto para formatar"
          : "",
      titulo:
        tipo === "quadro"
          ? "Novo Agrupamento"
          : tipo === "embed"
          ? "Frame / Mídia Externa"
          : undefined,
      urlEmbed: tipo === "embed" ? "" : undefined,
      cor: tipo === "post-it" ? corPostitCustom : corQuadroCustom || "#3b82f6",
      subTipo: tipo === "forma" ? "rect" : undefined,
      ...propsCustomizadas,
      x: px,
      y: py,
    };

    setElementos((prev) => [...prev, novo]);
    setElementosSelecionadosIds([novo.id]);
    setElementoSelecionadoId(novo.id);
    setConectorSelecionadoId(null);
    setModoConectorAtivo(false);
    setMenuAberto(null);
    setPendenteAoClicarFora(null);
    setFerramentaAtiva("select");
  };

  const atualizarPropriedadeElemento = (id, propriedades) => {
    setElementos((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...propriedades } : el))
    );
  };

  const atualizarPropriedadeConector = (id, propriedades) => {
    setConectores((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...propriedades } : c))
    );
  };

  const handleAncoraMouseDown = (e, elemento, ancora) => {
    e.stopPropagation();
    e.preventDefault();
    setHandleRedimensionamento(null);
    setArrastandoId(null);
    setConectorSelecionadoId(null);
    setElementosSelecionadosIds([elemento.id]);
    setElementoSelecionadoId(elemento.id);
    setCriandoConector({
      origemElementoId: elemento.id,
      origemAncoraIndex: ancora.index,
      startX: ancora.x,
      startY: ancora.y,
      atualX: ancora.x,
      atualY: ancora.y,
      alvoElementoId: null,
      alvoAncoraIndex: null,
      tipoRota: "cotovelo",
      elbowPonta: "seta",
      elbowEspessura: "3",
      elbowEstilo: "solido",
      cor: elemento.cor || "#3b82f6",
    });
  };

  const iniciarArrasteComAgrupamento = (idPrincipal, mouseX, mouseY) => {
    const elPrincipal = elementos.find((el) => el.id === idPrincipal);
    if (!elPrincipal) return;

    const baseIds = elementosSelecionadosIds.includes(idPrincipal)
      ? [...elementosSelecionadosIds]
      : [idPrincipal];

    const extrasDoQuadro = [];
    baseIds.forEach((selId) => {
      const candidatoQuadro = elementos.find((item) => item.id === selId);
      if (candidatoQuadro && candidatoQuadro.tipo === "quadro") {
        elementos.forEach((outro) => {
          if (
            elementoEstaContidoNoQuadro(outro, candidatoQuadro) &&
            !baseIds.includes(outro.id) &&
            !extrasDoQuadro.includes(outro.id)
          ) {
            extrasDoQuadro.push(outro.id);
          }
        });
      }
    });

    setArrastandoId(idPrincipal);
    setIdsMovidosNoArraste([...baseIds, ...extrasDoQuadro]);
    setOffsetElemento({
      x: mouseX - pan.x - elPrincipal.x,
      y: mouseY - pan.y - elPrincipal.y,
    });
  };

  const handleCanvasMouseDown = (e) => {
    const clicouEmPopOver = e.target.closest("[data-popover-menu]");
    if (
      e.target.closest("button") ||
      e.target.closest("input") ||
      e.target.closest("select") ||
      e.target.closest("textarea") ||
      e.target.closest("iframe") ||
      clicouEmPopOver
    ) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const xCanvas = Math.round(e.clientX - rect.left - pan.x);
    const yCanvas = Math.round(e.clientY - rect.top - pan.y);

    if (pendenteAoClicarFora) {
      const { tipo, cor } = pendenteAoClicarFora;
      adicionarElemento(tipo, { cor, x: xCanvas, y: yCanvas });
      return;
    }

    if (menuAberto) {
      setMenuAberto(null);
    }

    if (ferramentaAtiva === "pen") {
      setIsDrawing(true);
      setLinhas((prev) => [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          pontos: [{ x: xCanvas, y: yCanvas }],
          cor: corCaneta,
          espessura: 3,
        },
      ]);
      return;
    }

    if (ferramentaAtiva === "eraser") {
      setIsErasingPaint(true);
      setBorrachas((prev) => [
        ...prev,
        {
          id: Date.now() + Math.floor(Math.random() * 1000),
          pontos: [{ x: xCanvas, y: yCanvas }],
          raio: raioBorracha,
        },
      ]);
      return;
    }

    if (ferramentaAtiva === "lasso") {
      setIsLassoing(true);
      setLassoPontos([{ x: xCanvas, y: yCanvas }]);
      return;
    }

    if (ferramentaAtiva === "hand") {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (ferramentaAtiva === "select") {
      const clicouNumElemento = e.target.closest("[data-element-id]");
      if (!clicouNumElemento) {
        if (editandoTextoId) {
          salvarEdicaoMarkdown(editandoTextoId);
        }
        setElementosSelecionadosIds([]);
        setElementoSelecionadoId(null);
        setConectorSelecionadoId(null);
        ultimoCliqueSelecaoRef.current = { id: null, tempo: 0 };
      } else if (elementosSelecionadosIds.length > 0 && !editandoTextoId) {
        iniciarArrasteComAgrupamento(
          elementosSelecionadosIds[0],
          e.clientX,
          e.clientY
        );
      }
    }
  };

  const handleResizeMouseDown = (e, elId, handleType) => {
    if (editandoTextoId === elId) return;
    e.stopPropagation();
    e.preventDefault();
    setArrastandoId(null);
    const el = elementos.find((item) => item.id === elId);
    if (!el) return;
    setHandleRedimensionamento(handleType);
    setDimensoesIniciais({
      x: el.x,
      y: el.y,
      largura: el.largura,
      altura: el.altura,
      mouseX: e.clientX,
      mouseY: e.clientY,
    });
  };

  const handleElementMouseDown = (e, id) => {
    if (
      ferramentaAtiva === "hand" ||
      ferramentaAtiva === "pen" ||
      ferramentaAtiva === "eraser" ||
      ferramentaAtiva === "lasso"
    ) {
      return;
    }
    if (e.target.closest("[data-resize-handle]")) return;
    if (e.target.closest("[data-anchor-point]")) return;
    if (editandoTextoId === id && e.target.closest("[contenteditable='true']")) {
      e.stopPropagation();
      return;
    }

    e.stopPropagation();
    setConectorSelecionadoId(null);

    if (editandoTextoId && editandoTextoId !== id) {
      salvarEdicaoMarkdown(editandoTextoId);
    }
    if (editandoTextoId === id) return;

    const jaEstavaSelecionado =
      elementosSelecionadosIds.length === 1 && elementosSelecionadosIds[0] === id;
    const elClicado = elementos.find((el) => el.id === id);
    const podeEditarTexto =
      elClicado &&
      (elClicado.tipo === "texto" ||
        elClicado.tipo === "post-it" ||
        elClicado.tipo === "quadro");

    const agora = Date.now();
    const pausaDesdeSelecao = agora - ultimoCliqueSelecaoRef.current.tempo;

    if (
      jaEstavaSelecionado &&
      !e.shiftKey &&
      podeEditarTexto &&
      ultimoCliqueSelecaoRef.current.id === id &&
      pausaDesdeSelecao >= 220
    ) {
      setArrastandoId(null);
      setIdsMovidosNoArraste([]);
      setEditandoTextoId(id);
      ultimoCliqueSelecaoRef.current = { id: null, tempo: 0 };
      return;
    }

    let proximaSelecao = elementosSelecionadosIds;
    if (e.shiftKey) {
      if (elementosSelecionadosIds.includes(id)) {
        proximaSelecao = elementosSelecionadosIds.filter((s) => s !== id);
        setElementosSelecionadosIds(proximaSelecao);
        setElementoSelecionadoId(proximaSelecao[0] || null);
      } else {
        proximaSelecao = [...elementosSelecionadosIds, id];
        setElementosSelecionadosIds(proximaSelecao);
        setElementoSelecionadoId(id);
      }
      ultimoCliqueSelecaoRef.current = { id: null, tempo: 0 };
    } else {
      proximaSelecao = [id];
      setElementosSelecionadosIds(proximaSelecao);
      setElementoSelecionadoId(id);
      ultimoCliqueSelecaoRef.current = { id, tempo: agora };
    }

    if (ferramentaAtiva === "select" && elClicado) {
      const extrasDoQuadro = [];
      if (elClicado.tipo === "quadro") {
        elementos.forEach((outro) => {
          if (
            elementoEstaContidoNoQuadro(outro, elClicado) &&
            !proximaSelecao.includes(outro.id)
          ) {
            extrasDoQuadro.push(outro.id);
          }
        });
      }
      setArrastandoId(id);
      setIdsMovidosNoArraste([...proximaSelecao, ...extrasDoQuadro]);
      setOffsetElemento({
        x: e.clientX - pan.x - elClicado.x,
        y: e.clientY - pan.y - elClicado.y,
      });
    }
  };

  const handleCanvasMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const xCanvas = Math.round(localX - pan.x);
    const yCanvas = Math.round(localY - pan.y);

    if (ferramentaAtiva === "eraser") {
      setCursorBorrachaPos({ visivel: true, x: localX, y: localY });
    } else if (cursorBorrachaPos.visivel) {
      setCursorBorrachaPos((p) => ({ ...p, visivel: false }));
    }

    if (criandoConector) {
      const candidatos = elementos.filter(
        (el) => el.id !== criandoConector.origemElementoId
      );
      const encaixe = encontrarAncoraMaisProxima(candidatos, xCanvas, yCanvas, 28);
      setAncoraHover(encaixe);
      setCriandoConector((prev) =>
        prev
          ? {
              ...prev,
              atualX: encaixe ? encaixe.x : xCanvas,
              atualY: encaixe ? encaixe.y : yCanvas,
              alvoElementoId: encaixe ? encaixe.elementoId : null,
              alvoAncoraIndex: encaixe ? encaixe.ancoraIndex : null,
            }
          : null
      );
      return;
    }

    if (isDrawing && ferramentaAtiva === "pen") {
      setLinhas((prev) => {
        if (!prev.length) return prev;
        const copia = [...prev];
        const atual = { ...copia[copia.length - 1] };
        atual.pontos = [...atual.pontos, { x: xCanvas, y: yCanvas }];
        copia[copia.length - 1] = atual;
        return copia;
      });
      return;
    }

    if (isErasingPaint && ferramentaAtiva === "eraser") {
      setBorrachas((prev) => {
        if (!prev.length) return prev;
        const copia = [...prev];
        const atual = { ...copia[copia.length - 1] };
        atual.pontos = [...atual.pontos, { x: xCanvas, y: yCanvas }];
        copia[copia.length - 1] = atual;
        return copia;
      });
      return;
    }

    if (isLassoing && ferramentaAtiva === "lasso") {
      setLassoPontos((prev) => [...prev, { x: xCanvas, y: yCanvas }]);
      return;
    }

    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
      return;
    }

    if (handleRedimensionamento && dimensoesIniciais && !editandoTextoId) {
      const dx = e.clientX - dimensoesIniciais.mouseX;
      const dy = e.clientY - dimensoesIniciais.mouseY;
      setElementos((prev) =>
        prev.map((el) => {
          if (el.id !== elementoSelecionadoId) return el;
          let vW = dimensoesIniciais.largura;
          let vH = dimensoesIniciais.altura;
          let vX = dimensoesIniciais.x;
          let vY = dimensoesIniciais.y;
          if (handleRedimensionamento.includes("R")) vW = dimensoesIniciais.largura + dx;
          if (handleRedimensionamento.includes("L")) {
            vW = dimensoesIniciais.largura - dx;
            vX = dimensoesIniciais.x + dx;
          }
          if (handleRedimensionamento.includes("B")) vH = dimensoesIniciais.altura + dy;
          if (handleRedimensionamento.includes("T")) {
            vH = dimensoesIniciais.altura - dy;
            vY = dimensoesIniciais.y + dy;
          }
          const minDim = obterTamanhoGrid() === 1 ? 48 : obterTamanhoGrid() * 3;
          return {
            ...el,
            x: snapNoGridX(vX),
            y: snapNoGridY(vY, el.tipo),
            largura: Math.max(minDim, snapDimensao(vW)),
            altura: Math.max(minDim, snapDimensao(vH)),
          };
        })
      );
      return;
    }

    if (arrastandoId !== null && ferramentaAtiva === "select" && !editandoTextoId) {
      const elementoFoco = elementos.find((el) => el.id === arrastandoId);
      if (elementoFoco) {
        const posXDesejada = e.clientX - pan.x - offsetElemento.x;
        const posYDesejada = e.clientY - pan.y - offsetElemento.y;
        const virtualX =
          elementoFoco._virtualX !== undefined
            ? elementoFoco._virtualX + (posXDesejada - elementoFoco.x)
            : posXDesejada;
        const virtualY =
          elementoFoco._virtualY !== undefined
            ? elementoFoco._virtualY + (posYDesejada - elementoFoco.y)
            : posYDesejada;
        const xSnap = snapNoGridX(virtualX);
        const ySnap = snapNoGridY(virtualY, elementoFoco.tipo);
        const deltaSnapX = xSnap - elementoFoco.x;
        const deltaSnapY = ySnap - elementoFoco.y;
        if (deltaSnapX !== 0 || deltaSnapY !== 0) {
          setElementos((prev) =>
            prev.map((el) => {
              if (!idsMovidosNoArraste.includes(el.id)) return el;
              if (el.id === arrastandoId) {
                return {
                  ...el,
                  x: el.x + deltaSnapX,
                  y: el.y + deltaSnapY,
                  _virtualX: virtualX,
                  _virtualY: virtualY,
                };
              }
              return { ...el, x: el.x + deltaSnapX, y: el.y + deltaSnapY };
            })
          );
        }
      }
    }
  };

  const handleCanvasMouseUp = () => {
    if (criandoConector) {
      const novoConector = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        origemElementoId: criandoConector.origemElementoId,
        origemAncoraIndex: criandoConector.origemAncoraIndex,
        alvoElementoId: criandoConector.alvoElementoId,
        alvoAncoraIndex: criandoConector.alvoAncoraIndex,
        x1: criandoConector.startX,
        y1: criandoConector.startY,
        x2: criandoConector.atualX,
        y2: criandoConector.atualY,
        tipoRota: criandoConector.tipoRota,
        elbowPonta: criandoConector.elbowPonta,
        elbowEspessura: criandoConector.elbowEspessura,
        elbowEstilo: criandoConector.elbowEstilo,
        cor: criandoConector.cor,
      };
      setConectores((prev) => [...prev, novoConector]);
      setConectorSelecionadoId(novoConector.id);
      setCriandoConector(null);
      setAncoraHover(null);
      setModoConectorAtivo(false);
      return;
    }

    if (isLassoing && ferramentaAtiva === "lasso") {
      const localizados = elementos.filter((el) => elementoNoLasso(el, lassoPontos));
      setElementosSelecionadosIds(localizados.map((el) => el.id));
      setElementoSelecionadoId(localizados[0]?.id || null);
      setLassoPontos([]);
      setIsLassoing(false);
    }

    setElementos((prev) =>
      prev.map((el) => {
        const limpo = { ...el };
        delete limpo._virtualX;
        delete limpo._virtualY;
        limpo.x = snapNoGridX(limpo.x);
        limpo.y = snapNoGridY(limpo.y, limpo.tipo);
        limpo.largura = snapDimensao(limpo.largura);
        limpo.altura = snapDimensao(limpo.altura);
        return limpo;
      })
    );

    setArrastandoId(null);
    setIdsMovidosNoArraste([]);
    setIsPanning(false);
    setIsDrawing(false);
    setIsErasingPaint(false);
    setHandleRedimensionamento(null);
    setDimensoesIniciais(null);
  };

  const resolverCoordenadasConector = (con) => {
    let p1 = { x: con.x1, y: con.y1 };
    let p2 = { x: con.x2, y: con.y2 };
    if (con.origemElementoId) {
      const elOrigem = elementos.find((e) => e.id === con.origemElementoId);
      if (elOrigem) {
        const anc = obterPontosAncoraElemento(elOrigem);
        p1 = anc.find((a) => a.index === con.origemAncoraIndex) || anc[3];
      }
    }
    if (con.alvoElementoId) {
      const elAlvo = elementos.find((e) => e.id === con.alvoElementoId);
      if (elAlvo) {
        const anc = obterPontosAncoraElemento(elAlvo);
        p2 = anc.find((a) => a.index === con.alvoAncoraIndex) || anc[7];
      }
    }
    return { p1, p2 };
  };

  const montarPathConector = (p1, p2, tipoRota = "cotovelo") => {
    if (tipoRota === "direto") return `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
    if (tipoRota === "curvo") {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      return `M ${p1.x} ${p1.y} C ${p1.x + dx * 0.5} ${p1.y + dy * 0.1}, ${
        p1.x + dx * 0.5
      } ${p2.y - dy * 0.1}, ${p2.x} ${p2.y}`;
    }
    const midX = Math.round((p1.x + p2.x) / 2);
    return `M ${p1.x} ${p1.y} L ${midX} ${p1.y} L ${midX} ${p2.y} L ${p2.x} ${p2.y}`;
  };

  const montarPathPontos = (pontos = []) => {
    if (!pontos.length) return "";
    if (pontos.length === 1) {
      const p = pontos[0];
      return `M ${p.x} ${p.y} L ${p.x + 0.1} ${p.y + 0.1}`;
    }
    return pontos.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  };

  const exportarPNGReal = () => {
    const containerEl = containerRef.current;
    if (!containerEl) return;
    const cRect = containerEl.getBoundingClientRect();
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(400, Math.round(cRect.width));
    canvas.height = Math.max(300, Math.round(cRect.height));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = exportConfig.fundo === "branco" ? "#ffffff" : "#0a0902";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(pan.x, pan.y);

    elementos.forEach((el) => {
      if (el.tipo === "post-it") {
        ctx.fillStyle = el.cor || "#fffbbf";
        ctx.fillRect(el.x, el.y, el.largura, el.altura);
      } else {
        ctx.strokeStyle = el.cor || "#3b82f6";
        ctx.lineWidth = 2;
        ctx.strokeRect(el.x, el.y, el.largura, el.altura);
      }
    });

    linhas.forEach((linha) => {
      if (!linha.pontos || linha.pontos.length < 2) return;
      ctx.strokeStyle = linha.cor || "#ffffff";
      ctx.lineWidth = linha.espessura || 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      linha.pontos.forEach((p, idx) =>
        idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)
      );
      ctx.stroke();
    });

    ctx.restore();
    const link = document.createElement("a");
    link.download = `anotacao-campanha-${campanhaAtivaId}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setMenuAberto(null);
  };

  return (
    <div
      className={`${styles.canvasContainer} ${
        modoJogo ? styles.canvasModoJogo : ""
      }`}
    >
      {!modoJogo && (
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSearchWrapper}>
            <Search size={13} className={styles.sidebarSearchIcon} />
            <input
              type="text"
              className={styles.sidebarSearchInput}
              placeholder="Buscar campanha..."
              value={buscaCampanha}
              onChange={(e) => setBuscaCampanha(e.target.value)}
            />
            {buscaCampanha && (
              <button
                type="button"
                className={styles.sidebarSearchClear}
                onClick={() => setBuscaCampanha("")}
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.sidebarList}>
            {favoritadas.length > 0 && (
              <div className={styles.sidebarSection}>
                <div className={styles.sidebarSectionLabel}>
                  <Star size={10} /> Favoritas
                </div>
                {favoritadas.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => selecionarCampanha(c.id)}
                    className={`${styles.sidebarItem} ${
                      c.id === campanhaAtivaId ? styles.sidebarItemActive : ""
                    }`}
                  >
                    <span
                      className={styles.sidebarItemDot}
                      style={{ backgroundColor: c.cor }}
                    />
                    <span className={styles.sidebarItemName}>{c.nome}</span>
                    <button
                      type="button"
                      className={styles.sidebarItemBtn}
                      onClick={(e) => toggleFavorita(e, c.id)}
                      title="Desfavoritar"
                    >
                      <Star size={11} fill={c.cor} stroke={c.cor} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.sidebarSection}>
              {favoritadas.length > 0 && (
                <div className={styles.sidebarSectionLabel}>
                  <Clock size={10} /> Campanhas
                </div>
              )}
              {outras.length === 0 && favoritadas.length === 0 && (
                <div className={styles.sidebarEmpty}>
                  <FolderOpen size={26} />
                  <span>Nenhuma campanha encontrada</span>
                </div>
              )}
              {outras.map((c) => (
                <div
                  key={c.id}
                  onClick={() => selecionarCampanha(c.id)}
                  className={`${styles.sidebarItem} ${
                    c.id === campanhaAtivaId ? styles.sidebarItemActive : ""
                  }`}
                >
                  <span
                    className={styles.sidebarItemDot}
                    style={{ backgroundColor: c.cor }}
                  />
                  <span className={styles.sidebarItemName}>{c.nome}</span>
                  <button
                    type="button"
                    className={styles.sidebarItemBtn}
                    onClick={(e) => toggleFavorita(e, c.id)}
                    title="Favoritar"
                  >
                    <Star size={11} fill="none" stroke={c.cor} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}

      <div
        id="canvas-container"
        ref={containerRef}
        tabIndex={-1}
        className={`${styles.canvasContainer} ${
          pendenteAoClicarFora
            ? styles.cursorAddPending
            : modoConectorAtivo
            ? styles.cursorConnector
            : ferramentaAtiva === "hand"
            ? isPanning
              ? styles.cursorPanning
              : styles.cursorHand
            : ferramentaAtiva === "eraser"
            ? styles.cursorEraserHidden
            : ferramentaAtiva === "pen"
            ? styles.cursorPen
            : styles.cursorSelect
        }`}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={() =>
          setCursorBorrachaPos((p) => ({ ...p, visivel: false }))
        }
      >
        {tipoGrid !== "none" && (
          <div
            id="canvas-grid"
            className={
              tipoGrid === "dots-small"
                ? styles.canvasGridSmall
                : styles.canvasDotGrid
            }
            style={{ backgroundPosition: `${pan.x}px ${pan.y}px` }}
          />
        )}

        {ferramentaAtiva === "eraser" && cursorBorrachaPos.visivel && (
          <div
            className={styles.eraserCursorRing}
            style={{
              left: `${cursorBorrachaPos.x}px`,
              top: `${cursorBorrachaPos.y}px`,
              width: `${raioBorracha * 2}px`,
              height: `${raioBorracha * 2}px`,
            }}
          />
        )}

        {pendenteAoClicarFora && (
          <div className={styles.bannerPendente}>
            Clique em qualquer ponto do canvas para adicionar{" "}
            <strong>
              {pendenteAoClicarFora.tipo === "post-it" ? "Post-it" : "Agrupamento"}
            </strong>
          </div>
        )}

        {editandoTextoId && menuFlutuanteMd.visivel && (
          <div
            className={styles.menuFlutuanteMd}
            style={{
              top: `${menuFlutuanteMd.top}px`,
              left: `${menuFlutuanteMd.left}px`,
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {NIVEIS_MD.map((niv) => (
              <button
                key={niv.tag}
                type="button"
                onClick={() =>
                  aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                    modificarTamanhoSelecao(r, rng, niv)
                  )
                }
              >
                {niv.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                  modificarTamanhoSelecao(r, rng, null)
                )
              }
            >
              P
            </button>
            <button
              type="button"
              onClick={() => aplicarComandoMd(editandoTextoId, "bold")}
            >
              <Bold size={13} />
            </button>
            <button
              type="button"
              onClick={() => aplicarComandoMd(editandoTextoId, "italic")}
            >
              <Italic size={13} />
            </button>
            <button
              type="button"
              onClick={() => aplicarComandoMd(editandoTextoId, "underline")}
            >
              <Underline size={13} />
            </button>
            <button
              type="button"
              onClick={() => aplicarComandoMd(editandoTextoId, "strikeThrough")}
            >
              <Strikethrough size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                setSubmenuMd((s) => (s === "grifo" ? null : "grifo"))
              }
            >
              <Highlighter size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                setSubmenuMd((s) => (s === "cor" ? null : "cor"))
              }
            >
              <Palette size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                aplicarComandoMd(editandoTextoId, "insertUnorderedList")
              }
            >
              <List size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                aplicarComandoMd(editandoTextoId, "formatBlock", "BLOCKQUOTE")
              }
            >
              <Quote size={13} />
            </button>
            <button
              type="button"
              onClick={() =>
                aplicarComandoMd(editandoTextoId, "formatBlock", "PRE")
              }
            >
              <Code size={13} />
            </button>

            {submenuMd === "grifo" && (
              <div className={styles.submenuMd}>
                {CORES_GRIFO.map((g) => (
                  <button
                    key={g.chave}
                    type="button"
                    style={{ backgroundColor: g.bg }}
                    className={styles.swatchMini}
                    onClick={() => {
                      setGrifoMd(g);
                      aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                        aplicarGrifoNaSelecao(r, rng, g)
                      );
                    }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() =>
                    aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                      aplicarGrifoNaSelecao(r, rng, null)
                    )
                  }
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            )}

            {submenuMd === "cor" && (
              <div className={styles.submenuMd}>
                {CORES_TEXTO.map((c) => (
                  <button
                    key={c.nome}
                    type="button"
                    style={{ backgroundColor: c.valor }}
                    className={styles.swatchMini}
                    onClick={() => {
                      setCorFonteMd(c.valor);
                      aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                        aplicarCorNaSelecao(r, rng, c.valor)
                      );
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={corFonteMd}
                  onChange={(e) => {
                    setCorFonteMd(e.target.value);
                    aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                      aplicarCorNaSelecao(r, rng, e.target.value)
                    );
                  }}
                  className={styles.colorMiniInput}
                />
                <button
                  type="button"
                  onClick={() =>
                    aplicarMutacaoMarkdown(editandoTextoId, (r, rng) =>
                      aplicarCorNaSelecao(r, rng, null)
                    )
                  }
                >
                  <RotateCcw size={12} />
                </button>
              </div>
            )}
          </div>
        )}

        <div
          className={styles.toolbarSidebar}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => adicionarElemento("texto")}
            className={styles.sidebarButton}
            title="Texto"
          >
            <Type size={18} />
          </button>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "postit" ? null : "postit")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "postit" || pendenteAoClicarFora?.tipo === "post-it"
                  ? styles.sidebarButtonActive
                  : ""
              }`}
              title="Post-it"
            >
              <FileText size={18} />
            </button>
            {menuAberto === "postit" && (
              <div className={styles.shapesPopover} data-popover-menu="true">
                <h4 className={styles.menuSectionHeader}>
                  Escolha a cor e clique fora
                </h4>
                <div className={styles.gridPaleta}>
                  {PRESETS_POSTIT.map((cor) => (
                    <button
                      type="button"
                      key={cor}
                      onClick={() => {
                        setCorPostitCustom(cor);
                        setPendenteAoClicarFora({ tipo: "post-it", cor });
                      }}
                      className={`${styles.colorCircleButton} ${
                        corPostitCustom === cor ? styles.swatchAtiva : ""
                      }`}
                      style={{ backgroundColor: cor }}
                    />
                  ))}
                  <label
                    className={`${styles.colorCircleButton} ${styles.customColorSwatch}`}
                    style={{ backgroundColor: corPostitCustom }}
                    title="Cor personalizada"
                  >
                    <input
                      type="color"
                      value={corPostitCustom}
                      onChange={(e) => {
                        const novaCor = e.target.value;
                        setCorPostitCustom(novaCor);
                        setPendenteAoClicarFora({
                          tipo: "post-it",
                          cor: novaCor,
                        });
                      }}
                      className={styles.hiddenColorInput}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "quadro" ? null : "quadro")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "quadro" || pendenteAoClicarFora?.tipo === "quadro"
                  ? styles.sidebarButtonActive
                  : ""
              }`}
              title="Agrupamento"
            >
              <Group size={18} />
            </button>
            {menuAberto === "quadro" && (
              <div className={styles.shapesPopover} data-popover-menu="true">
                <h4 className={styles.menuSectionHeader}>
                  Escolha a cor e clique fora
                </h4>
                <div className={styles.gridPaleta}>
                  {PRESETS_ELEMENTOS.map((cor) => (
                    <button
                      type="button"
                      key={cor}
                      onClick={() => {
                        setCorQuadroCustom(cor);
                        setPendenteAoClicarFora({ tipo: "quadro", cor });
                      }}
                      className={`${styles.colorCircleButton} ${
                        corQuadroCustom === cor ? styles.swatchAtiva : ""
                      }`}
                      style={{ backgroundColor: cor }}
                    />
                  ))}
                  <label
                    className={`${styles.colorCircleButton} ${styles.customColorSwatch}`}
                    style={{ backgroundColor: corQuadroCustom }}
                    title="Cor personalizada"
                  >
                    <input
                      type="color"
                      value={corQuadroCustom}
                      onChange={(e) => {
                        const novaCor = e.target.value;
                        setCorQuadroCustom(novaCor);
                        setPendenteAoClicarFora({
                          tipo: "quadro",
                          cor: novaCor,
                        });
                      }}
                      className={styles.hiddenColorInput}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "formas" ? null : "formas")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "formas" || modoConectorAtivo
                  ? styles.sidebarButtonActive
                  : ""
              }`}
              title="Formas e Conectores"
            >
              <Square size={18} />
            </button>
            {menuAberto === "formas" && (
              <div className={styles.shapesPopover} data-popover-menu="true">
                <h4 className={styles.menuSectionHeader}>Formas</h4>
                <div className={styles.shapeGrid}>
                  <button
                    type="button"
                    onClick={() =>
                      adicionarElemento("forma", { subTipo: "rect" })
                    }
                    className={styles.shapeGridButton}
                  >
                    <div className={styles.menuShapeIcon} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adicionarElemento("forma", { subTipo: "rounded-full" })
                    }
                    className={styles.shapeGridButton}
                  >
                    <div
                      className={styles.menuShapeIcon}
                      style={{ borderRadius: "50%" }}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adicionarElemento("forma", { subTipo: "diamond" })
                    }
                    className={styles.shapeGridButton}
                  >
                    <div
                      className={`${styles.menuShapeIcon} ${styles.shapeDiamond}`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      adicionarElemento("forma", { subTipo: "triangle" })
                    }
                    className={styles.shapeGridButton}
                  >
                    <div
                      className={`${styles.menuShapeIcon} ${styles.shapeTriangle}`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModoConectorAtivo((v) => !v);
                    setFerramentaAtiva("select");
                    setMenuAberto(null);
                  }}
                  className={`${styles.connectorToggleBtn} ${
                    modoConectorAtivo ? styles.connectorToggleActive : ""
                  }`}
                >
                  <CornerDownRight size={14} />
                  <span>
                    {modoConectorAtivo
                      ? "Conectores Ativos"
                      : "Ativar Conectores"}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "midia" ? null : "midia")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "midia" ? styles.sidebarButtonActive : ""
              }`}
              title="Embed e Bookmark"
            >
              <Layers size={18} />
            </button>
            {menuAberto === "midia" && (
              <div
                className={styles.shapesPopover}
                data-popover-menu="true"
                style={{ width: "220px" }}
              >
                <button
                  type="button"
                  onClick={() => adicionarElemento("embed")}
                  className={styles.menuActionRow}
                >
                  <Link2 size={14} style={{ color: "#3b82f6" }} />
                  <span>Site / Vídeo Embed</span>
                </button>
                <h4
                  className={styles.menuSectionHeader}
                  style={{ marginTop: "8px" }}
                >
                  Bookmark (PDF)
                </h4>
                <div className={styles.subListCompact}>
                  {pdfsCompendio.map((pdf) => (
                    <button
                      key={pdf.id}
                      type="button"
                      onClick={() =>
                        adicionarElemento("bookmark", {
                          titulo: pdf.titulo,
                          arquivoPdf: pdf.arquivo,
                          paginaPdf: pdf.pagina,
                          resumoPdf: pdf.resumo,
                          cor: "#10b981",
                        })
                      }
                      className={styles.subListBtn}
                    >
                      <BookMarked size={13} style={{ color: "#10b981" }} />
                      <span>{pdf.titulo}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "recursos" ? null : "recursos")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "recursos" ? styles.sidebarButtonActive : ""
              }`}
              title="Livro / Wiki"
            >
              <BookOpen size={18} />
            </button>
            {menuAberto === "recursos" && (
              <div
                className={styles.shapesPopover}
                data-popover-menu="true"
                style={{ width: "220px" }}
              >
                <h4 className={styles.menuSectionHeader}>Entidades da Wiki</h4>
                <div className={styles.subListCompact}>
                  {entidadesWiki.map((ent) => (
                    <button
                      key={ent.id}
                      type="button"
                      onClick={() =>
                        adicionarElemento("livro", {
                          titulo: ent.nome,
                          tipoEntidade: ent.tipo,
                          resumoEntidade: ent.resumo,
                          cor: "#f59e0b",
                        })
                      }
                      className={styles.subListBtn}
                    >
                      <BookOpen size={13} style={{ color: "#f59e0b" }} />
                      <span>{ent.nome}</span>
                    </button>
                  ))}
                </div>
                {typeof onAbrirBiblioteca === "function" && (
                  <button
                    type="button"
                    className={styles.menuActionRow}
                    style={{ marginTop: "8px" }}
                    onClick={() => {
                      onAbrirBiblioteca();
                      setMenuAberto(null);
                    }}
                  >
                    <BookOpen size={14} />
                    <span>Abrir Biblioteca</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={styles.sidebarDivider} />

          <button
            type="button"
            onClick={() => {
              setFerramentaAtiva("select");
              setModoConectorAtivo(false);
              setMenuAberto(null);
            }}
            className={`${styles.sidebarButton} ${
              ferramentaAtiva === "select" && !modoConectorAtivo
                ? styles.sidebarButtonActive
                : ""
            }`}
            title="Selecionar"
          >
            <MousePointer size={18} />
          </button>

          <button
            type="button"
            onClick={() => {
              setFerramentaAtiva("hand");
              setModoConectorAtivo(false);
              setMenuAberto(null);
            }}
            className={`${styles.sidebarButton} ${
              ferramentaAtiva === "hand" ? styles.sidebarButtonActive : ""
            }`}
            title="Mover tela"
          >
            <Hand size={18} />
          </button>

          <button
            type="button"
            onClick={() => {
              setFerramentaAtiva("lasso");
              setModoConectorAtivo(false);
              setMenuAberto(null);
            }}
            className={`${styles.sidebarButton} ${
              ferramentaAtiva === "lasso" ? styles.sidebarButtonActive : ""
            }`}
            title="Laço"
          >
            <Lasso size={18} />
          </button>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() => {
                setFerramentaAtiva("pen");
                setModoConectorAtivo(false);
                setMenuAberto(menuAberto === "caneta" ? null : "caneta");
              }}
              className={`${styles.sidebarButton} ${
                ferramentaAtiva === "pen" ? styles.sidebarButtonActive : ""
              }`}
              title="Caneta"
            >
              <PenTool size={18} />
            </button>
            {menuAberto === "caneta" && (
              <div className={styles.shapesPopover} data-popover-menu="true">
                <h4 className={styles.menuSectionHeader}>Caneta</h4>
                <div className={styles.gridPaleta}>
                  {PRESETS_CANETA.map((cor) => (
                    <button
                      type="button"
                      key={cor}
                      onClick={() => setCorCaneta(cor)}
                      className={styles.colorCircleButton}
                      style={{ backgroundColor: cor }}
                    />
                  ))}
                  <label
                    className={`${styles.colorCircleButton} ${styles.customColorSwatch}`}
                    style={{ backgroundColor: corCaneta }}
                  >
                    <input
                      type="color"
                      value={corCaneta}
                      onChange={(e) => setCorCaneta(e.target.value)}
                      className={styles.hiddenColorInput}
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() => {
                setFerramentaAtiva("eraser");
                setModoConectorAtivo(false);
                setMenuAberto(menuAberto === "borracha" ? null : "borracha");
              }}
              className={`${styles.sidebarButton} ${
                ferramentaAtiva === "eraser" ? styles.sidebarButtonActive : ""
              }`}
              title="Borracha"
            >
              <Eraser size={18} />
            </button>
            {menuAberto === "borracha" && (
              <div className={styles.shapesPopover} data-popover-menu="true">
                <h4 className={styles.menuSectionHeader}>
                  Tamanho ({raioBorracha}px)
                </h4>
                <input
                  type="range"
                  min={6}
                  max={48}
                  value={raioBorracha}
                  onChange={(e) => setRaioBorracha(Number(e.target.value))}
                  className={styles.eraserRange}
                />
              </div>
            )}
          </div>

          <div className={styles.sidebarDivider} />

          <button
            type="button"
            onClick={() =>
              setMenuAberto(menuAberto === "exportar" ? null : "exportar")
            }
            className={`${styles.sidebarButton} ${
              menuAberto === "exportar" ? styles.sidebarButtonActive : ""
            }`}
            title="Exportar"
          >
            <Download size={18} />
          </button>

          <div className={styles.sidebarButtonContainer}>
            <button
              type="button"
              onClick={() =>
                setMenuAberto(menuAberto === "grid" ? null : "grid")
              }
              className={`${styles.sidebarButton} ${
                menuAberto === "grid" ? styles.sidebarButtonActive : ""
              }`}
              title="Grid"
            >
              <Grid size={18} />
            </button>
            {menuAberto === "grid" && (
              <div
                className={styles.shapesPopover}
                data-popover-menu="true"
                style={{ width: "145px" }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setTipoGrid("dots-light");
                      setMenuAberto(null);
                    }}
                    className={`${styles.shapeGridButton} ${
                      tipoGrid === "dots-light" ? styles.sidebarButtonActive : ""
                    }`}
                    style={{ fontSize: "11px", width: "100%" }}
                  >
                    Padrão (22px)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoGrid("dots-small");
                      setMenuAberto(null);
                    }}
                    className={`${styles.shapeGridButton} ${
                      tipoGrid === "dots-small" ? styles.sidebarButtonActive : ""
                    }`}
                    style={{ fontSize: "11px", width: "100%" }}
                  >
                    Pequeno (11px)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTipoGrid("none");
                      setMenuAberto(null);
                    }}
                    className={`${styles.shapeGridButton} ${
                      tipoGrid === "none" ? styles.sidebarButtonActive : ""
                    }`}
                    style={{ fontSize: "11px", width: "100%" }}
                  >
                    Sem Grid
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {menuAberto === "exportar" && (
          <div
            className={styles.modalExportar}
            data-popover-menu="true"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Exportar quadro</h3>
              <button
                type="button"
                className={styles.sidebarButton}
                style={{ width: "24px", height: "24px" }}
                onClick={() => setMenuAberto(null)}
              >
                <X size={14} />
              </button>
            </div>
            <div className={styles.modalSection}>
              <div className={styles.modalSectionTitle}>Fundo</div>
              <div className={styles.modalOptionGroup}>
                <button
                  type="button"
                  className={`${styles.modalOptionButton} ${
                    exportConfig.fundo === "escuro"
                      ? styles.modalOptionButtonActive
                      : ""
                  }`}
                  onClick={() =>
                    setExportConfig({ ...exportConfig, fundo: "escuro" })
                  }
                >
                  Escuro
                </button>
                <button
                  type="button"
                  className={`${styles.modalOptionButton} ${
                    exportConfig.fundo === "branco"
                      ? styles.modalOptionButtonActive
                      : ""
                  }`}
                  onClick={() =>
                    setExportConfig({ ...exportConfig, fundo: "branco" })
                  }
                >
                  Branco
                </button>
              </div>
            </div>
            <button
              type="button"
              className={styles.btnPrimaryExport}
              onClick={exportarPNGReal}
            >
              Exportar PNG
            </button>
          </div>
        )}

        <div
          id="canvas-board"
          className={styles.canvasBoard}
          style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
        >
          <svg
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "8000px",
              height: "8000px",
              pointerEvents:
                ferramentaAtiva === "lasso" || criandoConector ? "auto" : "none",
              zIndex: 35,
            }}
          >
            <defs>
              {linhas.map((linha) => {
                const borrachasPosteriores = borrachas.filter(
                  (b) => b.id > linha.id
                );
                return (
                  <mask
                    key={`mask-${linha.id}`}
                    id={`paint-mask-${linha.id}`}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="8000"
                    height="8000"
                  >
                    <rect x="0" y="0" width="8000" height="8000" fill="black" />
                    <path
                      d={montarPathPontos(linha.pontos)}
                      fill="none"
                      stroke="white"
                      strokeWidth={linha.espessura}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {borrachasPosteriores.map((borracha) => (
                      <path
                        key={`erase-${borracha.id}`}
                        d={montarPathPontos(borracha.pontos)}
                        fill="none"
                        stroke="black"
                        strokeWidth={(borracha.raio || raioBorracha) * 2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </mask>
                );
              })}

              {conectores.map((con) => (
                <marker
                  key={`marker-${con.id}`}
                  id={`conector-head-${con.id}`}
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={con.cor || "#3b82f6"} />
                </marker>
              ))}
            </defs>

            {conectores.map((con) => {
              const { p1, p2 } = resolverCoordenadasConector(con);
              const selecionado = con.id === conectorSelecionadoId;
              const d = montarPathConector(p1, p2, con.tipoRota || "cotovelo");
              return (
                <g
                  key={con.id}
                  style={{ pointerEvents: "auto", cursor: "pointer" }}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setElementosSelecionadosIds([]);
                    setElementoSelecionadoId(null);
                    setConectorSelecionadoId(con.id);
                  }}
                >
                  <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                  <path
                    d={d}
                    fill="none"
                    stroke={selecionado ? "#f59e0b" : con.cor || "#3b82f6"}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd={
                      con.elbowPonta === "seta"
                        ? `url(#conector-head-${con.id})`
                        : undefined
                    }
                  />
                </g>
              );
            })}

            {criandoConector && (
              <path
                d={montarPathConector(
                  { x: criandoConector.startX, y: criandoConector.startY },
                  { x: criandoConector.atualX, y: criandoConector.atualY },
                  criandoConector.tipoRota
                )}
                fill="none"
                stroke={criandoConector.cor || "#3b82f6"}
                strokeWidth="3"
                strokeDasharray="5,4"
              />
            )}

            {linhas.map((linha) => (
              <path
                key={linha.id}
                d={montarPathPontos(linha.pontos)}
                fill="none"
                stroke={linha.cor}
                strokeWidth={linha.espessura}
                strokeLinecap="round"
                strokeLinejoin="round"
                mask={`url(#paint-mask-${linha.id})`}
              />
            ))}

            {lassoPontos.length > 1 && (
              <polygon
                points={lassoPontos.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="rgba(59, 130, 246, 0.08)"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="4,4"
              />
            )}
          </svg>

          {elementos.map((el) => {
            const elSelected = elementosSelecionadosIds.includes(el.id);
            const isEditingText = editandoTextoId === el.id;
            const zIndexDinamico =
              el.tipo === "quadro" ? (elSelected ? 15 : 10) : elSelected ? 90 : 20;
            const ancoras = obterPontosAncoraElemento(el);
            const mostrarAncoras =
              (modoConectorAtivo || Boolean(criandoConector)) &&
              !isEditingText &&
              !handleRedimensionamento;

            return (
              <div
                key={el.id}
                data-element-id={el.id}
                onMouseDown={(e) => handleElementMouseDown(e, el.id)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  const elAtual = elementos.find((item) => item.id === el.id);
                  const podeEditarTexto =
                    elAtual &&
                    (elAtual.tipo === "texto" ||
                      elAtual.tipo === "post-it" ||
                      elAtual.tipo === "quadro");
                  if (!podeEditarTexto) return;
                  setArrastandoId(null);
                  setIdsMovidosNoArraste([]);
                  setElementosSelecionadosIds([el.id]);
                  setElementoSelecionadoId(el.id);
                  setEditandoTextoId(el.id);
                  ultimoCliqueSelecaoRef.current = { id: null, tempo: 0 };
                }}
                style={{
                  top: el.y,
                  left: el.x,
                  width: el.largura,
                  height: el.altura,
                  zIndex: zIndexDinamico,
                  pointerEvents:
                    ferramentaAtiva === "hand" || ferramentaAtiva === "lasso"
                      ? "none"
                      : "auto",
                }}
                className={`${styles.canvasElement} ${
                  elSelected ? styles.elementSelected : ""
                }`}
              >
                {elSelected &&
                  elementosSelecionadosIds.length === 1 &&
                  !isEditingText &&
                  !modoConectorAtivo && (
                    <>
                      <div
                        data-resize-handle="TL"
                        className={`${styles.handleDot} ${styles.handleTL}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "TL")}
                      />
                      <div
                        data-resize-handle="T"
                        className={`${styles.handleDot} ${styles.handleTC}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "T")}
                      />
                      <div
                        data-resize-handle="TR"
                        className={`${styles.handleDot} ${styles.handleTR}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "TR")}
                      />
                      <div
                        data-resize-handle="R"
                        className={`${styles.handleDot} ${styles.handleMR}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "R")}
                      />
                      <div
                        data-resize-handle="BR"
                        className={`${styles.handleDot} ${styles.handleBR}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "BR")}
                      />
                      <div
                        data-resize-handle="B"
                        className={`${styles.handleDot} ${styles.handleBC}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "B")}
                      />
                      <div
                        data-resize-handle="BL"
                        className={`${styles.handleDot} ${styles.handleBL}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "BL")}
                      />
                      <div
                        data-resize-handle="L"
                        className={`${styles.handleDot} ${styles.handleML}`}
                        onMouseDown={(e) => handleResizeMouseDown(e, el.id, "L")}
                      />
                    </>
                  )}

                {mostrarAncoras &&
                  ancoras.map((anc) => {
                    const isAlvoHover =
                      ancoraHover &&
                      ancoraHover.elementoId === el.id &&
                      ancoraHover.ancoraIndex === anc.index;
                    return (
                      <div
                        key={`anc-${el.id}-${anc.index}`}
                        data-anchor-point={anc.index}
                        className={`${styles.ancoraPonto} ${
                          isAlvoHover ? styles.ancoraPontoAtiva : ""
                        }`}
                        style={{ left: `${anc.x - el.x}px`, top: `${anc.y - el.y}px` }}
                        onMouseDown={(e) => handleAncoraMouseDown(e, el, anc)}
                      />
                    );
                  })}

                {(el.tipo === "texto" || el.tipo === "post-it") && (
                  <div
                    className={
                      el.tipo === "post-it"
                        ? styles.postItCard
                        : styles.textoContainer
                    }
                    style={
                      el.tipo === "post-it"
                        ? { backgroundColor: gerarCorRGBDA(el.cor, 1) }
                        : undefined
                    }
                  >
                    {isEditingText ? (
                      <div
                        ref={editorMdRef}
                        contentEditable
                        suppressContentEditableWarning
                        className={
                          el.tipo === "post-it"
                            ? styles.editorPostItMd
                            : styles.editorTextoMd
                        }
                        onMouseDown={(e) => e.stopPropagation()}
                        onInput={() => {
                          if (ignorarInputMdRef.current || !editorMdRef.current) return;
                          const md = htmlParaConteudo(editorMdRef.current);
                          atualizarPropriedadeElemento(el.id, {
                            conteudo: md,
                          });
                        }}
                      />
                    ) : (
                      <div
                        className={
                          el.tipo === "post-it"
                            ? styles.renderPostItMd
                            : styles.renderTextoMd
                        }
                        dangerouslySetInnerHTML={{
                          __html: conteudoParaHtml(el.conteudo),
                        }}
                      />
                    )}
                  </div>
                )}

                {el.tipo === "quadro" && (
                  <div className={styles.quadroWrapper}>
                    <div
                      className={styles.quadroTitle}
                      style={{
                        backgroundColor: gerarCorRGBDA(el.cor, 0.15),
                        borderColor: el.cor,
                      }}
                    >
                      {isEditingText ? (
                        <input
                          type="text"
                          className={styles.quadroTitleInput}
                          value={el.titulo || ""}
                          onChange={(e) =>
                            atualizarPropriedadeElemento(el.id, {
                              titulo: e.target.value,
                            })
                          }
                          onBlur={() => setEditandoTextoId(null)}
                          autoFocus
                        />
                      ) : (
                        <span>{el.titulo}</span>
                      )}
                    </div>
                    <div
                      className={styles.quadroCard}
                      style={{
                        borderColor: el.cor,
                        backgroundColor: gerarCorRGBDA(el.cor, 0.15),
                      }}
                    />
                  </div>
                )}

                {el.tipo === "embed" && (
                  <div
                    className={styles.embedFrameCard}
                    onMouseDown={(e) => e.stopPropagation()}
                  >
                    <div className={styles.embedHeader}>
                      <Link2 size={13} style={{ color: "#3b82f6" }} />
                      <input
                        type="text"
                        className={styles.embedUrlInput}
                        value={el.urlEmbed || ""}
                        placeholder="URL do site ou vídeo..."
                        onChange={(e) =>
                          atualizarPropriedadeElemento(el.id, {
                            urlEmbed: e.target.value,
                          })
                        }
                      />
                      {el.urlEmbed && (
                        <a
                          href={normalizarUrlEmbed(el.urlEmbed)}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.embedExternalLink}
                        >
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                    {el.urlEmbed ? (
                      <iframe
                        src={normalizarUrlEmbed(el.urlEmbed)}
                        title={el.titulo || "Embed"}
                        className={styles.embedIframe}
                        allowFullScreen
                      />
                    ) : (
                      <div className={styles.embedPlaceholder}>
                        <span>Informe uma URL</span>
                      </div>
                    )}
                  </div>
                )}

                {el.tipo === "bookmark" && (
                  <div className={styles.bookmarkCard}>
                    <div className={styles.bookmarkHeader}>
                      <BookMarked size={14} style={{ color: "#10b981" }} />
                      <span className={styles.bookmarkBadge}>{el.paginaPdf}</span>
                    </div>
                    <strong className={styles.bookmarkTitle}>{el.titulo}</strong>
                    <span className={styles.bookmarkFile}>{el.arquivoPdf}</span>
                  </div>
                )}

                {el.tipo === "livro" && (
                  <div className={styles.wikiCard}>
                    <div className={styles.wikiCardHeader}>
                      <BookOpen size={14} style={{ color: "#f59e0b" }} />
                      <span className={styles.wikiBadge}>{el.tipoEntidade}</span>
                    </div>
                    <strong className={styles.wikiCardTitle}>{el.titulo}</strong>
                    <p className={styles.wikiCardResumo}>{el.resumoEntidade}</p>
                  </div>
                )}

                {el.tipo === "forma" && (
                  <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                  >
                    {(el.subTipo === "rect" || !el.subTipo) && (
                      <rect
                        x="4"
                        y="4"
                        width="92"
                        height="92"
                        rx="4"
                        fill="rgba(30, 41, 59, 0.15)"
                        stroke={el.cor}
                        strokeWidth="2.5"
                      />
                    )}
                    {el.subTipo === "rounded-full" && (
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="rgba(30, 41, 59, 0.15)"
                        stroke={el.cor}
                        strokeWidth="2.5"
                      />
                    )}
                    {el.subTipo === "diamond" && (
                      <polygon
                        points="50,5 95,50 50,95 5,50"
                        fill="rgba(30, 41, 59, 0.15)"
                        stroke={el.cor}
                        strokeWidth="2.5"
                      />
                    )}
                    {el.subTipo === "triangle" && (
                      <polygon
                        points="50,8 8,92 92,92"
                        fill="rgba(30, 41, 59, 0.15)"
                        stroke={el.cor}
                        strokeWidth="2.5"
                      />
                    )}
                  </svg>
                )}

                {elSelected &&
                  elementosSelecionadosIds.length === 1 &&
                  !isEditingText &&
                  el.tipo !== "texto" &&
                  el.tipo !== "embed" &&
                  el.tipo !== "bookmark" &&
                  el.tipo !== "livro" && (
                    <div
                      className={styles.propertyToolbar}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <label
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "12px",
                        }}
                      >
                        Cor:
                        <input
                          type="color"
                          value={el.cor}
                          onChange={(e) =>
                            atualizarPropriedadeElemento(el.id, {
                              cor: e.target.value,
                            })
                          }
                          style={{
                            width: "18px",
                            height: "18px",
                            padding: 0,
                            border: "none",
                            background: "transparent",
                            cursor: "pointer",
                          }}
                        />
                      </label>
                    </div>
                  )}
              </div>
            );
          })}
        </div>

        {conectorSelecionado && (
          <div
            className={styles.propertyToolbar}
            style={{ bottom: "24px", position: "fixed", zIndex: 999 }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={`${styles.propItem} ${
                conectorSelecionado.tipoRota === "cotovelo"
                  ? styles.propItemActiveGreen
                  : ""
              }`}
              onClick={() =>
                atualizarPropriedadeConector(conectorSelecionado.id, {
                  tipoRota: "cotovelo",
                })
              }
            >
              Cotovelo
            </button>
            <button
              type="button"
              className={`${styles.propItem} ${
                conectorSelecionado.tipoRota === "direto"
                  ? styles.propItemActiveGreen
                  : ""
              }`}
              onClick={() =>
                atualizarPropriedadeConector(conectorSelecionado.id, {
                  tipoRota: "direto",
                })
              }
            >
              Direto
            </button>
            <button
              type="button"
              className={`${styles.propItem} ${
                conectorSelecionado.tipoRota === "curvo"
                  ? styles.propItemActiveGreen
                  : ""
              }`}
              onClick={() =>
                atualizarPropriedadeConector(conectorSelecionado.id, {
                  tipoRota: "curvo",
                })
              }
            >
              Curvo
            </button>
            <button
              type="button"
              className={styles.propItem}
              style={{ color: "#ef4444" }}
              onClick={() => {
                setConectores((prev) =>
                  prev.filter((c) => c.id !== conectorSelecionado.id)
                );
                setConectorSelecionadoId(null);
              }}
            >
              Remover
            </button>
          </div>
        )}
      </div>
    </div>
  );
}