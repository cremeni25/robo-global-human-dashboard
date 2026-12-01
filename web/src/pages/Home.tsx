import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { aoAtualizar, carregarCursos, carregarTemas, catalogoImediato, cursosDe } from "../problemas";
import type { Aprender, Tema } from "../problemas";
import Achados from "../components/Achados";
import { ultimoTema } from "../rastreio";
import CartaoCurso from "../components/CartaoCurso";

const copy = {
  pt: { title: "O que você quer resolver no seu treino hoje?",
    lead: "Natação e triathlon. Escolha um tema e encontre o seu caso: explicamos o que considerar e indicamos três boas opções de marcas conhecidas.",
    loading: "Carregando…", error: "Não foi possível carregar agora. Tente de novo em instantes.", continuar: "Continuar em",
    equip: "🛒 Equipamentos", equipLead: "Itens para treinar e competir. Escolha um tema e compare o preço na Amazon e no Mercado Livre.", cursos: "🎓 Cursos e e-books", cursosLead: "Conteúdo digital para aprender. Acesso online pela Hotmart, sem frete.", verCursos: "Ver todos os cursos e e-books →" },
  en: { title: "What do you want to solve in your training today?",
    lead: "Swimming and triathlon. Pick a topic and find your case: we explain what to consider and suggest three good options from trusted brands.",
    loading: "Loading…", error: "We couldn't load this right now. Please try again shortly.", continuar: "Continue with",
    equip: "🛒 Gear", equipLead: "Items to train and race. Pick a topic and compare prices on Amazon and Mercado Livre.", cursos: "🎓 Courses and e-books", cursosLead: "Digital content to learn. Online access via Hotmart, no shipping.", verCursos: "See all courses and e-books →" },
  es: { title: "¿Qué quieres resolver hoy en tu entrenamiento?",
    lead: "Natación y triatlón. Elige un tema y encuentra tu caso: te explicamos qué tener en cuenta y te sugerimos tres buenas opciones de marcas conocidas.",
    loading: "Cargando…", error: "No pudimos cargar ahora. Inténtalo de nuevo en unos instantes.", continuar: "Continuar en",
    equip: "🛒 Equipos", equipLead: "Artículos para entrenar y competir. Elige un tema y compara el precio en Amazon y Mercado Livre.", cursos: "🎓 Cursos y e-books", cursosLead: "Contenido digital para aprender. Acceso online por Hotmart, sin envío.", verCursos: "Ver todos los cursos y e-books →" },
};

export default function Home() {
  const { lang } = useLanguage(); const t = copy[lang];
  const [temas, setTemas] = useState<Tema[] | null>(() => catalogoImediato()?.temas ?? null);
  const [erro, setErro] = useState(false);
  const [cursos, setCursos] = useState<Aprender[]>(() => cursosDe(catalogoImediato()));
  useEffect(() => {
    const c = new AbortController();
    carregarTemas(c.signal).then(setTemas).catch(() => { if (!c.signal.aborted) setErro(true); });
    carregarCursos().then(setCursos).catch(() => undefined);
    const sair = aoAtualizar(n => { setTemas(n.temas); setCursos(cursosDe(n)); });
    return () => { c.abort(); sair(); };
  }, []);

  const ultimo = temas?.find(x => x.slug === ultimoTema());
  return <div className="rg-store rg-inicio">
    <section className="rg-store-hero"><div className="rg-store-inner">
      <h1>{t.title}</h1><p>{t.lead}</p>
      <div className="rg-tipos">
        <a className="rg-tipo" href="#equipamentos"><strong>{t.equip}</strong><span>{t.equipLead}</span></a>
        <Link className="rg-tipo" to="/cursos"><strong>{t.cursos}</strong><span>{t.cursosLead}</span></Link>
      </div>
      {ultimo && <Link className="rg-voltar rg-continuar" to={"/tema/" + ultimo.slug}>{t.continuar} {ultimo.icone} {ultimo.titulo[lang]} →</Link>}
    </div></section>
    <div className="rg-store-inner rg-store-body">
      {erro ? <p className="rg-catalog-feedback" role="alert">{t.error}</p>
        : !temas ? <p className="rg-store-loading" role="status">{t.loading}</p>
        : <><header className="rg-tipo-head" id="equipamentos"><h2>{t.equip}</h2><p>{t.equipLead}</p></header>
        <nav className="rg-temas" aria-label={t.equip}>
          {temas.map(tm => <Link key={tm.slug} className={"rg-tema-botao" + (tm.slug === "presentes" ? " rg-tema-destaque" : "")} to={"/tema/" + tm.slug}>
            <span className="rg-tema-icone" aria-hidden="true">{tm.icone}</span>
            <strong>{tm.titulo[lang]}</strong>
            <span className="rg-tema-casos">{tm.problemas.map(p => (p.curto || p.titulo)[lang]).join(" · ")}</span>
          </Link>)}
        </nav></>}
      {cursos.length > 0 && <section className="rg-aprender" aria-labelledby="cursos">
        <header className="rg-tipo-head"><h2 id="cursos">{t.cursos}</h2><p>{t.cursosLead}</p></header>
        <div className="rg-escolhas">{cursos.map(a => <CartaoCurso key={a.id} a={a} lang={lang} />)}</div>
        <p><Link className="rg-shelf-all" to="/cursos">{t.verCursos}</Link></p>
      </section>}
      <Achados origem="inicio" />
    </div>
  </div>;
}
