# HANDOFF — Robô Global (atualizado em 01/12/2026)

## Pronto e funcionando (no ar)
- Site só de **natação e triathlon**: 5 temas, 13 dores, 39 produtos de marcas conhecidas. Início →
  tema → dor; abre em <0,1 s após a 1ª carga (catálogo guardado no aparelho, `rg_catalogo_v2`).
- **Amazon** nos 39 produtos (busca do modelo + `tag=roboglobal-20`, sem foto/preço por regra do programa).
- **Mercado Livre** nos 39 produtos: 8 com link do Gerador e 31 com link automático para a busca, com
  `matt_word=naan132272&matt_tool=15121216` (publicado em 01/12/2026, PR #27).
- **Hotmart**: seção "Para aprender mais" com 4 afiliações (conta "CI"):
  Primeiros Nados `B108699498G` (natacao-basico), Guia da maratona aquática `H108699506S`
  (aguas-abertas), Os segredos do corredor de sucesso `B108699484F` e Corrida de rua `O108699514X`
  (corrida-triathlon). Saída por `/r/{id}` com `sck`; testada no ar (302 para go.hotmart.com).
- **Webhook Hotmart** "Robo Global Core V1" → `https://api.roboglobal.com.br/webhooks/hotmart`
  (todos os 5 produtos, 6 eventos). O teste da Hotmart chegou (200) e foi validado pelo hottok.
- Rastreio de cliques por canal (`/r/{id}` + utm_*), painel `/admin`, achados da semana (LGPD) +
  `/cancelar`, "Isso te ajudou?", página Sobre, ícone/manifesto. 46 testes passando.

- **Correção 01/12/2026 (catálogo guardado)**: quem já tinha visitado via a cópia antiga do
  catálogo (sem a Hotmart) e a tela não se atualizava. Agora a chave é `rg_catalogo_v3` (a v2 é
  apagada) e as telas se redesenham quando chega a versão nova (`aoAtualizar` em `web/src/problemas.ts`).
  A seção "Para aprender mais" fica nas 3 dores com curso (natacao-basico, aguas-abertas,
  corrida-triathlon) e, desde 01/12, também na página inicial com os 4 cursos (`cursosDe` junta
  todos, sem repetir). Pedido do dono: "não localizei nada de Hotmart no site".
- **Dois tipos de item, com nomes fixos (01/12/2026, pedido do dono)**: **🛒 Equipamentos** (físicos,
  Amazon/Mercado Livre) e **🎓 Cursos e e-books** (digitais, acesso online pela Hotmart, sem frete).
  Menu: Equipamentos · Cursos e e-books · Sobre. Início com os dois atalhos; página `/cursos`;
  nas dores: "🛒 Equipamentos: três boas opções" e "🎓 Cursos e e-books sobre o tema".
  Cartão único de curso em `web/src/components/CartaoCurso.tsx` (📘 e-book / 🎓 curso).

## Em andamento / onde parou
- **API do Mercado Livre (preço/foto/frete)**: pedido ENVIADO em 01/12/2026 pelo formulário oficial
  (https://forms.gle/2Q39SStHLJNQLjuK9): usuário NAAN132272, uso pessoal, somente leitura, redirect
  `https://api.roboglobal.com.br/integracoes/mercadolivre/callback`. Resposta em até 10 dias; a app
  aparece em developers.mercadolivre.com.br/devcenter. Texto do pedido: `docs/pedido-openplatform-ml.md`.

## Próximos passos (prioridade)
1. Conferir no painel de afiliados do ML se os cliques dos 31 links automáticos aparecem. Se não
   aparecerem, gerar os links no Gerador e colocar em `LINKS_ML` (chave = `busca`).
2. Quando o ML aprovar a app: criar a rota `/integracoes/mercadolivre/callback` (OAuth), guardar o
   token no Render e mostrar preço, foto e frete nos produtos do ML.
3. Roteiro semanal da social media focado em natação/triathlon (links com utm por canal; "#publi").
4. Mais produtos digitais do nicho (Hotmart: basta afiliar e adicionar em `DIGITAIS`; Eduzz/Monetizze:
   ligar o postback quando houver o 1º produto).
5. Calendário de provas e calculadoras (ritmo/100 m, piscina 25/50 m).
6. Amazon: preço e foto depois de 3 vendas em 180 dias (contagem desde 23/11/2026).

## Decisões e motivos
- Nicho único (natação + triathlon): público apaixonado, compra recorrente, autoridade Cremeni/AGP.
- Curadoria manual: a seleção automática por palavra-chave trazia itens absurdos (cara de golpe).
- Links para a BUSCA do modelo: nunca quebram; outras compras na sessão também comissionam.
- ML automático em vez de esperar o Gerador: o dono não tem como gerar 31 links pelo celular.
- Natflix Fitness fora do site: afiliado, mas fora do nicho (treino feminino em casa).
- Textos dos cursos só com o que foi verificado (páginas da Hotmart); sem promessa.
- Hotmart na conta "CI" já existente (decisão do dono, 27/11/2026).
- Webhook não volta venda de reembolsada para aprovada (o teste da Hotmart repete sempre a mesma venda
  fictícia `HP16015479281022`, por isso só aparecem 4 dos 6 avisos de teste).
- Importação de catálogos desligada (`IMPORTAR_CATALOGOS=0`): deixava o banco lento.

## Problemas conhecidos e tentativas
- **E-mail "ROBÔ GLOBAL B1 Core Smoke: All jobs have failed" (repo legado `cremeni25/robo`)**: o teste
  agendado (a cada 6 h) checava rotas do antigo B1/Core e falhava desde 09/11/2026; o site estava normal.
  Em 21/12/2026 o teste foi reescrito para checar o site atual (health, catálogo, `/r`, `/`, `/cursos`,
  `/sobre`) — PR cremeni25/robo#24 (passa localmente; falta o merge).
- Comissão dos links automáticos do ML não confirmada: o ML mostra verificação de conta a robôs.
- Páginas `*.hotmart.host` (Valdir, Corrida de rua) não abrem daqui. `O108699514X` = Corrida de rua
  por eliminação; descrições desses dois são genéricas.
- Token Awin retorna 401 (Awin sem uso no foco atual).
- Serviços antigos no Render não suspensos (core-v1, cms, dashboard, landing, robo-global-api web);
  só o dono decide. O webhook "Robo Global AI" da Hotmart ainda aponta para serviço antigo (deixado).

## Integrações e configurações (sem segredos)
- Render: `robo-global-api-v2` (srv-d4q9s2chg0os738617o0, api.roboglobal.com.br) e
  `robo-global-frontend` (srv-d5o47smmcj7s73ajdqi0, www.roboglobal.com.br); deploy automático do `main`.
- Supabase: projeto `lnftqpxrnuushzkuuete` (tabelas `rg_*`: rg_ofertas, rg_cliques, rg_conversoes,
  rg_conversao_eventos, rg_inscricoes, rg_feedback, rg_config com `problemas_escolhas`).
- Variáveis no Render (só nomes): ADMIN_TOKENS, DATABASE_URL, ANTHROPIC_API_KEY, HOTMART_HOTTOK,
  EDUZZ_WEBHOOK_*, MONETIZZE_WEBHOOK_*, ADMITAD_*, AWIN_*. Código: AMAZON_TAG=roboglobal-20,
  IMPORTAR_CATALOGOS=0, PROBLEMAS_AUTOMATICO=0, IA_TETO_TESTE_USD=5, IA_FRACAO_COMISSAO=0.10.
- Afiliados: Amazon `roboglobal-20`; Mercado Livre usuário/etiqueta NAAN132272 (`naan132272`,
  ferramenta 15121216); Hotmart conta "CI".
- Ambiente da sessão na nuvem ("robo-global"): rede liberada para Render, roboglobal, Awin, Hotmart,
  Mercado Livre (lista/www/developers) e drive.google.com; chave do Render injetada pelo proxy.

## Repositórios
- `cremeni25/robo-global-human-dashboard`: único repositório ativo (api + web + docs).
- Legado, sem uso no site atual: `cremeni25/robo` (core-v1), `robo-global`, `robo-global-api`,
  `robo-global-dashboard` (redirect antigo do Natflix), `robo-global-frontend`, `robo-global-landing`
  (landing antiga do Natflix).
