# HANDOFF — Robô Global (atualizado em 01/12/2026)

## Pronto e funcionando (no ar)
- Site só de **natação e triathlon**: 5 temas, 13 dores, 39 produtos (Speedo, Arena, Hammerhead,
  Garmin, Orca, Zone3, Giro, Mormaii, Mizuno, Asics, Max Titanium...). Início → tema → dor, com
  botões de voltar; abre em <0,1 s após a 1ª carga (catálogo guardado no aparelho, `rg_catalogo_v2`).
- Amazon em todos os 39 produtos (busca do modelo + `tag=roboglobal-20`, sem foto/preço por regra
  do programa). Mercado Livre em 39 de 39: 8 com link do Gerador e 31 com link
  automático (`link_ml_busca` em `api/app/curadoria_ml.py`), que vai para a busca do modelo e leva
  `matt_word=naan132272&matt_tool=15121216`, os mesmos parâmetros dos links gerados. O link do
  Gerador tem prioridade quando existe.
- Rastreio de cliques por canal (`/r/{id}` + utm_*), painel `/admin` (acesso lembrado no aparelho):
  Geral, Divulgação (links por canal), Páginas de problema, Público (inscritos e feedback), Custo IA.
- **Cursos e e-books da Hotmart** (01/12/2026): seção "Para aprender mais" nas páginas, em
  `api/app/curadoria_digital.py`. São 4 afiliações confirmadas: Primeiros Nados (natacao-basico),
  Guia da maratona aquática (aguas-abertas), Os segredos do corredor de sucesso e Corrida de rua
  (corrida-triathlon). A saída passa por `/r/{id}` com `sck=<id do clique>`, que volta no webhook.
  Natflix Fitness também está afiliado, mas fica fora do site (fora do nicho).
- Achados da semana (WhatsApp/e-mail com consentimento LGPD) + `/cancelar`; "Isso te ajudou?".
- Página Sobre com Cremeni e AGP Intelligence; rodapé "Uma iniciativa Cremeni" + aviso Amazon.
- Ícone próprio, manifesto, prévia de compartilhamento. 44 testes passando (SQLite e PostgreSQL).

## Em andamento / onde parou
- **Links automáticos do ML (01/12/2026)**: a comissão via `matt_word`/`matt_tool` em página de busca
  ainda NÃO foi confirmada. Esta sessão não alcança o ML (o proxy bloqueia). Conferir no painel de
  afiliados do ML se aparecem cliques vindos desses links; se não aparecerem, gerar os 31 no Gerador e
  colocar em `LINKS_ML` (chave = `busca`).
- **API do Mercado Livre (preço/foto/frete)**: bloqueada — DevCenter diz "No tenés permiso para crear
  aplicaciones". Pedido ENVIADO em 01/12/2026 pelo formulário oficial (usuário NAAN132272, uso pessoal, somente leitura); resposta em até 10 dias, no DevCenter. Ao aprovar: criar a rota /integracoes/mercadolivre/callback na API e ligar preço/foto/frete.
- **Hotmart**: hotlinks da conta "CI" lidos dos prints do dono; o destino de cada um foi conferido
  (Corrida de rua = `O108699514X`, por eliminação, porque a página `*.hotmart.host` não abriu daqui).
  Webhook "Robo Global Core V1" apontado para `https://api.roboglobal.com.br/webhooks/hotmart`
  (01/12/2026, pelo dono). Em 15:36 UTC chegaram 4 avisos (cancelada, expirada, chargeback,
  reembolso), aceitos com o token. Nenhum "Compra aprovada" chegou: conferir se o evento está marcado. Eduzz/Monetizze: ligar o postback quando houver o 1º produto.
- Rede da sessão: liberados go.hotmart.com, hotmart.com, pay.hotmart.com, lista/www.mercadolivre.com.br
  e drive.google.com. O ML responde a robôs com uma verificação de conta, então os links automáticos
  não podem ser abertos daqui.

## Próximos passos (prioridade)
0. (Feito em 01/12/2026: PR #27 publicado; no ar 39/39 produtos com ML e 4 cursos/e-books da Hotmart.) Acompanhar os cliques no painel do ML e as primeiras vendas.
1. Publicar os links automáticos do ML (merge no `main`) e conferir os cliques no painel de afiliados do ML.
2. Roteiro semanal da social media focado em natação/triathlon (links com utm por canal; "#publi").
3. Produtos digitais de natação/triathlon/psicologia do esporte (afiliação + postbacks Eduzz/Monetizze).
4. Calendário de provas e calculadoras (ritmo/100 m, conversão piscina 25/50 m) — motor de retorno.
5. Quando ML liberar API / Amazon liberar após vendas: preço, foto, "menor preço 30 dias", alertas,
   comparação entre lojas; cupons do ML no site.

## Decisões e motivos
- Nicho único esporte (natação+triathlon): público apaixonado, compra recorrente, autoridade Cremeni/AGP.
- Curadoria manual em vez de catálogo automático: a seleção por palavra-chave trazia itens absurdos
  (cara de golpe). Lojas da Admitad (estrangeiras/desconhecidas) fora do site.
- Links para a BUSCA do modelo (não anúncio): nunca quebram; outras compras na sessão também comissionam.
- Importação dos catálogos das redes desligada (`IMPORTAR_CATALOGOS=0`): deixava o banco lento.
- Sem página sobre comissão (escolha do dono); só a linha obrigatória no rodapé.
- Carraro e Geekbuying descartados (não agregam / pouco conhecidos no Brasil).

## Problemas conhecidos e tentativas
- Amazon: sem preço/foto até haver vendas (API oficial). Conta precisa de 3 vendas em 180 dias (desde 23/11/2026).
- ML DevCenter sem permissão (ver acima). Não consigo abrir meli.la/ML/imagens das lojas pelo ambiente
  da sessão (proxy) — o dono confere no celular.
- Token Awin retorna 401 (Awin sem uso no foco atual).
- Serviços antigos no Render não suspensos (core-v1, cms, dashboard, landing, robo-global-api web);
  webhook Hotmart ainda aponta para o core-v1 → mudar para `https://api.roboglobal.com.br/webhooks/hotmart`.

## Integrações e configurações (sem segredos)
- Render: `robo-global-api-v2` (srv-d4q9s2chg0os738617o0, api.roboglobal.com.br) e
  `robo-global-frontend` (srv-d5o47smmcj7s73ajdqi0, www.roboglobal.com.br); deploy do `main`.
- Supabase: projeto `lnftqpxrnuushzkuuete` (tabelas `rg_*`, ex.: rg_ofertas, rg_cliques,
  rg_inscricoes, rg_feedback, rg_config com `problemas_escolhas`, `catalogo_ia`).
- Variáveis no Render (só nomes): ADMIN_TOKENS, DATABASE_URL, ANTHROPIC_API_KEY, HOTMART_HOTTOK,
  EDUZZ_WEBHOOK_*, MONETIZZE_WEBHOOK_*, ADMITAD_*, AWIN_*. Configs de código: AMAZON_TAG (padrão
  roboglobal-20), LOJAS_CONFIAVEIS (vazio), IMPORTAR_CATALOGOS=0, PROBLEMAS_AUTOMATICO=0,
  IA_TETO_TESTE_USD=5, IA_FRACAO_COMISSAO=0.10.
- Hotmart: conta já existente (iniciais "CI"), usada por decisão do dono.
- Afiliados: Amazon Associados `roboglobal-20` (dados fiscais PF concluídos); Mercado Livre
  etiqueta `naan132272` (identidade validada; comissões no Mercado Pago da conta Anderson).

## Repositórios
- `cremeni25/robo-global-human-dashboard`: único repositório ativo (api + web + docs).
- Legado: `cremeni25/robo` (branch `rebuild/core-v1`, serviço core-v1) — não usado no site atual.
