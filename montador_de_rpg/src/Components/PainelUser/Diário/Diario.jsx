import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  FileText,
  Plus,
  PenTool,
  Save,
  BookOpen,
  Map,
  Trash2,
  Undo2,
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
import styles from "./styles.Diario.module.css";

const campanhasIniciais = ["A MALDIÇÃO DE OAKVALE", "O TRONO DESPEDAÇADO"];

const paginasIniciais = [
  {
    id: 1,
    campanha: "A MALDIÇÃO DE OAKVALE",
    conteudo:
      "SESSÃO 01: A CHEGADA EM OAKVALE\n\nChegamos à vila ao entardecer. A chuva fina não parou de cair desde que deixamos a capital. O estalajadeiro mencionou que as crianças não entram mais na floresta de giz.",
  },
  {
    id: 2,
    campanha: "A MALDIÇÃO DE OAKVALE",
    conteudo:
      "O RASTRO DO CERVO\n\nEncontrei pegadas que parecem ser feitas de vidro derretido. O ferreiro local disse que isso é sinal de um **Mito Antigo**. Precisamos de *armadilhas de prata*.",
  },
  {
    id: 3,
    campanha: "O TRONO DESPEDAÇADO",
    conteudo:
      "VOTO DO SILÊNCIO TARDIO\n\nJurei perante a Senhora do Lago que não falarei uma palavra inútil até que o usurpador seja destronado. *(Nota: Lembrar de avisar o grupo para não me fazerem perguntas).*",
  },
  {
    id: 4,
    campanha: "O TRONO DESPEDAÇADO",
    conteudo:
      "SIR GARETH, O COVARDE\n\nUm cavaleiro que fugiu da linha de frente. Ele nos deve um favor depois que o encobrimos. Pode ser útil para conseguir suprimentos roubados.",
  },
];

const NIVEIS_MD = [
  { label: "H1", chave: "h1", tag: "H1", size: "3.25rem", family: '"Cinzel", Georgia, serif', weight: "700" },
  { label: "H2", chave: "h2", tag: "H2", size: "2.55rem", family: '"Cinzel", Georgia, serif', weight: "700" },
  { label: "H3", chave: "h3", tag: "H3", size: "2rem", family: '"Crimson Pro", Georgia, serif', weight: "400" },
  { label: "H4", chave: "h4", tag: "H4", size: "1.65rem", family: '"Crimson Pro", Georgia, serif', weight: "400" },
  { label: "H5", chave: "h5", tag: "H5", size: "1.35rem", family: '"Crimson Pro", Georgia, serif', weight: "400" },
];

const MAPA_NIVEIS = {
  h1: NIVEIS_MD[0],
  h2: NIVEIS_MD[1],
  h3: NIVEIS_MD[2],
  h4: NIVEIS_MD[3],
  h5: NIVEIS_MD[4],
};

const TAMANHO_PARAGRAFO = "1.05rem";
const COR_PADRAO_TITULO = "#facc15";

const CORES_TEXTO = [
  { nome: "Amarelo Brilhante", valor: "#facc15" },
  { nome: "Branco (Padrão)", valor: "#ffffff" },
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
  if (v === "amarelo" || v === "yellow" || v === "#facc15" || v === "rgb(250, 204, 21)") {
    return CORES_GRIFO[0];
  }
  if (v === "azul" || v === "blue" || v === "#38bdf8" || v === "rgb(56, 189, 248)") {
    return CORES_GRIFO[1];
  }
  if (v === "verde" || v === "green" || v === "#4ade80" || v === "rgb(74, 222, 128)") {
    return CORES_GRIFO[2];
  }
  if (v === "vermelho" || v === "red" || v === "#f87171" || v === "rgb(248, 113, 113)") {
    return CORES_GRIFO[3];
  }
  return CORES_GRIFO[0];
}

function ehCorBranca(cor = "") {
  const c = String(cor || "").trim().toLowerCase();
  return (
    c === "#fff" ||
    c === "#ffffff" ||
    c === "white" ||
    c === "rgb(255, 255, 255)" ||
    c === "rgba(255, 255, 255, 1)"
  );
}

function sanitizarCorCss(cor = "") {
  const limpa = String(cor || "").trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(limpa)) return limpa;
  if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/.test(limpa)) {
    return limpa;
  }
  if (/^[a-zA-Z]{2,20}$/.test(limpa)) return limpa;
  return "";
}

function extrairTituloDaPagina(md = "") {
  const primeiraLinha = (md || "")
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) =>
      l
        .replace(/^#{1,6}\s*/, "")
        .replace(/==(?:(?!==).)+?==/g, (trecho) => {
          const inner = trecho.slice(2, -2);
          const idx = inner.indexOf(":");
          return idx > -1 && idx < 10 ? inner.slice(idx + 1) : inner;
        })
        .replace(/<[^>]+>/g, "")
        .replace(/[*_`~]/g, "")
        .trim()
    )
    .find(Boolean);

  if (!primeiraLinha) return "Sem título";
  return primeiraLinha.split(/\s+/).slice(0, 6).join(" ");
}

function escaparHtml(texto = "") {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function criarSpanNivel(nivelObj, texto = "") {
  const span = document.createElement("span");
  span.setAttribute("data-nivel", nivelObj.chave);
  span.style.fontSize = nivelObj.size;
  span.style.fontFamily = nivelObj.family;
  span.style.fontWeight = nivelObj.weight;
  span.style.fontVariant = "normal";
  span.style.textTransform = "none";
  span.style.lineHeight = "1.25";
  if (texto) span.textContent = texto;
  return span;
}

function formatarInlineMarkdown(linha = "", ehLinhaTituloNota = false) {
  let html = escaparHtml(linha);

  html = html.replace(/==([^=\n]+?)==/g, (_, mioloRaw) => {
    let corGrifo = CORES_GRIFO[0];
    let textoGrifo = mioloRaw;
    const sepIndex = mioloRaw.indexOf(":");
    if (sepIndex > 0 && sepIndex <= 10) {
      const possivelCor = mioloRaw.slice(0, sepIndex).trim().toLowerCase();
      if (["amarelo", "azul", "verde", "vermelho"].includes(possivelCor)) {
        corGrifo = normalizarCorGrifo(possivelCor);
        textoGrifo = mioloRaw.slice(sepIndex + 1);
      }
    }
    return `<mark data-grifo="${corGrifo.chave}" style="background-color:${corGrifo.bg};color:${corGrifo.fg};padding:0;border-radius:0">${textoGrifo}</mark>`;
  });

  html = html.replace(
    /&lt;span\s+data-nivel=["'](h[1-5])["']&gt;([\s\S]*?)&lt;\/span&gt;/gi,
    (_, nivelKey, miolo) => {
      const info = MAPA_NIVEIS[nivelKey.toLowerCase()];
      if (!info) return miolo;
      return `<span data-nivel="${info.chave}" style="font-size:${info.size};font-family:${info.family};font-weight:${info.weight};font-variant:normal;text-transform:none;line-height:1.25">${miolo}</span>`;
    }
  );

  html = html.replace(
    /&lt;span\s+style=["']color:\s*([^"';]+)["']&gt;([\s\S]*?)&lt;\/span&gt;/gi,
    (_, corRaw, miolo) => {
      if (ehCorBranca(corRaw)) {
        return ehLinhaTituloNota
          ? `<span style="color:${COR_PADRAO_TITULO}">${miolo}</span>`
          : miolo;
      }
      const corSegura = sanitizarCorCss(corRaw);
      return corSegura ? `<span style="color:${corSegura}">${miolo}</span>` : miolo;
    }
  );

  html = html.replace(/&lt;(?:ins|u)&gt;([\s\S]*?)&lt;\/(?:ins|u)&gt;/gi, "<u>$1</u>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");
  html = html.replace(/~~(.+?)~~/g, "<del>$1</del>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");

  return html;
}

function markdownParaHtml(md = "") {
  const linhas = (md || "").replace(/\r\n/g, "\n").split("\n");
  const blocos = [];
  let listaItens = [];
  let primeiraLinha = true;

  const fecharLista = () => {
    if (listaItens.length > 0) {
      blocos.push(`<ul>${listaItens.join("")}</ul>`);
      listaItens = [];
    }
  };

  for (const linha of linhas) {
    const trim = linha.trim();

    if (!trim) {
      fecharLista();
      continue;
    }

    const ehTituloDaNota = primeiraLinha;
    primeiraLinha = false;

    const matchHeading = trim.match(/^(#{1,5})\s+(.*)$/);
    if (matchHeading) {
      fecharLista();
      const nivel = matchHeading[1].length;
      const tag = `h${nivel}`;
      const info = MAPA_NIVEIS[tag];
      const conteudoHeading = formatarInlineMarkdown(matchHeading[2], ehTituloDaNota);
      const corEstilo = ehTituloDaNota ? `color:${COR_PADRAO_TITULO};` : "";
      blocos.push(
        `<${tag} style="font-size:${info.size};font-family:${info.family};font-weight:${info.weight};${corEstilo}font-variant:normal;text-transform:none;margin:0.5rem 0 0.25rem;line-height:1.25">${conteudoHeading}</${tag}>`
      );
      continue;
    }

    if (trim.startsWith("> ")) {
      fecharLista();
      blocos.push(`<blockquote>${formatarInlineMarkdown(trim.slice(2), false)}</blockquote>`);
      continue;
    }

    if (trim.startsWith("- ") || trim.startsWith("* ")) {
      listaItens.push(`<li>${formatarInlineMarkdown(trim.slice(2), false)}</li>`);
      continue;
    }

    fecharLista();
    if (ehTituloDaNota) {
      const infoH2 = MAPA_NIVEIS.h2;
      blocos.push(
        `<h2 style="font-size:${infoH2.size};font-family:${infoH2.family};font-weight:${infoH2.weight};color:${COR_PADRAO_TITULO};font-variant:normal;text-transform:none;margin:0.5rem 0 0.25rem;line-height:1.25">${formatarInlineMarkdown(
          trim,
          true
        )}</h2>`
      );
    } else {
      blocos.push(
        `<p style="font-size:${TAMANHO_PARAGRAFO};font-weight:400;font-variant:normal;text-transform:none">${formatarInlineMarkdown(
          linha,
          false
        )}</p>`
      );
    }
  }

  fecharLista();
  return blocos.join("") || `<p style="font-size:${TAMANHO_PARAGRAFO}"><br></p>`;
}

function htmlParaMarkdown(container) {
  if (!container) return "";

  const processarNoInline = (node, ehLinhaTituloNota = false) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const tag = node.tagName.toLowerCase();
    const interno = Array.from(node.childNodes)
      .map((child) => processarNoInline(child, ehLinhaTituloNota))
      .join("");

    if (!interno) return "";

    if (tag === "mark") {
      const corInfo = normalizarCorGrifo(
        node.getAttribute("data-grifo") || node.style?.backgroundColor || "amarelo"
      );
      return `==${corInfo.chave}:${interno}==`;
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
      if (!cor || ehCorBranca(cor)) {
        return interno;
      }
      if (ehLinhaTituloNota && cor.toLowerCase() === COR_PADRAO_TITULO.toLowerCase()) {
        return interno;
      }
      return `<span style="color:${cor}">${interno}</span>`;
    }

    return interno;
  };

  const linhasSaida = [];
  let primeiraLinhaMarcada = false;

  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent || "").trim();
      if (txt) {
        primeiraLinhaMarcada = true;
        linhasSaida.push(txt);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const tag = node.tagName.toLowerCase();
    const ehTitulo = !primeiraLinhaMarcada;
    const texto = Array.from(node.childNodes)
      .map((child) => processarNoInline(child, ehTitulo))
      .join("")
      .trim();

    if (texto) {
      primeiraLinhaMarcada = true;
    }

    if (/^h[1-5]$/.test(tag)) {
      const nivel = Number(tag.slice(1));
      if (texto) linhasSaida.push(`${"#".repeat(nivel)} ${texto}`);
    } else if (tag === "blockquote") {
      if (texto) linhasSaida.push(`> ${texto}`);
    } else if (tag === "ul" || tag === "ol") {
      Array.from(node.children).forEach((li, idx) => {
        const textoLi = Array.from(li.childNodes)
          .map((child) => processarNoInline(child, false))
          .join("")
          .trim();
        if (textoLi) {
          linhasSaida.push(tag === "ol" ? `${idx + 1}. ${textoLi}` : `- ${textoLi}`);
        }
      });
    } else {
      const matchUnicoNivel = texto.match(/^<span data-nivel="(h[1-5])">([\s\S]*?)<\/span>$/i);
      if (matchUnicoNivel) {
        const nivel = Number(matchUnicoNivel[1].slice(1));
        const miolo = matchUnicoNivel[2].trim();
        if (miolo) linhasSaida.push(`${"#".repeat(nivel)} ${miolo}`);
        return;
      }

      const textoBloco = Array.from(node.childNodes)
        .map((child) => processarNoInline(child, ehTitulo))
        .join("")
        .replace(/\n{3,}/g, "\n\n");
      if (textoBloco.trim() !== "") {
        linhasSaida.push(textoBloco.trim());
      }
    }
  });

  return linhasSaida.join("\n\n");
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

  if (range.startContainer === textNode) {
    start = Math.max(0, Math.min(len, range.startOffset));
  } else if (range.comparePoint(textNode, 0) < 0) {
    start = 0;
  }

  if (range.endContainer === textNode) {
    end = Math.max(start, Math.min(len, range.endOffset));
  } else if (range.comparePoint(textNode, len) > 0) {
    end = len;
  }

  return [start, end];
}

function capturarSelecaoOffsets(root) {
  const sel = window.getSelection();
  if (!root || !sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;

  const medir = (container, offset) => {
    const r = document.createRange();
    r.selectNodeContents(root);
    r.setEnd(container, offset);
    return r.toString().length;
  };

  return {
    start: medir(range.startContainer, range.startOffset),
    end: medir(range.endContainer, range.endOffset),
  };
}

function restaurarSelecaoOffsets(root, off) {
  const sel = window.getSelection();
  if (!root || !sel || !off) return;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let pos = 0;
  let ultimo = null;
  let iniNo = null;
  let iniOff = 0;
  let fimNo = null;
  let fimOff = 0;
  let no = walker.nextNode();

  while (no) {
    const len = no.nodeValue.length;
    if (!iniNo && off.start < pos + len) {
      iniNo = no;
      iniOff = off.start - pos;
    }
    if (!fimNo && off.end <= pos + len) {
      fimNo = no;
      fimOff = off.end - pos;
    }
    if (iniNo && fimNo) break;
    pos += len;
    ultimo = no;
    no = walker.nextNode();
  }

  const range = document.createRange();
  if (!ultimo && !iniNo && !fimNo) {
    range.selectNodeContents(root);
    range.collapse(true);
  } else {
    const fallback = ultimo || iniNo || fimNo;
    if (!iniNo) {
      iniNo = fallback;
      iniOff = fallback.nodeValue.length;
    }
    if (!fimNo) {
      fimNo = fallback;
      fimOff = fallback.nodeValue.length;
    }
    range.setStart(iniNo, Math.min(iniOff, iniNo.nodeValue.length));
    range.setEnd(fimNo, Math.min(fimOff, fimNo.nodeValue.length));
  }

  sel.removeAllRanges();
  sel.addRange(range);
}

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
        p.style.fontSize = TAMANHO_PARAGRAFO;
        p.style.fontWeight = "400";
        p.style.fontVariant = "normal";
        p.style.textTransform = "none";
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
        spanP.style.fontFamily = "inherit";
        spanP.style.fontWeight = "400";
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

function modificarGrifoSelecao(root, range, corGrifoObjOrNull) {
  const nos = coletarNosTextoNaSelecao(root, range);
  if (nos.length === 0) return;

  const info = corGrifoObjOrNull
    ? normalizarCorGrifo(corGrifoObjOrNull.chave || corGrifoObjOrNull)
    : null;

  const trechos = nos.map((n) => [n, ...limitesNoTexto(n, range)]);

  trechos.forEach(([textNode, start, end]) => {
    if (end <= start) return;

    const textoCompleto = textNode.nodeValue;
    const antes = textoCompleto.slice(0, start);
    const meio = textoCompleto.slice(start, end);
    const depois = textoCompleto.slice(end);

    const markAncestral =
      textNode.parentElement && root.contains(textNode.parentElement)
        ? textNode.parentElement.closest("mark")
        : null;

    const parent = textNode.parentNode;
    if (!parent) return;

    const frag = document.createDocumentFragment();

    if (antes.length > 0) {
      if (markAncestral) {
        const mAntes = markAncestral.cloneNode(false);
        mAntes.textContent = antes;
        frag.appendChild(mAntes);
      } else {
        frag.appendChild(document.createTextNode(antes));
      }
    }

    if (meio.length > 0) {
      if (info) {
        const novoMark = document.createElement("mark");
        novoMark.setAttribute("data-grifo", info.chave);
        novoMark.style.backgroundColor = info.bg;
        novoMark.style.color = info.fg;
        novoMark.style.padding = "0";
        novoMark.style.borderRadius = "0";
        novoMark.textContent = meio;
        frag.appendChild(novoMark);
      } else {
        frag.appendChild(document.createTextNode(meio));
      }
    }

    if (depois.length > 0) {
      if (markAncestral) {
        const mDepois = markAncestral.cloneNode(false);
        mDepois.textContent = depois;
        frag.appendChild(mDepois);
      } else {
        frag.appendChild(document.createTextNode(depois));
      }
    }

    if (
      markAncestral &&
      markAncestral.childNodes.length === 1 &&
      markAncestral.firstChild === textNode
    ) {
      const markParent = markAncestral.parentNode;
      if (markParent) {
        markParent.replaceChild(frag, markAncestral);
        markParent.normalize();
      }
    } else {
      parent.replaceChild(frag, textNode);
      parent.normalize();
    }
  });
}

function modificarCorSelecao(root, range, corCssOrNull) {
  const nos = coletarNosTextoNaSelecao(root, range);
  if (nos.length === 0) return;

  const corLimpa = corCssOrNull ? sanitizarCorCss(corCssOrNull) : "";

  const trechos = nos.map((n) => [n, ...limitesNoTexto(n, range)]);

  trechos.forEach(([textNode, start, end]) => {
    if (end <= start) return;

    const textoCompleto = textNode.nodeValue;
    const antes = textoCompleto.slice(0, start);
    const meio = textoCompleto.slice(start, end);
    const depois = textoCompleto.slice(end);

    const spanAncestral =
      textNode.parentElement && root.contains(textNode.parentElement)
        ? textNode.parentElement.closest("span[style*='color'], font[color]")
        : null;

    const corAncestral = spanAncestral
      ? sanitizarCorCss(spanAncestral.style?.color || spanAncestral.getAttribute("color") || "")
      : "";

    const parent = textNode.parentNode;
    if (!parent) return;

    const frag = document.createDocumentFragment();

    if (antes.length > 0) {
      if (spanAncestral && corAncestral) {
        const sAntes = document.createElement("span");
        sAntes.style.color = corAncestral;
        sAntes.textContent = antes;
        frag.appendChild(sAntes);
      } else {
        frag.appendChild(document.createTextNode(antes));
      }
    }

    if (meio.length > 0) {
      if (corLimpa && !ehCorBranca(corLimpa)) {
        const sMeio = document.createElement("span");
        sMeio.style.color = corLimpa;
        sMeio.textContent = meio;
        frag.appendChild(sMeio);
      } else {
        frag.appendChild(document.createTextNode(meio));
      }
    }

    if (depois.length > 0) {
      if (spanAncestral && corAncestral) {
        const sDepois = document.createElement("span");
        sDepois.style.color = corAncestral;
        sDepois.textContent = depois;
        frag.appendChild(sDepois);
      } else {
        frag.appendChild(document.createTextNode(depois));
      }
    }

    if (
      spanAncestral &&
      spanAncestral.childNodes.length === 1 &&
      spanAncestral.firstChild === textNode
    ) {
      const spanParent = spanAncestral.parentNode;
      if (spanParent) {
        spanParent.replaceChild(frag, spanAncestral);
        spanParent.normalize();
      }
    } else {
      parent.replaceChild(frag, textNode);
      parent.normalize();
    }
  });
}

const TEMPO_RETROCEDER_MS = 5000;

export default function Diario({ modoJogo = false, campanhaAtual }) {
  const [campanhas] = useState(campanhasIniciais);
  const [campanhaAtiva, setCampanhaAtiva] = useState(campanhasIniciais[0]);

  const [paginas, setPaginas] = useState(paginasIniciais);
  const paginasFiltradas = paginas.filter((pag) => pag.campanha === campanhaAtiva);

  const [paginaAtivaId, setPaginaAtivaId] = useState(
    () => paginasIniciais.find((p) => p.campanha === campanhasIniciais[0])?.id ?? null
  );
  const [modoEdicao, setModoEdicao] = useState(false);

  // Exclusão com janela de 5s para retroceder (clique ou Ctrl+Z)
  const [exclusaoPendente, setExclusaoPendente] = useState(null);
  const timerExclusaoRef = useRef(null);

  const [rascunhoMarkdown, setRascunhoMarkdown] = useState("");
  const [corSelecionada, setCorSelecionada] = useState("#facc15");
  const [grifoSelecionado, setGrifoSelecionado] = useState(CORES_GRIFO[0]);
  const [submenuPainel, setSubmenuPainel] = useState(null);
  const [menuFlutuante, setMenuFlutuante] = useState({
    visivel: false,
    top: 0,
    left: 0,
  });

  const editorRef = useRef(null);
  const areaEdicaoRef = useRef(null);
  const menuRef = useRef(null);
  const historicoRef = useRef({ pilha: [], indice: -1 });
  const acoesHistoricoRef = useRef({ desfazer: () => {}, refazer: () => {} });
  const selecaoSalvaRef = useRef(null);
  const ignorarInputRef = useRef(false);

  const paginaAtiva = paginas.find((pag) => pag.id === paginaAtivaId) || null;

  const limparTimerExclusao = useCallback(() => {
    if (timerExclusaoRef.current) {
      clearTimeout(timerExclusaoRef.current);
      timerExclusaoRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (modoJogo && campanhaAtual) {
      setCampanhaAtiva(campanhaAtual);
      const primeira = paginas.find((p) => p.campanha === campanhaAtual);
      setPaginaAtivaId(primeira?.id ?? null);
    }
  }, [modoJogo, campanhaAtual, paginas]);

  useEffect(() => {
    return () => limparTimerExclusao();
  }, [limparTimerExclusao]);

  const desfazerExclusaoNota = useCallback(() => {
    if (!exclusaoPendente) return;
    if (Date.now() > exclusaoPendente.expiraEm) {
      limparTimerExclusao();
      setExclusaoPendente(null);
      return;
    }

    const { pagina, indice } = exclusaoPendente;
    limparTimerExclusao();
    setExclusaoPendente(null);

    setPaginas((prev) => {
      if (prev.some((p) => p.id === pagina.id)) return prev;
      const copia = [...prev];
      const pos = Math.max(0, Math.min(indice, copia.length));
      copia.splice(pos, 0, pagina);
      return copia;
    });

    setCampanhaAtiva(pagina.campanha);
    setPaginaAtivaId(pagina.id);
    setModoEdicao(false);
    setSubmenuPainel(null);
    setMenuFlutuante({ visivel: false, top: 0, left: 0 });
  }, [exclusaoPendente, limparTimerExclusao]);

  // Atalho Ctrl+Z / Cmd+Z fora de campos de edição para retroceder exclusão nos 5s
  useEffect(() => {
    if (!exclusaoPendente) return undefined;

    const onKeyDownGlobal = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key.toLowerCase() !== "z") return;

      const alvo = e.target;
      const estaEditandoTexto =
        alvo instanceof HTMLElement &&
        (alvo.isContentEditable ||
          alvo.tagName === "INPUT" ||
          alvo.tagName === "TEXTAREA" ||
          Boolean(alvo.closest?.("[contenteditable='true']")));

      if (estaEditandoTexto) return;

      e.preventDefault();
      desfazerExclusaoNota();
    };

    window.addEventListener("keydown", onKeyDownGlobal);
    return () => window.removeEventListener("keydown", onKeyDownGlobal);
  }, [exclusaoPendente, desfazerExclusaoNota]);

  function handleExcluirPagina(paginaAlvo = paginaAtiva) {
    if (!paginaAlvo) return;

    const indiceOriginal = paginas.findIndex((p) => p.id === paginaAlvo.id);
    if (indiceOriginal === -1) return;

    const restantesDaCampanha = paginas.filter(
      (p) => p.campanha === paginaAlvo.campanha && p.id !== paginaAlvo.id
    );
    const proximaPaginaId =
      paginaAtivaId === paginaAlvo.id ? restantesDaCampanha[0]?.id ?? null : paginaAtivaId;

    setPaginas((prev) => prev.filter((p) => p.id !== paginaAlvo.id));
    setPaginaAtivaId(proximaPaginaId);
    setModoEdicao(false);
    setSubmenuPainel(null);
    setMenuFlutuante({ visivel: false, top: 0, left: 0 });

    limparTimerExclusao();
    const expiraEm = Date.now() + TEMPO_RETROCEDER_MS;
    setExclusaoPendente({
      pagina: paginaAlvo,
      indice: indiceOriginal,
      expiraEm,
    });

    timerExclusaoRef.current = setTimeout(() => {
      setExclusaoPendente(null);
      timerExclusaoRef.current = null;
    }, TEMPO_RETROCEDER_MS);
  }

  const sincronizarMarkdownDoEditor = useCallback(() => {
    if (!editorRef.current) return "";
    const md = htmlParaMarkdown(editorRef.current);
    setRascunhoMarkdown(md);
    return md;
  }, []);

  const inspecionarModificadoresNoCursor = useCallback(() => {
    if (!editorRef.current) return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;

    const el =
      range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
        ? range.commonAncestorContainer
        : range.commonAncestorContainer.parentElement;

    const mark = el?.closest?.("mark");
    if (mark && editorRef.current.contains(mark)) {
      setGrifoSelecionado(
        normalizarCorGrifo(mark.getAttribute("data-grifo") || mark.style?.backgroundColor)
      );
    }

    const spanCor = el?.closest?.("span");
    if (spanCor && editorRef.current.contains(spanCor) && spanCor.style?.color) {
      const corSan = sanitizarCorCss(spanCor.style.color);
      if (corSan && !ehCorBranca(corSan)) {
        setCorSelecionada(corSan);
      }
    }
  }, []);

  const atualizarPosicaoMenuFlutuante = useCallback(() => {
    if (!modoEdicao || !editorRef.current || !areaEdicaoRef.current) {
      setMenuFlutuante((prev) => (prev.visivel ? { ...prev, visivel: false } : prev));
      return;
    }

    if (menuRef.current && menuRef.current.contains(document.activeElement)) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
      selecaoSalvaRef.current = null;
      setMenuFlutuante((prev) => (prev.visivel ? { ...prev, visivel: false } : prev));
      return;
    }

    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) {
      selecaoSalvaRef.current = null;
      setMenuFlutuante((prev) => (prev.visivel ? { ...prev, visivel: false } : prev));
      return;
    }

    selecaoSalvaRef.current = capturarSelecaoOffsets(editorRef.current);
    inspecionarModificadoresNoCursor();

    const rect = range.getBoundingClientRect();
    const containerRect = areaEdicaoRef.current.getBoundingClientRect();
    if (!rect.width && !rect.height) return;

    const menuWidth = 500;
    const top = Math.max(8, rect.top - containerRect.top - 48);
    const left = Math.max(
      8,
      Math.min(
        rect.left - containerRect.left + rect.width / 2 - menuWidth / 2,
        containerRect.width - menuWidth - 8
      )
    );

    setMenuFlutuante({ visivel: true, top, left });
  }, [modoEdicao, inspecionarModificadoresNoCursor]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!modoEdicao || !editor) return undefined;

    editor.innerHTML = markdownParaHtml(rascunhoMarkdown);
    editor.focus();
    historicoRef.current = { pilha: [], indice: -1 };
    selecaoSalvaRef.current = null;
    registrarHistorico("novo");

    const aoAntesDeEditar = (e) => {
      if (e.inputType === "historyUndo") {
        e.preventDefault();
        acoesHistoricoRef.current.desfazer();
      } else if (e.inputType === "historyRedo") {
        e.preventDefault();
        acoesHistoricoRef.current.refazer();
      }
    };
    editor.addEventListener("beforeinput", aoAntesDeEditar);
    return () => editor.removeEventListener("beforeinput", aoAntesDeEditar);
  }, [modoEdicao]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.addEventListener("selectionchange", atualizarPosicaoMenuFlutuante);
    return () => document.removeEventListener("selectionchange", atualizarPosicaoMenuFlutuante);
  }, [atualizarPosicaoMenuFlutuante]);

  function handleMudarCampanha(campanhaNome) {
    setCampanhaAtiva(campanhaNome);
    const paginasDestaCampanha = paginas.filter((pag) => pag.campanha === campanhaNome);
    setPaginaAtivaId(paginasDestaCampanha[0]?.id ?? null);
    setModoEdicao(false);
    setSubmenuPainel(null);
    setMenuFlutuante({ visivel: false, top: 0, left: 0 });
  }

  function handleSelecionarPagina(pagina) {
    setPaginaAtivaId(pagina.id);
    setModoEdicao(false);
    setSubmenuPainel(null);
    setMenuFlutuante({ visivel: false, top: 0, left: 0 });
  }

  function handleEntrarEdicao() {
    if (!paginaAtiva) return;
    setRascunhoMarkdown(paginaAtiva.conteudo || "");
    setModoEdicao(true);
  }

  function handleSalvarPagina() {
    if (!paginaAtiva) return;
    const conteudoFinalMd = modoEdicao ? sincronizarMarkdownDoEditor() : rascunhoMarkdown;

    setPaginas((prev) =>
      prev.map((pag) =>
        pag.id === paginaAtiva.id ? { ...pag, conteudo: conteudoFinalMd } : pag
      )
    );
    setModoEdicao(false);
    setSubmenuPainel(null);
    setMenuFlutuante({ visivel: false, top: 0, left: 0 });
  }

  function handleCriarPagina() {
    const novoId = Date.now();
    const nova = {
      id: novoId,
      campanha: campanhaAtiva,
      conteudo: "NOVA ANOTAÇÃO\n\nEscreva seus pensamentos ou pistas aqui...",
    };
    setPaginas((prev) => [...prev, nova]);
    setPaginaAtivaId(novoId);
    setRascunhoMarkdown(nova.conteudo);
    setModoEdicao(true);
  }

  function registrarHistorico(tipo = "novo") {
    const root = editorRef.current;
    if (!root) return;
    const h = historicoRef.current;
    const html = root.innerHTML;
    const sel = capturarSelecaoOffsets(root);
    const topo = h.pilha[h.indice];
    const agora = Date.now();

    if (topo && topo.html === html) {
      if (sel) topo.sel = sel;
      return;
    }

    const podeAgrupar =
      topo &&
      tipo !== "novo" &&
      topo.tipo === tipo &&
      agora - topo.t < 800 &&
      h.indice === h.pilha.length - 1;

    if (podeAgrupar) {
      h.pilha[h.indice] = { html, sel, tipo, t: agora };
      return;
    }

    h.pilha = h.pilha.slice(0, h.indice + 1);
    h.pilha.push({ html, sel, tipo, t: agora });
    if (h.pilha.length > 200) h.pilha.shift();
    h.indice = h.pilha.length - 1;
  }

  function aplicarSnapshotHistorico(snap) {
    const root = editorRef.current;
    if (!root || !snap) return;
    root.innerHTML = snap.html;
    root.focus();
    restaurarSelecaoOffsets(root, snap.sel);
    sincronizarMarkdownDoEditor();
    atualizarPosicaoMenuFlutuante();
  }

  function desfazerEditor() {
    registrarHistorico("novo");
    const h = historicoRef.current;
    if (h.indice <= 0) return;
    h.indice -= 1;
    aplicarSnapshotHistorico(h.pilha[h.indice]);
  }

  function refazerEditor() {
    const h = historicoRef.current;
    if (h.indice >= h.pilha.length - 1) return;
    h.indice += 1;
    aplicarSnapshotHistorico(h.pilha[h.indice]);
  }

  acoesHistoricoRef.current = { desfazer: desfazerEditor, refazer: refazerEditor };

  function comandoComHistorico(executar) {
    const root = editorRef.current;
    if (!root) return;
    root.focus();
    registrarHistorico("novo");
    ignorarInputRef.current = true;
    try {
      executar();
    } finally {
      ignorarInputRef.current = false;
    }
    registrarHistorico("novo");
    sincronizarMarkdownDoEditor();
    atualizarPosicaoMenuFlutuante();
  }

  function obterRangeParaEfeito() {
    const root = editorRef.current;
    if (!root) return null;

    let sel = window.getSelection();
    const valida =
      sel &&
      sel.rangeCount > 0 &&
      !sel.isCollapsed &&
      root.contains(sel.getRangeAt(0).commonAncestorContainer);

    if (!valida) {
      if (!selecaoSalvaRef.current) return null;
      root.focus();
      restaurarSelecaoOffsets(root, selecaoSalvaRef.current);
      sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    }
    return sel.getRangeAt(0);
  }

  function executarEfeitoNaSelecao(mutacao, tipoHistorico = "novo") {
    const root = editorRef.current;
    if (!root) return false;
    const range = obterRangeParaEfeito();
    if (!range) return false;

    const offsets = capturarSelecaoOffsets(root);
    registrarHistorico("novo");
    mutacao(root, range);
    restaurarSelecaoOffsets(root, offsets);
    registrarHistorico(tipoHistorico);
    sincronizarMarkdownDoEditor();
    atualizarPosicaoMenuFlutuante();
    return true;
  }

  function aplicarNivelHeading(nivelObj) {
    executarEfeitoNaSelecao((root, range) => modificarTamanhoSelecao(root, range, nivelObj));
    setSubmenuPainel(null);
  }

  function aplicarParagrafoNormal() {
    executarEfeitoNaSelecao((root, range) => modificarTamanhoSelecao(root, range, null));
    setSubmenuPainel(null);
  }

  function aplicarListaSemQuebrarCitacao() {
    if (!editorRef.current) return;
    const sel = window.getSelection();
    const anchor = sel?.anchorNode;
    const el = anchor?.nodeType === Node.ELEMENT_NODE ? anchor : anchor?.parentElement;

    if (el?.closest?.("blockquote")) {
      return;
    }

    comandoComHistorico(() => {
      document.execCommand("insertUnorderedList", false, null);
    });
  }

  function aplicarCitacaoSemQuebrarLista() {
    if (!editorRef.current) return;
    const sel = window.getSelection();
    const anchor = sel?.anchorNode;
    const el = anchor?.nodeType === Node.ELEMENT_NODE ? anchor : anchor?.parentElement;

    if (el?.closest?.("ul,ol,li")) {
      return;
    }

    comandoComHistorico(() => {
      document.execCommand("formatBlock", false, "BLOCKQUOTE");
    });
  }

  function aplicarFormatacao(comando, valor = null) {
    comandoComHistorico(() => {
      document.execCommand(comando, false, valor);
    });
  }

  function redefinirGrifoModulo() {
    executarEfeitoNaSelecao((root, range) => modificarGrifoSelecao(root, range, null));
    setSubmenuPainel(null);
  }

  function aplicarGrifo(corObj = grifoSelecionado) {
    const info = normalizarCorGrifo(corObj?.chave || corObj);
    setGrifoSelecionado(info);
    executarEfeitoNaSelecao((root, range) => modificarGrifoSelecao(root, range, info));
    setSubmenuPainel(null);
  }

  function redefinirCorModulo() {
    executarEfeitoNaSelecao((root, range) => modificarCorSelecao(root, range, null));
    setSubmenuPainel(null);
  }

  function aplicarCorTexto(cor, fecharSubmenu = true) {
    const limpa = String(cor || "").trim();
    if (!limpa) return;

    if (ehCorBranca(limpa)) {
      setCorSelecionada("#ffffff");
      executarEfeitoNaSelecao((root, range) => modificarCorSelecao(root, range, null), "cor");
    } else {
      const corSegura = sanitizarCorCss(limpa);
      if (!corSegura) return;
      setCorSelecionada(corSegura);
      executarEfeitoNaSelecao((root, range) => modificarCorSelecao(root, range, corSegura), "cor");
    }

    if (fecharSubmenu) setSubmenuPainel(null);
  }

  function handleInputEditor() {
    if (ignorarInputRef.current) return;
    sincronizarMarkdownDoEditor();
    registrarHistorico("digitacao");
  }

  function handleKeyDownEditor(e) {
    if (!(e.ctrlKey || e.metaKey)) return;
    const tecla = e.key.toLowerCase();
    if (tecla === "z") {
      e.preventDefault();
      if (e.shiftKey) refazerEditor();
      else desfazerEditor();
    } else if (tecla === "y") {
      e.preventDefault();
      refazerEditor();
    } else if (tecla === "b") {
      e.preventDefault();
      aplicarFormatacao("bold");
    } else if (tecla === "i") {
      e.preventDefault();
      aplicarFormatacao("italic");
    } else if (tecla === "u") {
      e.preventDefault();
      aplicarFormatacao("underline");
    }
  }

  return (
    <div className={styles.containerGeral}>
      <aside className={`${styles.sidebarDiario} ${modoJogo ? styles.sidebarCompacta : ""}`}>
        {!modoJogo && (
          <div className={styles.abasCampanhas}>
            <span className={styles.labelSecao}>Suas Campanhas</span>
            <div className={styles.listaCampanhasScroll}>
              {campanhas.map((camp) => (
                <button
                  key={camp}
                  type="button"
                  className={`${styles.btnCampanha} ${campanhaAtiva === camp ? styles.campAtiva : ""}`}
                  onClick={() => handleMudarCampanha(camp)}
                >
                  <span className={styles.truncarTexto}>{camp}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={styles.listaPaginas}>
          <div className={styles.headerLista}>
            <span>Anotações ({paginasFiltradas.length})</span>
            <button type="button" className={styles.btnCriar} onClick={handleCriarPagina}>
              <Plus size={14} /> Relatar
            </button>
          </div>

          <div className={styles.scrollPaginas}>
            {paginasFiltradas.map((pag) => (
              <button
                key={pag.id}
                type="button"
                className={`${styles.itemPagina} ${
                  paginaAtiva?.id === pag.id ? styles.paginaSelecionada : ""
                }`}
                onClick={() => handleSelecionarPagina(pag)}
              >
                <FileText size={16} className={styles.iconeArquivo} />
                <span className={styles.truncarTexto}>{extrairTituloDaPagina(pag.conteudo)}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>




      <main className={styles.conteudoDiario}>
        {paginaAtiva ? (
          <div className={styles.painelFolha}>
            <div className={styles.headerFolha}>
              <span className={styles.tagCampanha}>{paginaAtiva.campanha}</span>
              <div className={styles.acoesFolha}>
                <button
                  type="button"
                  className={styles.btnExcluir}
                  onClick={() => handleExcluirPagina(paginaAtiva)}
                  title="Apagar nota (você tem 5s para retroceder com Ctrl+Z ou no aviso)"
                >
                  <Trash2 size={16} /> Apagar
                </button>
                {modoEdicao ? (
                  <button type="button" className={styles.btnSalvar} onClick={handleSalvarPagina}>
                    <Save size={16} /> Selar Página
                  </button>
                ) : (
                  <button type="button" className={styles.btnEditar} onClick={handleEntrarEdicao}>
                    <PenTool size={16} /> Escrever Relato
                  </button>
                )}
              </div>
            </div>

            <div className={styles.corpoFolha} ref={areaEdicaoRef}>
              {modoEdicao ? (
                <div className={styles.formularioEdicao}>
                  {menuFlutuante.visivel && (
                    <div
                      ref={menuRef}
                      className={styles.menuFlutuante}
                      style={{ top: `${menuFlutuante.top}px`, left: `${menuFlutuante.left}px` }}
                      onMouseDown={(e) => e.preventDefault()}
                    >
                      {NIVEIS_MD.map((nivel) => (
                        <button
                          key={nivel.tag}
                          type="button"
                          title={`Tamanho ${nivel.label} (${nivel.size})`}
                          onClick={() => aplicarNivelHeading(nivel)}
                        >
                          {nivel.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        title={`Parágrafo (${TAMANHO_PARAGRAFO})`}
                        onClick={aplicarParagrafoNormal}
                      >
                        P
                      </button>
                      <button
                        type="button"
                        title="Negrito (Ctrl+B)"
                        onClick={() => aplicarFormatacao("bold")}
                      >
                        <Bold size={14} />
                      </button>
                      <button
                        type="button"
                        title="Itálico (Ctrl+I)"
                        onClick={() => aplicarFormatacao("italic")}
                      >
                        <Italic size={14} />
                      </button>
                      <button
                        type="button"
                        title="Sublinhado (Ctrl+U)"
                        onClick={() => aplicarFormatacao("underline")}
                      >
                        <Underline size={14} />
                      </button>
                      <button
                        type="button"
                        title="Rachurar / Tachado"
                        onClick={() => aplicarFormatacao("strikeThrough")}
                      >
                        <Strikethrough size={14} />
                      </button>
                      <button
                        type="button"
                        title="Grifar (escolher cor)"
                        onClick={() => setSubmenuPainel((p) => (p === "grifo" ? null : "grifo"))}
                      >
                        <Highlighter size={14} />
                      </button>
                      <button
                        type="button"
                        title="Cor da fonte"
                        onClick={() => setSubmenuPainel((p) => (p === "cor" ? null : "cor"))}
                      >
                        <Palette size={14} />
                      </button>
                      <button
                        type="button"
                        title="Lista"
                        onClick={aplicarListaSemQuebrarCitacao}
                      >
                        <List size={14} />
                      </button>
                      <button
                        type="button"
                        title="Citação"
                        onClick={aplicarCitacaoSemQuebrarLista}
                      >
                        <Quote size={14} />
                      </button>
                      <button
                        type="button"
                        title="Código"
                        onClick={() => aplicarFormatacao("formatBlock", "PRE")}
                      >
                        <Code size={14} />
                      </button>

                      {submenuPainel === "grifo" && (
                        <div
                          style={{
                            position: "absolute",
                            top: "36px",
                            right: "64px",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            background: "var(--preto, #111)",
                            border: "1px solid var(--dourado, #c9a227)",
                            borderRadius: "6px",
                            padding: "4px 6px",
                            zIndex: 50,
                          }}
                        >
                          {CORES_GRIFO.map((g) => (
                            <button
                              key={g.chave}
                              type="button"
                              title={`Grifar em ${g.nome}`}
                              onClick={() => aplicarGrifo(g)}
                              style={{
                                width: "18px",
                                height: "18px",
                                borderRadius: "50%",
                                backgroundColor: g.bg,
                                border:
                                  grifoSelecionado.chave === g.chave
                                    ? "2px solid #fff"
                                    : "1px solid rgba(0,0,0,0.4)",
                              }}
                            />
                          ))}
                          <button
                            type="button"
                            title="Remover grifo da seleção"
                            onClick={redefinirGrifoModulo}
                          >
                            <RotateCcw size={13} />
                          </button>
                        </div>
                      )}

                      {submenuPainel === "cor" && (
                        <div
                          style={{
                            position: "absolute",
                            top: "36px",
                            right: "8px",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                            background: "var(--preto, #111)",
                            border: "1px solid var(--dourado, #c9a227)",
                            borderRadius: "6px",
                            padding: "4px 6px",
                            zIndex: 50,
                          }}
                        >
                          {CORES_TEXTO.map((c) => (
                            <button
                              key={c.nome}
                              type="button"
                              title={c.nome}
                              onClick={() => aplicarCorTexto(c.valor)}
                              style={{
                                width: "18px",
                                height: "18px",
                                borderRadius: "50%",
                                backgroundColor: c.valor,
                                border:
                                  corSelecionada.toLowerCase() === c.valor.toLowerCase()
                                    ? "2px solid #d97706"
                                    : "1px solid rgba(0,0,0,0.4)",
                              }}
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Escolher cor personalizada"
                            value={corSelecionada}
                            onChange={(e) => aplicarCorTexto(e.target.value, false)}
                            style={{
                              width: "22px",
                              height: "22px",
                              padding: 0,
                              border: "none",
                              background: "transparent",
                              cursor: "pointer",
                            }}
                          />
                          <button
                            type="button"
                            title="Remover cor da seleção"
                            onClick={redefinirCorModulo}
                          >
                            <RotateCcw size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    className={styles.editorFormatado}
                    onInput={handleInputEditor}
                    onKeyDown={handleKeyDownEditor}
                  />
                </div>
              ) : (
                <div
                  className={styles.textoFolha}
                  dangerouslySetInnerHTML={{
                    __html: markdownParaHtml(paginaAtiva.conteudo),
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          <div className={styles.semPagina}>
            <BookOpen size={48} className={styles.iconeVazio} />
            <p>Seu diário aguarda novas histórias de Bastionland.</p>
          </div>
        )}

        {exclusaoPendente &&
          createPortal(
            <div
              key={exclusaoPendente.expiraEm}
              className={styles.toastRetroceder}
              role="status"
              aria-live="polite"
              onClick={desfazerExclusaoNota}
              title="Clique para retroceder ou aperte Ctrl+Z"
            >
              <div className={styles.toastConteudo}>
                <div className={styles.toastLinhaTopo}>
                  <div className={styles.toastTexto}>
                    <span>
                      Nota <strong>{extrairTituloDaPagina(exclusaoPendente.pagina.conteudo)}</strong> apagada.
                    </span>
                    <small>Clique aqui ou aperte Ctrl+Z para retroceder</small>
                  </div>
                  <button
                    type="button"
                    className={styles.btnRetroceder}
                    onClick={(e) => {
                      e.stopPropagation();
                      desfazerExclusaoNota();
                    }}
                  >
                    <Undo2 size={14} /> Retroceder
                  </button>
                </div>

                <div className={styles.barraTempoTrilha} aria-hidden="true">
                  <div
                    className={styles.barraTempoPreenchimento}
                    onAnimationEnd={() => {
                      limparTimerExclusao();
                      setExclusaoPendente(null);
                    }}
                  />
                </div>
              </div>
            </div>,
          document.body
        )}
      </main>
    </div>
  );
}