"""Curadoria de natação e triathlon: marcas conhecidas, com os IDs de afiliado da Amazon e do Mercado Livre."""
from fastapi.testclient import TestClient

from app.curadoria import CURADORIA, REFERENCIAS, aplicar
from app.main import create_app
from app.problemas import TEMAS


def test_curadoria_natacao_e_triathlon(settings):
    settings.amazon_tag = "roboglobal-20"
    settings.lojas_confiaveis = []  # só curadoria vai ao público
    client = TestClient(create_app(settings, start_scheduler=False), follow_redirects=False)

    # todo problema do site tem 3 escolhas na curadoria
    slugs = {p["slug"] for t in TEMAS for p in t["problemas"]}
    assert slugs == set(CURADORIA) | set(REFERENCIAS) and all(len(v) == 3 for v in CURADORIA.values())
    assert all(c.split(":")[0] in CURADORIA for v in REFERENCIAS.values() for c in v)

    temas = client.get("/public/problemas").json()["temas"]
    assert [t["slug"] for t in temas] == ["natacao", "triathlon", "treino", "nutricao", "mente"]
    # nenhum produto aparece em duas páginas
    buscas = [it["busca"].lower() for itens in CURADORIA.values() for it in itens]
    assert len(buscas) == len(set(buscas))
    pag = client.get("/public/problemas/oculos-natacao").json()["data"]
    titulos = [e["oferta"]["title"] for e in pag["escolhas"]]
    assert titulos == ["Óculos de natação Hammerhead Vortex", "Óculos Speedo Vanquisher 2.0", "Óculos Arena Cobra Ultra Swipe"]
    assert pag["escolhas"][0]["oferta"]["translations"]["en"]["title"] == "Hammerhead Vortex goggles"

    # o clique passa pelo rastreio e chega na Amazon com o ID de Associado
    r = client.get(pag["escolhas"][1]["oferta"]["url"], params={"utm_source": "instagram"})
    assert r.status_code in (302, 307)
    assert r.headers["location"].endswith("Speedo+Vanquisher+2.0&tag=roboglobal-20")

    # produtos com link do Mercado Livre gerado mostram as duas lojas, com a etiqueta de afiliado
    creatina = client.get("/public/problemas/proteina-creatina").json()["data"]["escolhas"][0]["lojas"]
    assert [l["loja"] for l in creatina] == ["Amazon", "Mercado Livre"]
    from app.curadoria_ml import LINKS_ML
    assert client.get(creatina[1]["url"]).headers["location"] == LINKS_ML["creatina monohidratada Max Titanium 300g"]

    # aplicar de novo não duplica nada
    with client.app.state.sessionmaker() as db:
        assert aplicar(db, settings)["ofertas_criadas"] == 0
    from app.models import Oferta
    with client.app.state.sessionmaker() as db:
        assert db.query(Oferta).filter(Oferta.platform == "amazon").count() == 3 * len(CURADORIA)
        com_link = sum(len(itens) for itens in CURADORIA.values())
        assert db.query(Oferta).filter(Oferta.platform == "mercadolivre").count() == com_link


def test_link_ml_sem_gerador_usa_busca_com_etiqueta():
    from app.curadoria_ml import LINKS_ML, link_ml
    assert link_ml("óculos Speedo Vanquisher 2.0") == (
        "https://lista.mercadolivre.com.br/oculos-speedo-vanquisher-2.0?matt_word=naan132272&matt_tool=15121216")
    assert link_ml("creatina monohidratada Max Titanium 300g") == LINKS_ML["creatina monohidratada Max Titanium 300g"]


def test_cursos_e_ebooks_hotmart_nas_paginas(settings):
    settings.amazon_tag = "roboglobal-20"
    settings.lojas_confiaveis = []
    client = TestClient(create_app(settings, start_scheduler=False), follow_redirects=False)
    aguas = client.get("/public/problemas/aguas-abertas").json()["data"]["aprender"]
    assert [a["titulo"] for a in aguas] == ["Guia prático da maratona aquática — Vol. 1"]
    assert len(client.get("/public/problemas/corrida-triathlon").json()["data"]["aprender"]) == 2
    assert client.get("/public/problemas/oculos-natacao").json()["data"]["aprender"] == []
    # saída rastreada: hotlink da conta + id do clique no sck (volta no webhook de venda)
    r = client.get(aguas[0]["url"])
    assert r.status_code in (302, 307)
    assert r.headers["location"].startswith("https://go.hotmart.com/H108699506S?sck=")
    from app.curadoria_digital import DIGITAIS
    from app.models import Oferta
    with client.app.state.sessionmaker() as db:
        total = sum(len(v) for v in DIGITAIS.values())
        assert db.query(Oferta).filter(Oferta.platform == "hotmart", Oferta.active.is_(True)).count() == total
