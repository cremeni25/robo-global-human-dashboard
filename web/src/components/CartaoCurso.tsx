import type { Aprender, Lang } from "../problemas";
import { linkSaida } from "../rastreio";

const copy = {
  pt: { por: "por", acesso: "Acesso online na Hotmart", conteudo: "Conhecer o conteúdo" },
  en: { por: "by", acesso: "Online access on Hotmart", conteudo: "See the content" },
  es: { por: "por", acesso: "Acceso online en Hotmart", conteudo: "Conocer el contenido" },
};

/** Cartão de curso ou e-book (conteúdo digital, vendido pela Hotmart). */
export default function CartaoCurso({ a, lang }: { a: Aprender; lang: Lang }) {
  const t = copy[lang];
  return <article className="rg-escolha rg-curso">
    <span className="rg-nivel">{/e-?book/i.test(a.tipo.pt) ? "📘" : "🎓"} {a.tipo[lang]}</span>
    <h3 className="rg-escolha-titulo">{a.titulo}</h3>
    {a.autor && <small className="rg-loja">{t.por} {a.autor}</small>}
    <p className="rg-motivo">{a.motivo[lang]}</p>
    <small className="rg-loja">{t.acesso}</small>
    <a className="rg-retry rg-escolha-go" href={linkSaida(a.url)} target="_blank" rel="noopener noreferrer sponsored">{t.conteudo} ↗</a>
  </article>;
}
