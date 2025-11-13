import z from "jszip";
async function I(r) {
  let e;
  return r instanceof File || r instanceof Blob ? e = await r.arrayBuffer() : e = r, await z.loadAsync(e);
}
async function M(r) {
  const e = r.file("META-INF/container.xml");
  if (!e) throw new Error("container.xml not found");
  const t = await e.async("text"), o = new DOMParser().parseFromString(t, "application/xml").querySelector("rootfile")?.getAttribute("full-path");
  if (!o) throw new Error("Rootfile path missing");
  return o;
}
function N(r) {
  const e = r.lastIndexOf("/");
  return e === -1 ? "" : r.slice(0, e + 1).replace(/\/+/g, "/");
}
async function T(r, e) {
  const t = r.file(e);
  if (!t) throw new Error(`OPF file not found: ${e}`);
  const a = await t.async("text"), o = new DOMParser().parseFromString(a, "application/xml"), s = o.querySelector("metadata"), n = {};
  o.querySelectorAll("manifest > item").forEach((p) => {
    const l = p.getAttribute("id"), i = p.getAttribute("href"), d = p.getAttribute("media-type") || "";
    l && i && (n[l] = { id: l, href: i, mediaType: d });
  });
  const f = e.substring(0, e.lastIndexOf("/") + 1), m = s?.querySelector("meta[name='cover']")?.getAttribute("content");
  let u;
  return m && n[m] && (u = f + n[m].href), {
    title: s?.querySelector("title")?.textContent || void 0,
    author: s?.querySelector("creator")?.textContent || void 0,
    language: s?.querySelector("language")?.textContent || void 0,
    identifier: s?.querySelector("identifier")?.textContent || void 0,
    cover: u
  };
}
async function B(r, e) {
  const t = r.file(e);
  if (!t) throw new Error(`OPF file not found: ${e}`);
  const a = await t.async("text"), o = new DOMParser().parseFromString(a, "application/xml"), s = await T(r, e), n = {};
  o.querySelectorAll("manifest > item").forEach((u) => {
    const p = u.getAttribute("id"), l = u.getAttribute("href"), i = u.getAttribute("media-type") || "";
    p && l && (n[p] = { id: p, href: l, mediaType: i });
  });
  const f = Array.from(o.querySelectorAll("spine > itemref")).map((u) => u.getAttribute("idref")).filter(Boolean).map((u) => ({ idref: u })), m = N(e);
  return { metadata: s, manifest: n, spine: f, opfFolder: m };
}
function C(r) {
  return (r.localName || r.tagName || "").toLowerCase() === "navpoint";
}
async function P(r, e) {
  const { manifest: t, spine: a, opfFolder: c } = e, o = Object.values(t).find(
    (n) => n.mediaType === "application/x-dtbncx+xml"
  );
  if (o) {
    let n = function(i) {
      const d = Array.from(i), h = [];
      for (const y of d) {
        if (!C(y)) continue;
        const w = y.querySelector("navLabel > text"), g = y.querySelector("content"), x = (w?.textContent || "").trim(), b = g?.getAttribute("src") || "", v = Array.from(y.children).filter(C);
        h.push({
          title: x,
          href: b,
          children: v.length > 0 ? n(v) : void 0
        });
      }
      return h;
    };
    const f = r.file(c + o.href);
    if (!f) return [];
    const m = await f.async("text"), l = new DOMParser().parseFromString(m, "application/xml").querySelectorAll("navMap > navPoint");
    return n(l);
  }
  const s = Object.values(t).find((n) => {
    if (!n.mediaType?.includes("xhtml")) return !1;
    const f = (n.properties || "").split(/\s+/).filter(Boolean);
    return f.includes("nav") || f.includes("toc") || n.properties === "nav";
  });
  if (s) {
    let n = function(d) {
      const h = Array.isArray(d) ? d : Array.from(d), y = [];
      for (const w of h) {
        const g = w;
        if (!g) continue;
        const x = g.querySelector("a") || g.querySelector("a[href]") || g.querySelector("[href]");
        if (!x)
          continue;
        const b = (x.textContent || "").trim(), v = x.getAttribute("href") || "", F = Array.from(g.children).find((S) => {
          const q = (S.localName || S.tagName || "").toLowerCase();
          return q === "ol" || q === "ul";
        }), A = F ? Array.from(F.children) : [];
        y.push({
          title: b,
          href: v,
          children: A.length > 0 ? n(A) : void 0
        });
      }
      return y;
    };
    const f = r.file(c + s.href);
    if (!f) return [];
    const m = await f.async("text"), p = new DOMParser().parseFromString(m, "application/xhtml+xml"), l = p.querySelector('nav[epub\\:type="toc"]') || p.querySelector('nav[role="doc-toc"]') || p.querySelector('nav[type="toc"]') || p.querySelector("nav");
    if (!l) return [];
    const i = l.querySelector("ol, ul");
    return i ? n(Array.from(i.children)) : [];
  }
  return a.map((n) => ({
    title: t[n.idref]?.id || n.idref,
    href: t[n.idref]?.href || ""
  }));
}
async function E(r, e) {
  if (!e) return null;
  const t = r.file(e);
  if (!t) return null;
  const a = await t.async("base64"), c = e.split(".").pop()?.toLowerCase();
  return `data:${c === "png" ? "image/png" : c === "gif" ? "image/gif" : "image/jpeg"};base64,${a}`;
}
function D(r) {
  const e = r.indexOf("#");
  return e === -1 ? { path: r } : {
    path: r.slice(0, e),
    fragment: decodeURIComponent(r.slice(e + 1))
  };
}
function O(r, e) {
  const { path: t, fragment: a } = D(e), o = "http://epub.local/" + (r ? r.replace(/^\/+/, "").replace(/\/+$/, "") + "/" : "");
  let n = new URL(t, o).pathname.replace(/^\/+/, "");
  return n = n.replace(/\/+/g, "/"), { normalized: n, fragment: a };
}
class L {
  metadata;
  chapters;
  resources;
  toc;
  opfFolder;
  manifest;
  zip;
  normalizedChapterMap = /* @__PURE__ */ new Map();
  constructor(e, t) {
    Object.defineProperty(this, "zip", {
      value: e,
      enumerable: !1,
      // 👈 hides from logs
      writable: !1
    }), this.metadata = t.metadata, this.chapters = t.chapters, this.resources = t.resources, this.toc = t.toc, this.opfFolder = t.opfFolder, this.manifest = t.manifest;
    const a = this.opfFolder ?? "";
    for (let c = 0; c < this.chapters.length; c++) {
      const o = this.chapters[c], { normalized: s } = O(a, o.href);
      this.normalizedChapterMap.has(s) || this.normalizedChapterMap.set(s, c);
    }
  }
  /**
   * Returns the cover image as a data URL (base64) if available.
   */
  async getCoverImageData() {
    return this.metadata.cover ? E(this.zip, this.metadata.cover) : null;
  }
  /**
   * Returns a chapter’s HTML string by ID or index.
   */
  getChapter(e) {
    return typeof e == "number" ? this.chapters[e] : this.chapters.find((t) => t.id === e);
  }
  /**
   * Resolve a TOC/manifest href into a normalized path and the fragment, and find the
   * matching chapter index (if any).
   *
   * Returns:
   *  { chapterIndex?: number, fragment?: string, normalizedPath: string }
   */
  resolveHref(e) {
    const t = this.opfFolder ?? "", { normalized: a, fragment: c } = O(t, e);
    return { chapterIndex: this.normalizedChapterMap.get(a), fragment: c, normalizedPath: a };
  }
  /**
   * Return the chapter object and fragment for a given href (TOC/manifest href).
   * If no chapter is matched, chapter will be undefined but fragment is still returned.
   */
  getChapterByHref(e) {
    const { chapterIndex: t, fragment: a } = this.resolveHref(e);
    return t === void 0 ? { chapter: void 0, fragment: a } : { chapter: this.chapters[t], fragment: a };
  }
  /**
   * Fetches a raw file from the EPUB zip.
   */
  async getFile(e) {
    const t = this.zip.file(e);
    return t ? await t.async("arraybuffer") : null;
  }
}
async function $(r) {
  const e = await I(r), t = await M(e), a = await B(e, t), { metadata: c, manifest: o, spine: s, opfFolder: n } = a, f = [];
  for (const l of s) {
    const i = o[l.idref];
    if (!i) continue;
    const d = e.file(n + i.href);
    if (!d) continue;
    const h = await d.async("text");
    f.push({
      id: l.idref,
      title: i.id,
      content: h,
      href: i.href
    });
  }
  const m = {};
  for (const l in o) {
    const i = o[l];
    if (!i.mediaType.startsWith("image") && i.mediaType !== "text/css")
      continue;
    const d = e.file(n + i.href);
    if (!d) continue;
    const h = await d.async(
      i.mediaType.startsWith("image") ? "base64" : "text"
    );
    m[i.id] = { id: i.id, type: i.mediaType, content: h };
  }
  const u = await P(e, a), p = {
    metadata: c,
    chapters: f,
    resources: m,
    toc: u,
    opfFolder: a.opfFolder,
    manifest: o
  };
  return new L(e, p);
}
async function j(r) {
  const e = await I(r), t = await M(e);
  let a = await T(e, t), c = null;
  return a.cover && (c = await E(e, a.cover)), {
    ...a,
    coverBase64: c
  };
}
export {
  L as Epub,
  $ as loadEpubBook,
  j as loadEpubMetadata,
  O as resolveHrefPath,
  D as splitHref
};
