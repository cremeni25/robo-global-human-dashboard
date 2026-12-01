import { API_URL } from "./config";
import type { Produto } from "./components/CartaoProduto";

export type Lang = "pt" | "en" | "es";
export type Txt = Record<Lang, string>;
export type ProblemaResumo = { slug: string; titulo: Txt; curto?: Txt; resumo: Txt; tema: string; produtos: number };
export type Tema = { slug: string; titulo: Txt; icone: string; problemas: ProblemaResumo[] };
export type Loja = { loja: string; url: string };
export type Escolha = { nivel: { chave: string } & Txt; motivo: Txt; oferta: Produto; lojas?: Loja[] };
export type Aprender = { id: string; titulo: string; autor: string; tipo: Txt; motivo: Txt; url: string };
export type Problema = ProblemaResumo & { considerar: Txt[]; tema_titulo: Txt; tema_icone: string; escolhas: Escolha[]; aprender?: Aprender[] };
type Catalogo = { temas: Tema[]; detalhes: Record<string, Problema> };

// O catálogo inteiro (poucos KB) é carregado uma vez e guardado no aparelho:
// as telas seguintes abrem na hora, e quem volta ao site vê tudo sem esperar.
// Em segundo plano, uma versão nova é buscada e substitui a guardada.
const ARMAZEM = "rg_catalogo_v3"; // v3: inclui "Para aprender mais" (Hotmart)
try { localStorage.removeItem("rg_catalogo_v2"); } catch { /* sem armazenamento */ }
let memoria: Catalogo | null = lerGuardado();
let pedido: Promise<Catalogo> | null = null;
const ouvintes = new Set<(c: Catalogo) => void>();

/** Avisa a tela quando chega uma versão nova do catálogo (a guardada pode estar velha). */
export function aoAtualizar(fn: (c: Catalogo) => void): () => void {
  ouvintes.add(fn);
  return () => { ouvintes.delete(fn); };
}

function lerGuardado(): Catalogo | null {
  try {
    const c = JSON.parse(localStorage.getItem(ARMAZEM) || "null");
    return c && Array.isArray(c.temas) && c.detalhes ? c : null;
  } catch { return null; }
}

// Espera no máximo 8 s por resposta e tenta de novo uma vez.
async function buscar(url: string, signal?: AbortSignal): Promise<Response> {
  for (let tentativa = 0; ; tentativa++) {
    const c = new AbortController();
    const parar = () => c.abort();
    signal?.addEventListener("abort", parar);
    const t = setTimeout(parar, 8000);
    try {
      return await fetch(url, { signal: c.signal, headers: { Accept: "application/json" } });
    } catch (e) {
      if (signal?.aborted || tentativa >= 1) throw e;
    } finally {
      clearTimeout(t);
      signal?.removeEventListener("abort", parar);
    }
  }
}

function atualizar(): Promise<Catalogo> {
  if (!pedido) {
    pedido = buscar(API_URL + "/public/catalogo")
      .then(r => { if (!r.ok) throw new Error("indisponivel"); return r.json(); })
      .then((b: Catalogo) => {
        const c = { temas: Array.isArray(b?.temas) ? b.temas : [], detalhes: b?.detalhes || {} };
        memoria = c;
        try { localStorage.setItem(ARMAZEM, JSON.stringify(c)); } catch { /* sem armazenamento */ }
        ouvintes.forEach(fn => fn(c));
        return c;
      })
      .finally(() => { pedido = null; });
  }
  return pedido;
}

/** Catálogo na hora, se já houver; senão espera a primeira carga. Sempre renova em segundo plano. */
async function catalogo(): Promise<Catalogo> {
  if (memoria) {
    if (!pedido) atualizar().catch(() => undefined);
    return memoria;
  }
  return atualizar();
}

export function catalogoImediato(): Catalogo | null { return memoria; }

export async function carregarTemas(_signal?: AbortSignal): Promise<Tema[]> {
  return (await catalogo()).temas;
}

export async function carregarProblema(slug: string, _signal?: AbortSignal): Promise<Problema | null> {
  const c = await catalogo();
  if (c.detalhes[slug]) return c.detalhes[slug];
  const novo = await atualizar().catch(() => c); // página recém-criada: confere a versão mais nova
  return novo.detalhes[slug] || null;
}

/** Todos os cursos/e-books ("Para aprender mais"), sem repetição, na ordem das dores. */
export function cursosDe(c: Catalogo | null): Aprender[] {
  if (!c) return [];
  const vistos = new Set<string>(); const lista: Aprender[] = [];
  for (const p of Object.values(c.detalhes)) for (const a of p.aprender || [])
    if (!vistos.has(a.url)) { vistos.add(a.url); lista.push(a); }
  return lista;
}

export async function carregarCursos(): Promise<Aprender[]> {
  return cursosDe(await catalogo());
}
