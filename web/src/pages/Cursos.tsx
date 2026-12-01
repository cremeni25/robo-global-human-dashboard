import { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { aoAtualizar, carregarCursos, catalogoImediato, cursosDe } from "../problemas";
import type { Aprender } from "../problemas";
import CartaoCurso from "../components/CartaoCurso";
import Achados from "../components/Achados";

const copy = {
  pt: { title: "🎓 Cursos e e-books", lead: "Conteúdo digital de natação, águas abertas e corrida. Acesso online pela Hotmart, sem frete. Para equipamentos (óculos, roupas, relógios…), use a página inicial.", loading: "Carregando…", vazio: "Nenhum curso disponível agora.", doc: "Cursos e e-books · Robô Global" },
  en: { title: "🎓 Courses and e-books", lead: "Digital content on swimming, open water and running. Online access via Hotmart, no shipping. For gear (goggles, suits, watches…), use the home page.", loading: "Loading…", vazio: "No courses available right now.", doc: "Courses and e-books · Robô Global" },
  es: { title: "🎓 Cursos y e-books", lead: "Contenido digital de natación, aguas abiertas y carrera. Acceso online por Hotmart, sin envío. Para equipos (gafas, ropa, relojes…), usa la página de inicio.", loading: "Cargando…", vazio: "No hay cursos disponibles ahora.", doc: "Cursos y e-books · Robô Global" },
};

export default function Cursos() {
  const { lang } = useLanguage(); const t = copy[lang];
  const [cursos, setCursos] = useState<Aprender[] | null>(() => catalogoImediato() ? cursosDe(catalogoImediato()) : null);
  useEffect(() => {
    carregarCursos().then(setCursos).catch(() => setCursos(c => c ?? []));
    return aoAtualizar(n => setCursos(cursosDe(n)));
  }, []);
  useEffect(() => { document.title = t.doc; return () => { document.title = "Robô Global · Natação e triathlon"; }; }, [t]);
  return <div className="rg-store">
    <section className="rg-store-hero"><div className="rg-store-inner"><h1>{t.title}</h1><p>{t.lead}</p></div></section>
    <div className="rg-store-inner rg-store-body">
      {cursos === null ? <p role="status">{t.loading}</p>
        : cursos.length === 0 ? <p>{t.vazio}</p>
        : <div className="rg-escolhas">{cursos.map(a => <CartaoCurso key={a.id} a={a} lang={lang} />)}</div>}
      <Achados origem="cursos" />
    </div>
  </div>;
}
