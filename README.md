# Seja Unique

Site oficial da Unique Consultoria Comercial e o Blog Seja Unique.

- `index.html`: site da Unique (página inicial).
- `assets/`: fotos do site.
- `blog/index.html`: layout do blog.
- `blog/posts.js`: nome do blog, links e todos os posts.
- `blog/assets/`: fotos dos posts.
- Banner de material no meio do post (isca de lead): `[material: Título | Texto | assets/foto.jpg | item 1; item 2 | Texto do botão](/pagina/)` em um parágrafo só. Vira um cartão escuro com a foto, a lupa animada, a lista e o botão verde.

Cada envio para a branch `main` é publicado automaticamente na Vercel.

## Posts arquivados (prontos, mas não publicados)

- Ficam em `window.POSTS_ARQUIVADOS`, no fim de `blog/posts.js`. Não aparecem no blog, na home, nos links, na newsletter nem em /instagram/.
- Prévia: `https://sejaunique.com/blog/?previa#<slug>` (mostra a faixa "Post arquivado · prévia").
- Para publicar: mova o post para dentro de `window.POSTS` com a data do dia e rode `python3 tools/gerar_paginas.py` e `python3 tools/instagram_pagina.py`.

## Calculadora "Quanto custa cada venda?" (`/quanto-custa-cada-venda/`)

- `quanto-custa-cada-venda/index.html`: página com cabeçalho e rodapé do site e o cadastro (material `quanto-custa-cada-venda` em `api/material.js`).
- `quanto-custa-cada-venda/app/`: a calculadora em tela cheia (uma pergunta por tela). Abre para quem já se cadastrou neste aparelho, para clientes logados e para o admin; os outros voltam para o cadastro.
- Seções com link direto: `app/#cac`, `#comissao`, `#final`, `#ote`, `#bonificacao`, `#trabalhista`.
- Post arquivado: `quanto-custa-cada-venda`. Carrossel: `instagram/quanto-custa-cada-venda/`, estilo planilha (`tools/carrossel_planilha.py`), palavra CONTA.

## Ferramenta "Cargos do time comercial" (`/cargos-comerciais/`)

- 7 cargos no cenário de atacado: `sdr`, `social`, `jr`, `pl`, `sr`, `sup`, `ger`. Para cada um: quanto pagar (convencional, OTE ou comparação), como contratar, o que faz, rotina e maiores erros.
- Link direto: `/cargos-comerciais/#sup` ou `#sup/erros` (abas: `contratar`, `fazer`, `rotina`, `erros`).
- Todo o conteúdo, os valores iniciais e a tabela de mercado (`window.MERCADO`, com fonte e data) ficam em `cargos-comerciais/cargos.js`. As contas e a tela ficam no `index.html`.
- A explicação de cada campo (o que é, exemplo e dica) fica em `cargos-comerciais/dicas.js`. O exemplo usa os números da tela.
- Aba "OTE e a lei" (`#sup/lei`): regras, fontes, checklist e data da conferência em `cargos-comerciais/lei.js`. A minuta do aditivo é montada no `index.html`. Revisar quando TST ou STF mudarem (Temas 65, 57, 210 e 289 do TST; 1.389 do STF).
- `/cargos-comerciais/#cadeira`: chamada para o produto pago O Preço do Vendedor (checkout da Kiwify). A versão grátis da conta saiu em 28/12/2026.
- Aberta, sem cadastro e com `noindex`. Dados salvos no aparelho (`cargos-v1`, `cargos-v1-casos`).
- `/remuneracao-lideranca/` (versão antiga, só supervisor e gerente) redireciona para cá.
- Capa: `assets/og/cargos-comerciais.jpg`.

## Produto "O Preço do Vendedor", antes "Calculadora da Cadeira" (`/calculadora-da-cadeira/`)

- Página de vendas: `/oprecodovendedor/` (modelo do Bate Meta; checkout `pay.kiwify.com.br/MnDlgpk`, R$ 97).
- Página independente, em um arquivo só, para venda como low ticket. Sem cabeçalho, rodapé nem nome da Unique, e com `noindex`. Acesso: `middleware.js` + `api/cadeira.js`. O webhook da Kiwify (`https://sejaunique.com/api/cadeira`) libera o e-mail do comprador, que entra em `/calculadora-da-cadeira/entrar/`; reembolso e chargeback retiram. A trava só liga com a variável `KIWIFY_WEBHOOK_TOKEN` na Vercel (o token do webhook); sem ela, a página fica aberta. O produto é reconhecido por ter "Preço do Vendedor" ou "cadeira" no nome ou pelo id em `KIWIFY_PRODUTO_CADEIRA`.
- Conta: (salários + encargos + benefícios + espaço rateado por pessoa + ferramentas) ÷ quem vende. Dados salvos no aparelho (`cadeira-v1`).

## Produto "Máquina de Indicação" (`/maquinadeindicacao/`)

- Página de vendas: `/maquinadeindicacao/` (modelo do Bate Meta). Para abrir as vendas, preencha `PRECO` e `CHECKOUT` no fim do `index.html` e tire o `noindex`. Sem os dois, mostra "Vendas abrem em breve".
- Curso: `/maquinadeindicacao/acesso/`, 10 aulas com exercícios e plano final. Conteúdo no array `L`. Respostas salvas no aparelho (`maquina-indicacoes-v1`).
- Videoaulas: `acesso/aulas/aulaN.mp4` e `aulaN.jpg`, e o número em `PRONTAS`.
- Acesso: `middleware.js` + `api/maquina.js`, igual ao Bate Meta (e-mail da compra em `/entrar/`, até 2 aparelhos). Webhook da Kiwify: `https://sejaunique.com/api/maquina`, com o token em `KIWIFY_TOKEN_MAQUINA` na Vercel. Sem o token, só o admin entra. Reconhece o produto por "Máquina de Indicação" no nome ou por `KIWIFY_PRODUTO_MAQUINA`.

## Produto "Os 04 Pilares Comerciais" (`/pilarescomerciais/`)

- Página de vendas: `/pilarescomerciais/`, R$ 27. Para abrir as vendas, preencha `CHECKOUT` no fim do `index.html` e tire o `noindex`.
- Curso: `/pilarescomerciais/acesso/`, 8 aulas. Os pilares são explicados só pela analogia das quatro pessoas (sem carro nem rodas). Conteúdo no array `L`. Respostas salvas no aparelho (`pilares-comerciais-v1`).
- Acesso: `middleware.js` + `api/pilares.js`, igual à Máquina de Indicação. Webhook da Kiwify: `https://sejaunique.com/api/pilares`, token em `KIWIFY_TOKEN_PILARES` na Vercel. Reconhece o produto por "Pilares Comerciais" no nome ou por `KIWIFY_PRODUTO_PILARES`.
- Amostra grátis com cadastro: `/quatro-rodas/` (material `quatro-rodas`, etiqueta antiga mantida).

## Ferramenta "Catálogo que vende" (`/catalogo-que-vende/`)

- Isca com cadastro (material `catalogo-que-vende` em `api/material.js`), com duas trilhas: `varejo` (varejo e e-commerce) e `personalizado` (personalizado e uniformes). Link direto da trilha: `/catalogo-que-vende/?s=varejo` ou `?s=personalizado`.
- Seções: raio-x com nota, os 6 tipos de foto e vídeo, gerador da lista de fotos (copia para o fotógrafo), estrutura página a página, ficha do produto com prévia, case que vende (catálogo + case) com prévia e pedido de depoimento, formato e envio, plano de 4 semanas e erros.
- Todo o conteúdo das trilhas fica no objeto `TRILHAS`, no fim do `index.html`. Base: material do Notion (Modelo Catálogo de Venda, Bella Ravenna, Catálogo Brasil Texana, Tendas Aluban).
- Capa de compartilhamento: `assets/og/catalogo-que-vende.jpg` (entrada em `tools/og_cliente.py`). Palavra no Instagram: CATÁLOGO (reserva em `api/instagram.js`; incluir também na planilha de iscas).

## Manual "Catálogo com IA" (`/catalogo-com-ia/`)

- Isca com cadastro (material `catalogo-com-ia` em `api/material.js`), trilhas `varejo` e `personalizado` (`?s=varejo` / `?s=personalizado`). Ligada à ferramenta Catálogo que vende: cartão na seção 02 do catálogo e cartão de volta no fim do manual.
- Seções: qual IA para quê (Gemini, ChatGPT, Meta AI, Claude, editor de vídeo), foto base no celular, prompts de foto, gerador de prompt, prompts de vídeo, prompts de texto para o Claude, checklist de conferência e passo a passo em 7 passos.
- Prompts no objeto `TRILHAS` (fim do `index.html`): `{campo}` é trocado pelo valor do gerador; `[texto]` aparece destacado para o usuário trocar. A trava `FIEL` vai em todo prompt que mexe na peça.
- Capa: `assets/og/catalogo-com-ia.jpg`. Palavra no Instagram: "catálogo IA" (reserva em `api/instagram.js`; incluir na planilha de iscas).

## Ferramenta "Material de apoio que vende" (`/material-de-apoio/`)

- Isca com cadastro (material `material-de-apoio`), 3 trilhas: `varejo`, `atacado`, `personalizado` (`?s=`).
- 18 materiais em 5 momentos da venda (atrair, apresentar, convencer, comprar, recomprar). Cada cartão tem `data-t` com as trilhas em que aparece; trechos só de uma trilha usam `data-only` ou a classe `so-pers`.
- Raio-x do kit no topo (salvo no aparelho), sincronizado com o "Já temos" de cada cartão.
- Fotos de exemplo em `assets/catalogo/` (lookbook, conceito, referencia, kit, tecido). O Catálogo que vende aponta para esta página.

## E-book "Doa a Quem Doer" (`/doa-a-quem-doer/`)

- E-book em quadrinhos do Método C.R.M. (vendedor, gestor, dono), com cadastro (material `doa-a-quem-doer` em `api/material.js`) e autodiagnóstico de 15 perguntas (nota de 0 a 15, salva no aparelho).
- O botão "Ver meu resultado e agendar o diagnóstico" manda a nota para `POST /api/material {a:'nota'}` (só de quem já se cadastrou), grava em `mat:nota:doa-a-quem-doer:<email>` e `mat:notas`, avisa o Carlos no app e abre a agenda do Google.
- Páginas de HQ em `doa-a-quem-doer/img/` (capa, p1a…p3b). Capa de compartilhamento: `assets/og/doa-a-quem-doer.jpg`.

## Prévia dos links (WhatsApp, Instagram, LinkedIn)

Depois de publicar ou editar um post, rode `python3 tools/gerar_paginas.py`.
Ele cria `blog/<slug>/`, com a capa do post como imagem da prévia.
O link para compartilhar um post é `https://sejaunique.com/blog/<slug>/`.

## Instagram (carrossel ou post único)

Recomeço em 11/10: todos os layouts antigos (impacto, duotone, temas de `tools/estilos.py`) foram descartados como referência. Não usar Canva nem gerador de imagem: tudo é desenhado em código.

Gerador atual: `tools/carrossel.py`, na pegada do bloco do Alda.CRM no relatório do diagnóstico, com as cores da Unique.
- Fundo claro com brilhos suaves (magenta, verde, marinho), cards brancos com sombra, selos em pílula, botão "Arraste" com volume, o "I" da marca como mascote.
- Montserrat do black ao fino itálico. Cores com significado: verde = afirmação, magenta = negação, marinho = estrutura.
- Ícones Tabler de traço fino guardados em `tools/icones/` (funciona sem internet).

1. Escreva `instagram/<slug>/slides.json` (tipos: capa, lista, piramide, frase, versus, passos, numero, cta; marcações no texto: `==grifo==`, `++verde++`, `--magenta--`, `//itálico fino//`, `**negrito**`).
2. `python3 tools/carrossel.py <slug>` gera as imagens 1080x1350 e a `legenda.txt`.
3. `python3 tools/instagram_pagina.py` atualiza a página https://sejaunique.com/instagram/.

**Variar o layout:** o Carlos pediu (23/10) para não repetir sempre o mesmo layout. Alterne os geradores e crie novos quando fizer sentido:
- `tools/carrossel.py`: claro, cards brancos (modelo Dra. Laura).
- `tools/editorial.py`: escuro, foto sangrada e tipografia condensada (palestra Textil Club).
- `tools/carrossel_lupa.py`: pôster escuro com foto panorâmica que continua entre os slides, lupa e etiquetas; cores cheias (cliente x lead, zona, equação, número). Usado em `antes-do-desconto`.

- `tools/carrossel_holerite.py`: fundo escuro com grade, holerite em papel claro com borda picotada, pontilhado até o valor e carimbo; tipos capa, soma, versus, pilares, regras, numero, cta. Gera também a capa do blog 16:9 (`capa_blog` no slides.json). Usado em `voce-paga-pela-venda`.

- `tools/carrossel_cracha.py`: fundo marinho pontilhado, cada slide é um crachá de evento pendurado num cordão verde; capa com foto e etiquetas de nome; tipos capa, frase, versus, passos, chat, lista, cta. Gera a capa do blog 16:9 (`capa_blog`). Usado em `mesas-que-se-abrem` (network, isca `/mesa-aberta/`, palavra MESA).

- `tools/carrossel_planilha.py`: cada slide é uma aba de planilha (.xlsx): barra de fórmula, grade com letras e números, célula selecionada com alça, gráfico inserido, comentário de célula amarelo e as abas embaixo marcando a parte do carrossel; tipos capa, tabela, grafico, versus, formula, checklist, cta. Usado em `quanto-custa-cada-venda` (palavra CONTA).
- `tools/carrossel_caderneta.py`: cada slide é uma página da caderneta do vendedor (espiral, papel pautado, margem magenta), título em Montserrat e anotações à mão em Caveat, marca-texto verde, riscado magenta, post-it verde, ficha de cliente e print colado com fita; tipos capa, lista, versus, postit, ficha, frase, metodo, print, cta. Usado em `venda-e-relacao` (palavra RELAÇÃO).
- `tools/carrossel_fio.py`: um fio verde de conexão atravessa todos os slides sem interrupção (sai pela direita na mesma altura em que entra no próximo); capa com plugue solto, nó numerado em cada elo, último slide com o plugue na tomada; fundo marinho com grade. Gera a capa do blog 16:9 (`capa_blog`). Tipos capa, frase, elo, virada, cta. Usado em `conexao-nao-e-carisma` (isca `/conexao/`, palavra CONEXÃO).

**Regra do Carlos (19/11): nenhum carrossel repete o estilo de outro.** Cada carrossel novo ganha um gerador novo, com conceito ligado ao tema; só as cores e a tipografia da Unique se mantêm.

Modelo APROVADO pelo Carlos em 11/10: carrossel da Dra. Laura Scher (maslow-e-o-poder-da-imagem). Todos os próximos carrosséis seguem este gerador. Máximo de 2 fotos por carrossel.

## Diagnóstico de Maturidade Comercial

- `diagnostico/index.html`: formulário por etapas (https://sejaunique.com/diagnostico/). As perguntas ficam no array `ETAPAS`, no topo do script.
- `api/diagnostico.js`: guarda cada diagnóstico no mesmo Redis do blog (lista `diag:lista`).
- `diagnostico/painel/`: painel interno com a lista de respostas e botão de copiar. Precisa da variável `DIAG_SENHA` na Vercel (é a senha do painel).
- Etapas 9 a 12 avaliam os 4 pilares comerciais (prospecção, recuperação, fidelização e nutrição) com Sim / Em parte / Não. O envio já inclui o score de cada pilar (Sim = 20, Em parte = 10, Não = 0; até 100) e o score geral, que aparecem no painel.
- O visual (opção C, cartões) é gerado a partir de um modelo; para mudar perguntas, edite o array `ETAPAS` no próprio `index.html`.
- Se o envio falhar, o cliente manda as respostas preenchidas pelo WhatsApp, então nada se perde.

### Relatório e e-mail
- `diagnostico/motor.js`: a lógica de consultor. Calcula as notas (4 pilares + estrutura), o estágio, o retrato (pico, afundamento, desequilíbrio), os gargalos e escolhe 2 ações por pilar + 2 de estrutura a partir das respostas mais fracas. Os textos das ações ficam aqui.
- `diagnostico/relatorio/?r=TOKEN`: relatório interativo de cada empresa. Cada diagnóstico ganha um token secreto no envio; quem tem o link vê o relatório (sem e-mail, WhatsApp e CNPJ).
- `diagnostico/relatorio/?demo`: o mesmo relatório com respostas de exemplo.
- No painel: Ver relatório, Copiar link e E-mail pronto (HTML para colar na ferramenta de e-mail marketing, texto, assunto ou abrir no e-mail).

## Workspace Unique (`/area/admin/`)
Menu lateral com: Painel (controle e gestão), CRM (Kanban), Notificações (aprovações, comentários com lido/responder, leads sem acesso), Empresas (lista com filtros e exportação; ao abrir: pessoas, negócios, acesso, entregas, plano de ações), Contatos (Galeria com fotos ou Lista, com filtros e exportação; ao clicar abre a página inteira do contato em #contatos/<slug>|<email>, com linha do tempo, anotações `area:notas:<slug>`, cartões de negócio, blocos de ações delegadas (A fazer/Em andamento/Concluído/Cancelado) e a "Lista de Leitura · Adquirir Consciência" e o bloco Arquivos (posts do blog delegados à pessoa, `area:leit:<slug>`, que ela marca como lidos na área do cliente), voltar e anterior/próximo), Ações (tabela única), Propostas, Diagnósticos, Postagens, Videoaulas, Reuniões, Site e Alda.CRM.
- **Ações:** toda ação nasce sem cliente; na própria linha você marca um, vários ou todos. Cada cliente tem o próprio andamento e a própria data de entrega. Posts do blog aparecem como linhas prontas para compartilhar. O botão de agenda abre o Google Agenda com o evento preenchido.
- **Campos do CRM (modelo CRM B2B do Notion):** fonte única em `api/_area/campos.js`. *Empresa*: responsável, razão social, CNPJ, segmento, porte, tipo de cliente, grupo estratégico (G1–G5), frequência, status do cliente, site, e-mail, telefone, Instagram, LinkedIn, endereço, cidade, UF (+ dados do diagnóstico), com ID automático. *Pessoa* (ficha de cada contato): tipo de contato, cargo, grau de influência, Instagram, CPF, nascimento, sexo, endereço, cidade, UF, avaliou no Google, pedimos indicação, indicações. *Negócio* (vários por empresa, `area:neg:<slug>`): nome, responsável, valor, etapa (Lead → SAC), probabilidade, contatos, origem, campanha ofertada, fechou pela, datas (último contato, orçamento, fechamento esperado, próxima atividade, vendido, perda, entrega) e histórico automático. Preenchimento padronizado (`area/admin/crm-form.js`, usado no computador e no app): ao digitar o CNPJ, a Receita (BrasilAPI, reserva publica.cnpj.ws) preenche razão social, situação, abertura, CNAE, porte, endereço completo e sugere segmento (só da lista oficial de 31) e tempo de mercado; o CEP (ViaCEP, reserva BrasilAPI) preenche rua, bairro, estado e cidade; a cidade é uma lista do IBGE conforme o estado. Máscaras e validação de CNPJ/CPF (dígito verificador), CEP, telefone, e-mail, Instagram (@perfil) e site, conferidas também na API. Consultas em cache no Redis (`area:cache:*`). Foto de empresa e contato: o Instagram bloqueia consultas vindas do servidor (429/login/403, testado em produção), então a busca automática usa a conexão oficial da Meta (`api/_area/meta.js`, business_discovery, só perfis comerciais), configurada em Site → Instagram; com ela a foto entra sozinha ao preencher o @, ao abrir a ficha e no diagnóstico. Sem ela: "Abrir Instagram" + "Colar imagem" (computador) ou print + "Enviar foto" (celular, zoom até 8×). "Enviar foto" e "Ajustar" abrem o editor de enquadramento (arrastar, zoom, pinça) e salvam 320×320 JPEG e a foto fica em `area:foto:emp:<slug>` / `area:foto:p:<slug>:<email>`, servida por `?a=foto&k=…`. O CRM tem o modo "Negócios" (Kanban por etapa) no computador e no app.
- **Propostas:** feitas para empresas cadastradas ou novas; empresa nova entra como lead qualificado (pessoa sem acesso). Link público `/proposta/?p=TOKEN` (rascunho não abre). Proposta aceita move a empresa para Cliente. A proposta também aparece na área do cliente.

## Área do cliente

### Funil (Kanban), leads do diagnóstico e ações compartilhadas
- Quem responde o diagnóstico (`/diagnostico/`) entra sozinho no admin como **lead**: empresa, pessoa (sem senha, status "convite") e o relatório publicado como entrega. Ninguém recebe nada.
- No `/area/admin/`, o Kanban tem as colunas Lead, Lead qualificado, Cliente e Finalizado, com etiquetas (Textil Club, Textil Club Elite, Textil Club Advisor, Consultoria, Mentoria, Projeto, Aula CRM, Palestra, Treinamento). Arraste os cards ou use o seletor.
- "Liberar acesso" gera um link de uso único (30 dias) em que a pessoa cria a senha e já entra. O link é copiado e pode abrir o WhatsApp com a mensagem pronta.
- Ações compartilhadas (biblioteca): uma ação vai para todos os clientes ou para os marcados; cada cliente tem o próprio andamento. No plano de um cliente, "Vai para" transforma a ação em compartilhada.

- `/area/`: login (empresa + e-mail + senha) e pedido de acesso. Quem pede fica pendente até o Carlos aprovar.
- `/area/painel/`: o que o cliente vê: entregas (relatórios, diagnósticos, guias, vídeos, arquivos, links, conteúdos) e o plano de ações, em que o cliente atualiza o status.
- `/area/admin/`: painel do Carlos. Senha: `AREA_ADMIN_SENHA` ou, se não existir, a mesma `DIAG_SENHA` do painel do diagnóstico. Aprova pedidos, cria empresas, publica entregas, monta o plano de ações, troca senhas e mostra "Ver como o cliente".
- `api/area.js`: a API (mesmo Redis do blog). `api/_area/catalogo.js`: as páginas feitas aqui para cada cliente.
- `middleware.js`: tudo em `/clientes/<empresa>/` só abre para quem está logado nessa empresa (ou para o admin).
- O "slug" da empresa é o nome sem acento, espaço ou símbolo: "Textil Club" -> `textilclub`, e é o nome da pasta em `/clientes/`.
- Upload de arquivos usa o Vercel Blob (`BLOB_READ_WRITE_TOKEN`). Sem ele, a entrega de arquivo aceita um link do Google Drive.

### Página nova para um cliente
1. Crie `clientes/<slug>/<pagina>/index.html` usando `/assets/casco.css` e `/assets/casco.js` (cabeçalho e rodapé do site). Modelo: `clientes/textilclub/temperatura/`.
2. Adicione a página em `api/_area/catalogo.js` (o `id` é o nome da pasta). Ela aparece nas entregas do cliente.
3. Rode `python3 tools/og_cliente.py`: gera a capa de compartilhamento em `assets/og/` e escreve as tags de prévia na página.

### Curtidas, comentários, página pública e compartilhar
- Toda página em `/clientes/<slug>/<pagina>/` ganha sozinha (via `casco.js` -> `assets/interacao.js`) o bloco "Conversa sobre esta entrega": curtir, comentar, compartilhar e a chave "Página pública".
- No painel do cliente, cada entrega mostra ♥, 💬 e o selo "Pública", e abre o mesmo bloco.
- Página pública: o cliente da empresa ou o Carlos ligam a chave; aí o link abre sem senha. Comentários continuam só para a empresa.
- Página pública por padrão: `publico: true` no catálogo + `<empresa>/<pagina>` em `PUBLICAS_FIXAS` no `middleware.js` (ex.: `alfaiatariadeuniformes/analise-atendimento`).
- Página fechada compartilhada: o WhatsApp/Instagram/LinkedIn recebem só título, descrição e capa (o `middleware.js` reconhece os robôs de prévia); quem clica cai no login, que mostra a página que vai abrir, já preenche a empresa e volta para ela depois de entrar.
- Comentários novos dos clientes aparecem no admin em "Comentários recentes".

### Videoaulas para vários clientes (`/aulas/`)
- `aulas/<aula>/index.html`: aula escrita com o vídeo do YouTube embutido. Abre para qualquer pessoa logada na área do cliente (de qualquer empresa) e para o admin; quem não está logado vai para o login e volta para a aula (`middleware.js`). Robôs de prévia passam e leem as tags da própria página.
- `aulas/rota-do-atendimento/`: "A Rota do Atendimento" (treinamento de 11/11/2026, vídeo 8TrVmXtVMYA). Capítulos clicáveis que pulam o vídeo (`CAPS` no script), as 7 etapas com técnicas, frases e checklist salvos no aparelho (`ua_aula_rota_v1`), rotina, calculadora de meta, desafio, perguntas da turma e o link para o Kit do Vendedor. Capa: `assets/og/aula-rota-do-atendimento.jpg` (`EXTRAS` em `tools/og_cliente.py`).
- Para entregar a um cliente: no workspace, Videoaulas → Nova videoaula com o link da página e marque os clientes.

### Plano comercial 2027 (`/clientes/<slug>/plano/`)
- Uma página só para todos os clientes: `clientes/_plano/index.html`, servida em `/clientes/<slug>/plano/` pelos `rewrites` do `vercel.json`. O login é o mesmo das outras páginas de cliente (`middleware.js`). O endereço `/clientes/_plano/` é o modelo e só abre para o admin.
- Para entregar: no workspace, crie uma entrega do tipo link com `/clientes/<slug>/plano/`.
- Visual da LP do Bate Meta, em `assets/plano/plano.css` (não usa o casco).
- `assets/plano/conteudo.js`: as 12 entregas. Para crescer uma aba, acrescente em `subs` (sub-abas) ou `mats` (materiais).
- `assets/plano/contas.js`: as contas da entrega 1 (custo do time, meta, comissão OTE e convencional, bônus dos 4 pilares, CLT e fechamento). Só matemática, roda no Node. Mesmas regras de O Preço do Vendedor e do Bate Meta.
- `assets/plano/plano.js`: as telas, a execução (ação, responsável, prazo opcional, andamento) e as anotações.
- Dados por empresa no Redis: `area:plano:<slug>` (hash; cada parte é um campo com valor, autor e data). API: `GET /api/area?a=plano` e `POST a=plano-salvar`. Só ADM, gestor e a Unique leem e gravam, porque tem salários. Entra na junção de empresas.

## Identidade visual (padrão de todas as páginas)

- `assets/tema.js` (no `<head>` de **toda** página): botão claro/escuro no cabeçalho, escolha salva e válida no site inteiro.
- `assets/casco.css` + `assets/casco.js`: tokens, tipografia, ícones, cabeçalho e rodapé padrão. Páginas novas usam os dois.
- Cores pelo significado: **magenta** = negação/dor/alerta, **marinho** = construção/método/base, **verde** = afirmação/conquista/ação.
- Tipografia: Montserrat do 100 ao 900, normal e itálico (`.leve` = 200 itálico em contraste com 800). "UN1QUE" é recurso da marca.
- Grifo (`.grifo`): linha fina abaixo da palavra, nunca faixa grossa sobre o texto.
- Ícones: Tabler (traço fino), por máscara: `<i class="ic" style="--i:var(--ic-whatsapp)"></i>` (lista em `casco.css`).
- O "I" da marca: `.I` (recorte), `.I.mag/.mar/.ver` (cores), `.tres-i` (os três lado a lado). Foto dentro do I: `<div class="I"><img …></div>`.
- Páginas de leitura e foco: `<body class="leitura">`, fundo `#111113` no escuro.
- Imagens de apoio: fotos do Carlos em `assets/fotos/`, logos de clientes em `assets/clientes/` (brancos; no claro viram pretos via CSS) e Unsplash por link (`images.unsplash.com/photo-…?w=…&fit=crop&q=…&auto=format`).
- Cases: `cases/<nome>/index.html` (modelo: `cases/clinica-brasil/`). Capa de compartilhamento: `EXTRAS` em `tools/og_cliente.py`.

### Pendências, edição e formulário antigo
- `diagnostico/perguntas.js`: lista única de perguntas (formulário, painel e relatório usam a mesma).
- `diagnostico/importar.js`: converte as respostas do Google Forms antigo para o diagnóstico novo. O que é aproximado fica marcado como "estimado"; o que não existia (os 4 pilares, dor, tipo de venda…) fica "a completar".
- Painel: "Importar do formulário antigo" (colar a planilha), "Editar respostas" e "Copiar link para completar" / "Pedir no WhatsApp".
- `/diagnostico/?completar=TOKEN`: o cliente responde só o que falta e confirma o que veio estimado. O relatório se atualiza na hora.
- O relatório mostra os pilares sem resposta como "a responder" e a nota geral como provisória até completar.

### Arquivos no Google Drive
Mesma conexão do Google Agenda, com a permissão do Drive (app Interno da sejaunique.com). Cada empresa ganha a pasta "Unique · <Empresa>" dentro de "Clientes Unique" no Drive do Carlos (`api/_area/drive.js`), compartilhada como editor com os e-mails dos contatos, sem e-mail de aviso. O bloco Arquivos aparece no contato, na empresa e na área do cliente (lista, abrir pasta, enviar até ~4 MB pelo site; maiores direto no Drive). Se a conexão for anterior ao Drive, o bloco mostra "Ligar pasta no Google Drive" (reconecta e pede a permissão).

## Materiais ricos (isca de lead)
- `comercial-atleta/`: material de apoio da palestra Comercial Atleta (https://sejaunique.com/comercial-atleta/). Mostra o Método CRM e os 4 pilares abertos; o resto (checklist diário, semana e mês, placar, conta do reativo, mensagens-base, tracker de 30 dias) libera depois do cadastro (nome, empresa, WhatsApp, e-mail). As marcações do visitante ficam salvas no aparelho dele. Tem os banners do diagnóstico e do Alda.CRM.
- `comercial-atleta/comercial-atleta.docx`: versão Word para impressão (botão na página). A página também imprime ou salva em PDF.
- `api/material.js`: recebe o cadastro. Guarda em `mat:leads`, cria a empresa como **lead** no CRM com a etiqueta **Palestra** (sem mexer em quem já existe), publica o material como entrega, inscreve na newsletter (origem `comercial-atleta`) e avisa no app. Novo material: acrescente em `MATERIAIS` no topo do arquivo (com `segmentos` quando o material tiver trilhas).
- Visualização ADM: logado no workspace (`/area/admin/`), a página abre o material completo sem cadastro, com uma barra no topo (total de cadastros, cadastros de hoje, lista dos últimos com link para a empresa no CRM e para o WhatsApp, e o botão "Ver como visitante"). Vem de `GET /api/material?a=adm&material=<id>`, que só responde para a sessão de admin.
- Capa de compartilhamento: `assets/og/comercial-atleta.jpg` (entrada em `EXTRAS` de `tools/og_cliente.py`).
- `orcamentos-parados/`: manual "Orçamentos parados · fechamento do mês" (https://sejaunique.com/orcamentos-parados/). Exclusivo para cadastrados: antes do cadastro só aparecem a capa, o sumário e o formulário. O cadastro (nome, empresa, WhatsApp, e-mail) exige o aceite de receber blog e anúncios e da LGPD; o aceite fica gravado (`consentimento`: texto, data, IP) no lead em `mat:leads` e no assinante da newsletter. Depois abrem os 3 casos (prints borrados e áudios em `orcamentos-parados/midia/`), o conteúdo, a oferta do Alda.CRM e o kit (plano de 7 dias, auditoria de 30 conversas, calculadora, gerador de oferta, mensagens).
- Capa: foto da multidão (CHUTTERSNAP / Unsplash, `orcamentos-parados/midia/multidao.jpg`) com lupa interativa que procura o cliente; layout grande, com faixas de cor por seção.
- `privacidade/`: Política de Privacidade (LGPD) linkada no aceite. Lead entra no CRM com a etiqueta **Aula CRM**.
- `estoque-parado/`: material "Estoque parado é dinheiro dormindo" (https://sejaunique.com/estoque-parado/), com 3 trilhas: Indústria, Atacado e Confecção. A pessoa escolhe o segmento nos cartões (ou pelo link `?s=industria|atacado|confeccao`) e o cadastro exige segmento + aceite LGPD. Liberado: raio-x (semáforo por idade, motivos, checklist), frentes de ação com o botão "Incluir no meu plano", 3 calculadoras (custo de deixar parado, desconto agora x segurar, meta de giro), plano de 30 dias com progresso, "Seu planejamento" (responsável e data, copiar para WhatsApp, imprimir), mensagens prontas e prevenção. Todo o conteúdo das trilhas fica no objeto `TRILHAS`, no primeiro `<script>` da página. Marcações e contas ficam salvas no aparelho, por trilha. O segmento vai junto no cadastro (`segmento` em `mat:leads`, no aviso do app e na barra ADM). Lead entra no CRM com a etiqueta **Estoque Parado**. Capa: `assets/og/estoque-parado.jpg`.
- `rota-do-atendimento/`: Kit do Vendedor "Rota do Atendimento" (https://sejaunique.com/rota-do-atendimento/), isca do post `rota-do-atendimento`. Mesmo modelo do `icp/`: cadastro com aceite LGPD libera o kit em abas por etapa do funil (Lead, Qualificação, Orçamento, Negociação, Objeção, Vendido, Perdido, Rotina), com checklist e progresso salvos no aparelho, mensagens para copiar, roteiro, matriz de objeções, cadência e calculadora de meta. Conteúdo nos objetos `S` e `EXTRA` do `<script>`. Lead entra no CRM com a etiqueta **Rota do Atendimento**. Banners do diagnóstico e do Alda.CRM.
- `comissao-ote/`: ferramenta "Comissão OTE + Bônus de comportamento" (https://sejaunique.com/comissao-ote/). Antes do cadastro: capa, sumário e formulário com aceite LGPD. Liberado: o que é OTE e mix por função, 12 regras do jogo (filtro), calculadora OTE (modelos por função, gatilho, acelerador, teto, cenários), bônus de comportamento pelos 4 pilares (pesos por função, 3 indicadores por pilar com gatilho de 80% nas atividades e "prova de venda" que paga metade ou +20%, teto de 150%, banco de 23 indicadores com filtro e busca), custo real na CLT (regime, encargos, DSR, provisões de 13º e férias, multa do FGTS, bônus como remuneração ou prêmio), quadro comissão x prêmio x PLR, regulamento gerado com os números (copiar/imprimir) e checklist de implantação. Tudo no `<script>` da página (`REGRAS`, `FUNC`, `IND`, `PASSOS`); números salvos no aparelho (`ua_ote_v1`). Lead entra no CRM com a etiqueta **Comissão OTE**. Capa: `assets/og/comissao-ote.jpg`.
- `kit-conexao/lp/`: cópia da página de venda sem o menu da barra superior (só logo e tema), para anúncio e Instagram; aponta o canonical para `/kit-conexao/`. Ao trocar o `CHECKOUT`, trocar nas duas.
- `kit-conexao/`: página de venda do Kit de Conexão (R$ 27,90, Hotmart). Todos os botões com `data-checkout` recebem o link do checkout da Hotmart pela variável `CHECKOUT` no fim do `index.html` (repassa os parâmetros da URL, ex. UTM). Imagens em `kit-conexao/img/` (prints das ferramentas de `/conexao/`). A palavra CONEXÃO do Instagram aponta para esta página.
- `conexao/`: "Kit de Conexão · Os 5 elos do atendimento" (https://sejaunique.com/conexao/), isca do post `conexao-nao-e-carisma` (arquivado, aguardando aprovação). Cadastro com aceite LGPD libera: os 5 elos (nome, elogio, escuta, gratidão, antecipar), termômetro de conexão (10 perguntas, nota até 100), roteiro dos primeiros 30 segundos (presencial, WhatsApp, ligação), gerador de elogio específico (escolha, decisão, empresa, momento), espelho da escuta, mensagens de agradecimento por momento, antecipador por segmento, ficha de conexão do cliente (copia para o CRM), checklist de atendimento e 5 erros. Tudo salvo no aparelho (`ua_con_*`). Lead entra no CRM com a etiqueta **Kit de Conexão**. Capa: `assets/og/conexao.jpg`. Palavra-chave do Instagram: CONEXÃO.
- `mesa-aberta/`: "Mesa Aberta · Kit de Network" (https://sejaunique.com/mesa-aberta/), isca do post `mesas-que-se-abrem`. Cadastro com aceite LGPD libera: a regra da mesa (dar, entender, pedir específico), raio-x da rede (10 perguntas, nota até 100), calculadora de quanto vale uma indicação, mapa das 30 pessoas-chave (categoria e status), gerador de mensagens (pedido de indicação, convite para café, retorno para quem indicou), roteiro do 1 a 1, rotina semanal e 4 erros. Tudo salvo no aparelho (`ua_mesa_*`). Lead entra no CRM com a etiqueta **Mesa Aberta**. Capa: `assets/og/mesa-aberta.jpg`. Palavra-chave do Instagram: MESA.
- `quatro-rodas/`: amostra grátis de "Os 04 Pilares Comerciais" (era o treinamento "As 4 Rodas do Comercial" até 31/12/2026). Aberto: as quatro pessoas e os nomes (`ua_rodas_nomes`). Com cadastro: as três perguntas, treino e prioridade.
- Padrão das iscas: todo post que tem material termina com o banner `[material: …](/pagina/)` levando para a página da isca.
- `api/_area/biblioteca.js`: ações compartilhadas que entram sozinhas (uma única vez) na biblioteca de Ações do workspace. Já tem a ação do manual Orçamentos parados, sem cliente marcado.

## Newsletter do blog
- Formulário: `assets/newsletter.js` (`<div data-newsletter="origem" data-variante="faixa|cartao">`). Entra sozinho no rodapé de todas as páginas com `casco.js` (fora da área do cliente), no blog e na página `/links/`.
- API: `api/newsletter.js`. Assinantes no Redis (`news:assinantes`). Sem e-mail de boas-vindas: o assinante só recebe quando sai post novo.
- Envio: pelo Gmail da conta Google conectada no workspace (escopo `gmail.send`; ative a Gmail API no Google Cloud e reconecte o Google). Cada post novo em `blog/posts.js` (data dos últimos 10 dias) vira um e-mail dedicado, com link de cancelar inscrição.
- Gatilhos: toda visita ao blog chama `?a=verificar`; cron diário na Vercel (`vercel.json`); botão "Verificar e enviar agora" no admin. Na primeira verificação, os posts que já existem são só marcados (ninguém recebe post antigo).
- Admin: menu **Newsletter** em `/area/admin/` (assinantes, fila, envios, teste, CSV).

## Eventos ao vivo (treinamentos, workshops, palestras)

- `evento/index.html`: página única de inscrição (https://sejaunique.com/evento/?e=<slug>). Sem `?e=` abre o evento marcado como ativo.
- `api/_eventos.js`: **é aqui que se troca o evento**: tipo (etiqueta do banner), título, subtítulo, data, hora, cor, imagem opcional do banner, lista "o que você vai levar", `ativo` (false fecha as inscrições) e o link do Meet.
- `api/evento.js`: grava a inscrição (`ev:insc:<slug>`), cria o lead no CRM com a etiqueta do evento, inscreve na newsletter, avisa no app e devolve o link do Meet. O link nunca aparece no código da página: só sai do servidor depois do cadastro. Se o link ainda estiver vazio, a pessoa fica confirmada e o link aparece sozinho quando ela volta à página.
- Logado no workspace, o Carlos vê na página uma barra com o total de inscritos e o botão "Baixar planilha" (`/api/evento?a=csv&e=<slug>`).


## Notion como base do CRM (Fase 1: Empresa, Contato e Lead)

- Integração interna do Notion com o token em `NOTION_TOKEN` (Vercel). Bases ligadas: (EMP) Empresa, (EMP) Contato e (EMP) Leads — cada uma precisa estar conectada à integração (••• → Conexões).
- Código: `api/_area/notion.js`. Empresa ↔ `area:emp:<slug>`, Contato ↔ `area:user:<slug>:<email>`, Lead ↔ negócio em `area:neg:<slug>`. Índice `area:nmap` (id da página → registro).
- Carga inicial pelo workspace (Site → Notion): "Ver o que vai acontecer" mostra o plano sem gravar; "Aplicar" junta por CNPJ/nome (empresa), e-mail/nome (contato) e nome (negócio). Vale o Notion; o que só o painel tem completa o Notion.
- Depois da carga: toda gravação no painel vai na hora para o Notion (falhas ficam em `area:notion:fila` e são repetidas); o workspace puxa o que mudou no Notion ao abrir (no máximo 1x/min) e o cron diário (`/api/area?a=notion-cron`) faz a conferência completa (arquivados no Notion somem do painel).
- Contatos sem e-mail no Notion entram com um e-mail interno `n<id>@contato.notion` (nunca exibido, sem acesso à área). Ao preencher o e-mail no Notion, o contato passa a usar o e-mail real.
- Etapas de negócio = Etapa Funil do Notion. O Kanban de empresas acompanha o lead editado por último; mover a empresa no Kanban atualiza a Etapa Funil.
- Campos só do Carlos (CPF, bebida, comida, presente, hobbie, "da onde") ficam no admin e no Notion; nunca vão para a área do cliente.

### Página da tarefa com IA
Na (EMP) Tarefas, a coluna **Página com IA** = `Gerar` faz o painel ler o conteúdo da página, pedir à IA (Claude, via API da Anthropic) um HTML no visual da Unique e mostrar essa página para o cliente. O status volta para o Notion: `Gerando` → `Pronta` (ou `Erro`, com o motivo no cartão Notion do admin). Para refazer, marque `Gerar` de novo.
- Precisa da variável `ANTHROPIC_API_KEY` na Vercel (opcional: `ANTHROPIC_MODEL`, padrão `claude-sonnet-5-5`).
- A geração roda quando o workspace está aberto (em até 1 min) ou quando o cliente abre a área dele. Uma página por vez.
- O HTML da IA passa por uma lista de permissões (`api/_area/ia.js` → `limpa`): sem scripts, estilos ou eventos. Imagens e vídeos do Notion entram pelos marcadores `data-midia`.
- Se a IA falhar, a página anterior continua no ar.

## Papéis na empresa e "Quem vê"

Cada pessoa de uma empresa tem um papel (Empresas → Pessoas, ou na ficha do contato):

- **ADM**: vê tudo, inclusive reuniões (gravação, Drive, transcrição) e o que estiver marcado "Só ADMs".
- **Gestor**: vê o plano, as reuniões e o que estiver marcado "Gestores e ADMs".
- **Usuário**: vê o plano de ações e as entregas abertas a todos. Não vê reuniões.

Quem já tinha acesso antes dos papéis ficou como ADM. Pessoas novas entram como Usuário (dá para escolher na hora de vincular).
Cada ação e cada entrega tem o campo **Quem vê** (Todos da empresa / Gestores e ADMs / Só ADMs). A trava vale no painel, nos links diretos e nas páginas /clientes/.

## Links

Tudo tem link próprio e o voltar do navegador funciona: `#acoes/<ação>`, `#reunioes/<id>`, `#empresas/<slug>`, `#contatos/<pessoa>` no admin e `#tarefa-<id>` no painel do cliente.
O domínio oficial é **sejaunique.com**: os endereços *.vercel.app redirecionam para ele (menos /api/).

## Assistente com IA (admin)

Botão ✦ no canto de qualquer tela do admin (atalho Ctrl+J) e a página **Hoje → Assistente** em tela cheia.
- Consulta empresas, pessoas e papéis, ações, reuniões (com o conteúdo da página no Notion), negócios, vitórias e leituras (`api/_area/chat.js`).
- Para criar ou mudar algo (ação, papel, reunião, leitura, vitória), mostra um cartão; só executa quando o Carlos clica em Confirmar, reaproveitando as rotas do admin (mesmas validações e ida para o Notion).
- Anexos: imagens (também colar/arrastar), PDF e CSV/TXT. Microfone: ditado em português no navegador.
- Usa a mesma ANTHROPIC_API_KEY das páginas com IA. Conversas ficam 30 dias.

## Contratos (Vendas › Contratos)
- Modelo de contrato editável no admin, com campos `{{variavel}}` preenchidos pela proposta, pela empresa (CNPJ, razão social, endereço), pelo contato e pelos dados da Unique.
- “Contrato” no card da proposta gera o contrato; ele fica em `/contrato/?c=<token>` (página para imprimir ou salvar em PDF) e aparece nas entregas do cliente quando sai do rascunho.
- Assinatura pelo Gov.br (assinador.iti.br). Não existe API para empresa privada, então cada parte assina o PDF e sobe o arquivo na página. O cliente assina primeiro e a Unique assina por último, no mesmo PDF. O arquivo vai para a pasta da empresa no Drive (ou para o Vercel Blob).
- Quando o cliente assina, a proposta vira “aceita” e a empresa vira cliente. As notificações saem nos dois passos. As assinaturas podem ser conferidas em validar.iti.gov.br.
- Redis: `area:contratos` (hash), `area:ctr:<token>`, `area:contrato:modelo`, `area:contrato:unique`.

## Juntar empresas repetidas
- Na ficha da empresa: botão “Juntar com outra empresa”, e um aviso automático quando há nome parecido, mesmo CNPJ ou mesmo e-mail de contato. Na lista existe o filtro “Parecem repetidas”.
- A empresa aberta fica como principal e recebe tudo das outras: contatos (o mesmo e-mail vira um contato só), negócios, ações, entregas, leituras, resultados, reuniões, anotações, comentários, propostas, contratos e liberações do Canivete. Os dados vazios da principal são completados com os das outras.
- No Notion, contatos, negócios e tarefas passam a apontar para a página da principal. As páginas repetidas (empresas e contatos) são arquivadas.
- As outras empresas ficam arquivadas e viram apelido da principal (`area:alias:<slug>`), então login e sessões antigos continuam funcionando.

## Black Zona (Black Friday 2026)
- `tools/black_zona.py` gera 5 páginas a partir de `tools/black_zona_dados.json` (mesmo CSS/JS em `black-zona/bz.css` e `black-zona/bz.js`).
- `/black-zona/`: geral (indústria e atacado, varejo, uniforme), com abas e banco de ações. Material `black-zona`.
- `/black-zona/industria/`, `/black-zona/varejo/`, `/black-zona/uniforme/`: uma página por segmento, cada uma com só os próprios dados, sem link para as outras e com cadastro próprio (materiais `black-zona-industria`, `-varejo`, `-uniforme`, etiqueta **Black Zona**). Liberar uma não libera a outra.
- `/clientes/tendasaluban/black-zona/`: versão da Tendas Aluban, fechada pelo login da área do cliente (no catálogo da Aluban).
- Para mudar textos: edite o JSON e rode `python3 tools/black_zona.py`.

- `claude-na-empresa/`: tutorial "Claude na Empresa" (https://sejaunique.com/claude-na-empresa/), isca do post `ia-dentro-do-navegador` (palestra na Imersão 360 da Textil Club, 19/11/2026). Cadastro com aceite LGPD libera: 3 degraus (chat, projeto, Chrome), criar conta, gerador das instruções do Projeto da empresa, instalação do Claude no Chrome, gerador de pedido de proposta, 14 prompts com filtro, regras de segurança e plano de 7 dias (salvos no aparelho, `ua_claude_*`). Lead entra no CRM com a etiqueta **Claude na Empresa**. Capa: `assets/og/claude-na-empresa.jpg`. Palavra-chave do Instagram: CLAUDE.
- `tools/carrossel_navegador.py`: cada slide é uma janela do Chrome (abas, barra de endereço, painel da IA) sobre papel de parede escuro com brilhos; tipos capa, frase, degraus, painel, lista, regra, cta. Usado em `ia-dentro-do-navegador`.

## Vagas por Propósito (`/vagas/`)

Plataforma de recrutamento por propósito (substitui a antiga em lobanja.site/vagas). Tudo no Supabase **Seja Unique** (tabelas `vg_*`, bucket `vagas-videos`).

- `/vagas/`: apresentação + entrar / criar conta (Supabase Auth, e-mail e senha). A empresa nasce como **pendente**.
- `/vagas/admin/`: o Carlos aprova ou bloqueia empresas e vê vagas, visitas e candidatos. Admin = e-mail confirmado em `vg_admin_emails` (contato@sejaunique.com e carlosrfilho@gmail.com).
- `/vagas/painel/`: o empresário cria as vagas no criador em 10 etapas (empresa, analogia, promessa, tarefas, perfil + palavra secreta, rotina, benefícios, remuneração com escadinha, vídeo e filtros, publicar) e vê os candidatos (✓ Atento, vídeo, status, nota, anotações, planilha CSV).
- `/vagas/v/<slug>`: página pública da vaga (identidade da empresa, cor da analogia). Pergunta no lugar do currículo; o vídeo libera depois da resposta mínima; upload de até 200 MB ou link.
- `/vagas/metodo/`: os 3 vídeos e o manual de 6 capítulos.
- Segurança: RLS em todas as tabelas. A palavra secreta fica em `vg_segredos` (só o dono lê) e o "✓ Atento" é calculado no banco (trigger `vg_candidato_guard`), o candidato não consegue marcar.
- Arquivos comuns: `vagas/assets/vg.js` (cliente Supabase, textos das 4 analogias) e `vagas/assets/vg.css`.

## Página espelho "Novo orçamento" da Attivar (`/attivar/novo-orcamento/`)

- Proposta de layout da tela de orçamento da Attivar. Aberta, com `noindex` e dados de exemplo (`CLIENTES`, `CAT` e `COND` no fim do `index.html`). Nada é gravado.
