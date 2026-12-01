import { Link, Outlet, useLocation } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext";
const labels={pt:["🛒 Equipamentos","🎓 Cursos e e-books","Sobre"],en:["🛒 Gear","🎓 Courses & e-books","About"],es:["🛒 Equipos","🎓 Cursos y e-books","Acerca de"]};
const rodape={pt:"Uma iniciativa Cremeni. Equipamentos vendidos e entregues pelas lojas parceiras Amazon e Mercado Livre; cursos e e-books pela Hotmart. Como Associado da Amazon, o Robô Global recebe por compras qualificadas.",en:"A Cremeni initiative. Gear sold and shipped by partner stores Amazon and Mercado Livre; courses and e-books via Hotmart. As an Amazon Associate, Robô Global earns from qualifying purchases.",es:"Una iniciativa de Cremeni. Equipos vendidos y enviados por las tiendas asociadas Amazon y Mercado Livre; cursos y e-books por Hotmart. Como Afiliado de Amazon, Robô Global recibe ingresos por compras válidas."};
export default function LayoutGlobal(){
 const {lang,setLang}=useLanguage();const loc=useLocation();
 const nav=[["/",""],["/cursos",""],["/sobre",""]];
 return <div className="rg-shell"><header className="rg-header"><div className="rg-header-inner">
 <Link className="rg-brand" to="/" aria-label={lang==="pt"?"Robô Global, início":lang==="en"?"Robô Global, home":"Robô Global, inicio"}><span className="rg-brand-icon">✳</span><span>ROBÔ <strong>GLOBAL</strong><small>BY CREMENI</small></span></Link>
 <nav className="rg-nav" aria-label={lang==="pt"?"Navegação principal":lang==="en"?"Main navigation":"Navegación principal"}>{nav.map(([url],i)=><Link key={url} className={loc.pathname===url?"rg-nav-active":""} to={url}>{labels[lang][i]}</Link>)}</nav>
 <div className="rg-languages" aria-label={lang==="en"?"Language":"Idioma"}>{(["pt","en","es"] as const).map(code=><button key={code} type="button" aria-pressed={lang===code} className={lang===code?"rg-lang-active":""} onClick={()=>setLang(code)}>{code.toUpperCase()}</button>)}</div>
 </div></header><main><Outlet/></main><footer className="rg-rodape">✳ Robô Global · {rodape[lang]}</footer></div>
}
