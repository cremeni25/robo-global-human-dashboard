"""Cursos e e-books (Hotmart) indicados em cada página de problema, abaixo dos produtos.

Afiliações confirmadas na conta Hotmart já existente. Cada hotlink é da conta e leva o
clique ao produto; a saída passa por /r/{id} e o parâmetro `sck` da Hotmart carrega o id do
clique, que volta no webhook de venda (conversions.normalizar_hotmart) e liga venda ao clique.
Natflix Fitness (também afiliado) fica fora: treino feminino em casa, fora do nicho.
"""
from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

from .models import Oferta, new_id

PLATAFORMA = "hotmart"
LOJA = "Hotmart"
PARAM_CLIQUE = "sck"

TIPOS = {
    "curso": {"pt": "Curso online", "en": "Online course", "es": "Curso online"},
    "ebook": {"pt": "E-book", "en": "E-book", "es": "E-book"},
}


def _d(chave: str, tipo: str, titulo: str, autor: str, hotlink: str, pt: str, en: str, es: str) -> dict[str, Any]:
    return {"chave": chave, "tipo": tipo, "titulo": titulo, "autor": autor, "hotlink": hotlink,
            "motivo": {"pt": pt, "en": en, "es": es}}


DIGITAIS: dict[str, list[dict[str, Any]]] = {
    "natacao-basico": [
        _d("primeiros-nados", "curso", "Curso Online Primeiros Nados", "Prof. Anaysis Santin",
           "https://go.hotmart.com/B108699498G",
           "Para pais de crianças de 1 a 7 anos: o básico da natação infantil de um jeito simples e seguro, por idade, com módulo extra para crianças com deficiência. Nota 5,0 na Hotmart.",
           "For parents of children aged 1 to 7: swimming basics in a simple, safe way, by age, with an extra module for children with disabilities. Rated 5.0 on Hotmart.",
           "Para padres de niños de 1 a 7 años: lo básico de la natación infantil de forma simple y segura, por edad, con módulo extra para niños con discapacidad. Nota 5,0 en Hotmart."),
    ],
    "aguas-abertas": [
        _d("maratona-aquatica", "ebook", "Guia prático da maratona aquática — Vol. 1", "Thiago Toshio Rebollo",
           "https://go.hotmart.com/H108699506S",
           "Da primeira maratona aquática à melhora de desempenho: dúvidas comuns, vídeos de exercícios e treinos por fase. Prefácio do medalhista olímpico Ricardo Prado.",
           "From your first open-water marathon to better performance: common questions, exercise videos and workouts by phase. Foreword by Olympic medalist Ricardo Prado.",
           "De la primera maratón acuática a mejorar el rendimiento: dudas comunes, videos de ejercicios y entrenamientos por fase. Prólogo del medallista olímpico Ricardo Prado."),
    ],
    "corrida-triathlon": [
        _d("corredor-de-sucesso", "curso", "Os segredos do corredor de sucesso", "Dr. Valdir Braga",
           "https://go.hotmart.com/B108699484F",
           "Curso online para quem quer evoluir na corrida.",
           "Online course for those who want to improve their running.",
           "Curso online para quien quiere mejorar en la carrera."),
        _d("corrida-de-rua", "ebook", "Corrida de rua: da teoria à prática", "",
           "https://go.hotmart.com/O108699514X",
           "E-book sobre a corrida de rua, da teoria à prática, para quem quer fazer da corrida um hábito.",
           "An e-book on road running, from theory to practice, for those who want running to become a habit.",
           "E-book sobre la carrera de calle, de la teoría a la práctica, para quien quiere hacer de correr un hábito."),
    ],
}


def aplicar(db: Session) -> int:
    """Cria/atualiza as ofertas da Hotmart (idempotente); o que sai da lista sai do ar."""
    existentes = {o.external_product_id: o for o in db.scalars(
        select(Oferta).where(Oferta.platform == PLATAFORMA, Oferta.source == "curadoria"))}
    usados: set[str] = set()
    criadas = 0
    for slug, itens in DIGITAIS.items():
        for it in itens:
            ext = f"digital:{it['chave']}"
            usados.add(ext)
            o = existentes.get(ext)
            if o is None:
                o = Oferta(id=new_id(), platform=PLATAFORMA, external_product_id=ext, source="curadoria")
                db.add(o)
                existentes[ext] = o
                criadas += 1
            o.title = it["titulo"][:200]
            o.description = it["motivo"]["pt"]
            o.translations = {l: {"title": it["titulo"], "description": it["motivo"][l]} for l in ("pt", "en", "es")}
            o.kind, o.provider, o.market, o.language, o.currency = "afiliado", LOJA, "BR", "pt", "BRL"
            o.destination_url = it["hotlink"]
            o.subid_param = PARAM_CLIQUE
            o.image_url, o.price = "", None
            o.category = f"curadoria > {slug} > digital"
            o.active = o.published = True
            flag_modified(o, "translations")
    for ext, o in existentes.items():
        if ext not in usados:
            o.active = False
    return criadas


def para_pagina(db: Session, slug: str) -> list[dict[str, Any]]:
    """Cursos e e-books da página, prontos para o site (saída sempre por /r/{id})."""
    itens = DIGITAIS.get(slug) or []
    if not itens:
        return []
    chaves = [f"digital:{it['chave']}" for it in itens]
    por_chave = {o.external_product_id: o for o in db.scalars(select(Oferta).where(
        Oferta.platform == PLATAFORMA, Oferta.external_product_id.in_(chaves),
        Oferta.active.is_(True), Oferta.published.is_(True)))}
    out = []
    for it, ch in zip(itens, chaves):
        o = por_chave.get(ch)
        if o is not None:
            out.append({"id": o.id, "titulo": it["titulo"], "autor": it["autor"], "tipo": TIPOS[it["tipo"]],
                        "motivo": it["motivo"], "url": f"/r/{o.id}"})
    return out
