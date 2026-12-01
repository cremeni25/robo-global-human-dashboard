import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
import { aoAtualizar, carregarCursos, carregarTemas, catalogoImediato, cursosDe } from "../problemas";
import type { Aprender, Tema } from "../problemas";
import Achados from "../components/Achados";
import { linkSaida, ultimoTema } from "../rastreio";

const copy = {
  pt: { title: "O que você quer resolver no seu treino hoje?",
    lead: "Natação e triathlon. Escolha um tema e encontre o seu caso: explicamos o que considerar e indicamos três boas opções de marcas conhecidas.",
    loading: "Carregando…", error: "Não foi possível carregar agora. Tente de novo em instantes.", continuar: "Continuar em",
    aprender: "Para aprender mais", aprenderLead: "Cursos online de natação, águas abertas e corrida, na Hotmart.", por: "por", conteudo: "Conhecer o conteúdo" },
  en: { title: "What do you want to solve in your training today?",
    lead: "Swimming and triathlon. Pick a topic and find your case: we explain what to consider and suggest three good options from trusted brands.",
    loading: "Loading…", error: "We couldn't load this right now. Please try again shortly.", continuar: "Continue with",
    aprender: "To learn more", aprenderLead: "Online courses on swimming, open water and running, on Hotmart.", por: "by", conteudo: "See the content" },
  es: { title: "¿Qué quieres resolver hoy en tu entrenamiento?",
    lead: "Natación y triatlón. Elige un tema y encuentra tu caso: te explicamos qué tener en cuenta y te sugerimos tres buenas opciones de marcas conocidas.",
    loading: "Cargando…", error: "No pudimos cargar ahora. Inténtalo de nuevo en unos instantes.", continuar: "Continuar en",
    aprender: "Para aprender más", aprenderLead: "Cursos online de natación, aguas abiertas y carrera, en Hotmart.", por: "por", conteudo: "Conocer el contenido" },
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
      {ultimo && <Link className="rg-voltar rg-continuar" to={"/tema/" + ultimo.slug}>{t.continuar} {ultimo.icone} {ultimo.titulo[lang]} →</Link>}
    </div></section>
    <div className="rg-store-inner rg-store-body">
      {erro ? <p className="rg-catalog-feedback" role="alert">{t.error}</p>
        : !temas ? <p className="rg-store-loading" role="status">{t.loading}</p>
        : <nav className="rg-temas" aria-label={t.title}>
          {temas.map(tm => <Link key={tm.slug} className={"rg-tema-botao" + (tm.slug === "presentes" ? " rg-tema-destaque" : "")} to={"/tema/" + tm.slug}>
            <span className="rg-tema-icone" aria-hidden="true">{tm.icone}</span>
            <strong>{tm.titulo[lang]}</strong>
            <span className="rg-tema-casos">{tm.problemas.map(p => (p.curto || p.titulo)[lang]).join(" · ")}</span>
          </Link>)}
        </nav>}
      {cursos.length > 0 && <section className="rg-aprender" aria-labelledby="aprender">
        <header className="rg-escolhas-head"><h2 id="aprender">🎓 {t.aprender}</h2></header>
        <p className="rg-aprender-lead">{t.aprenderLead}</p>
        <div className="rg-escolhas">{cursos.map(a =>
          <article className="rg-escolha" key={a.id}>
            <span className="rg-nivel">{a.tipo[lang]}</span>
            <h3 className="rg-escolha-titulo">{a.titulo}</h3>
            {a.autor && <small className="rg-loja">{t.por} {a.autor}</small>}
            <p className="rg-motivo">{a.motivo[lang]}</p>
            <small className="rg-loja">Hotmart</small>
            <a className="rg-retry rg-escolha-go" href={linkSaida(a.url)} target="_blank" rel="noopener noreferrer sponsored">{t.conteudo} ↗</a>
          </article>)}
        </div>
      </section>}
      <Achados origem="inicio" />
    </div>
  </div>;
}
