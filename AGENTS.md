# Via Libertas

- Preserve os textos enviados pelo usuário em `content/originais/`. Não reescreva nem resuma esses arquivos.
- Resumos ficam separados e recebem o rótulo visível “Resumo de IA”. O original completo vem logo abaixo.
- Não exponha autores sem solicitação. Não exponha o endereço reservado do YunoHost.
- Mantenha corpo de texto legível, fontes de pelo menos 12px e os modos claro, escuro e automático.
- A navegação deve usar páginas HTML reais. Artigos possuem URLs próprias.
- O header reúne páginas institucionais em dropdowns, com Home independente e o grupo Projetos. O item Acervo leva à página geral de artigos; não listar posts individuais no menu. O sitemap visual em `/paginas` reúne todas as páginas públicas e artigos, sem redirecionamentos ou 404. A página `/memorias` reúne as memórias publicadas. Links de Discord, Telegram e futuras redes ficam em `site.config.json` no campo `socialLinks`, editável no CMS; não criar links fictícios.
- Não acrescente rótulos de espectro político ao texto institucional.
- Não anunciar gratuidade do Diaelo nem benefícios condicionados à permanência como membro.
- Na comunicação pública, apresentar o Via Libertas como movimento ou comunidade. Não usar "ordem" ou "seita" como sua identidade. Usar `/movimento` e `/movimento/vila-libertas`; os caminhos antigos `/ordem` e `/ordem/vila-libertas` apenas redirecionam e não entram no sitemap.
- A página inicial apresenta os espaços públicos de discussão no Discord e no Telegram e o VNES como projeto público de apoio emocional e escuta. Não inventar atendimento profissional, horários ou garantias de disponibilidade.
- A homepage é concisa: primeira tela com apresentação e caminhos claros, máximas, destaque de Giovanni com link para outras memórias, VNES (Você Não Está Sozinho), comunidade digital e texto sobre diversidade. Evitar listas de posts e blocos redundantes; o acervo mantém os textos integrais. Projetos públicos têm página geral e páginas próprias, incluindo `/projetos/vnes`.
- No modo claro, usar fundo bege confortável. Preservar a paleta do modo escuro. Alinhar o conteúdo da topbar à mesma largura dos demais containers, com seletor e opções legíveis em ambos os modos. Garantir contraste do botão Fazer parte ao passar o mouse, inclusive na página ativa. Animações são discretas, respeitam movimento reduzido e podem ser pausadas.
- Os princípios são abertos; a organização interna do movimento, seus membros, encontros e endereço de YunoHost são reservados. A liderança é responsável pela Custódia dos princípios.
- O visual pode ser ritual e simbólico, com petróleo, ameixa e sálvia inspirados no Disroot. Não apresentar crenças ou símbolos como fatos científicos.
- Destacar as máximas contra a legitimação da injustiça pela tradição, contra proibições fundadas na estranheza e contra a obediência como justificativa do poder. Restrições de liberdade são admitidas apenas em situações extremas de proteção contra violações graves e concretas, sem alternativa suficiente.
- A posição religiosa explicitada pelo usuário distingue prática privada e em locais de culto de manifestações no espaço público comum. Preservar essa distinção e a crítica à coerção religiosa; não escrever como se fosse uma descrição simplificada da legislação chinesa ou uma autorização para perseguir pessoas.
- O acolhimento da vítima não confere exclusividade ou peso decisório automático maior a seu relato. Preservar escuta das demais partes, avaliação das informações e imparcialidade.
- Cidade e país são campos separados e obrigatórios no contato.
- O CMS utiliza `content/paginas/*.json`, `content/artigos/*.json` e `.pages.yml`. Não edite cópias antigas de conteúdo ou os arquivos gerados em `dist`.
- Utilizar somente Plausible Analytics para estatísticas. Não adicionar Google Analytics, Google Tag Manager ou uma opção de ativá-los. Não enviar campos do formulário para análise.
- Plausible Analytics usa o script personalizado de `analytics.plausibleScript` no head, com o snippet e a inicialização fornecidos pelo usuário. A política deve explicar a medição sem cookies e os dados técnicos processados, sem prometer ausência total de processamento. Não enviar informações pessoais do contato para estatísticas.
- O slogan atual é configurado em `site.config.json` no campo `tagline`. Manter pequeno o espaço entre nome e slogan.
- O Via Libertas possui cláusulas imutáveis, que não podem ser revogadas por liderança, maioria ou entendimento futuro. O usuário retirou seu status de revisão: não identificar a lista em `/manifesto/clausulas-imutaveis` como minuta, proposta ou pendente de adoção. Informar que sua redação ainda não é definitiva e pode ser aprimorada sem revogar ou esvaziar os compromissos. Hipóteses científicas e interpretações factuais continuam sujeitas a correção.
- As cláusulas incluem autonomia avaliada conforme a decisão, sob a expressão idade de consentimento fluida, abrangendo escolhas positivas, neutras e responsabilização por danos; não transformar uma avaliação contextual em maturidade universal ou justificativa de punições adultas. Preservar proteção contra exploração, critérios transparentes e direito de contestação. Incluem também valorização permanente do meio ambiente e apoio a tecnologias disruptivas com acesso aos benefícios e regulação proporcional aos riscos, cujos métodos permanecem revisáveis.
- A Vila Libertas é apresentada como comunidade moderna, com ciência, infraestrutura, conectividade, automação e qualidade de vida. Não reduzir sua proposta ao cultivo de alimentos.

- A área de leitura das páginas internas deve ocupar toda a largura útil do container, com conteúdo flexível e menu lateral espaçoso. Não voltar a limitar a coluna principal a 72ch nem centralizar uma grade estreita dentro de um container maior. Manter a adaptação para telas menores.
- As páginas internas usam composição própria para manifesto, princípios e memórias. Cada princípio possui uma ilustração simbólica distinta em assets/principles-sheet.png; os textos e links continuam acessíveis sem a ilustração. O símbolo do VNES em assets/vnes-symbol.svg preserva os traços da marca original do projeto.
- Memórias documentadas podem incluir ficha, cronologia e referências numeradas por seção. Registrar a data de decisões judiciais e não presumir situação prisional ou processual atual. A memória de Fabiane está em /memoria/fabiane-maria-de-jesus. Não incluir imagens de agressões. Preservar os textos existentes de Giovanni e Antônio.
- A revisão de acessibilidade inclui contraste, foco por teclado, alvos de interação, nomes dos controles, hierarquia de títulos, movimento reduzido e leitura sem JavaScript. Não afirmar conformidade integral apenas com verificações estáticas.

## Publicação no Surge

Referência: https://surge.sh/docs/agents

- Domínio principal autorizado: `vialibertas.com.br`. Prévias deste domínio recebem URLs temporários `.surge.sh` gerados pelo Surge. `via-libertas.surge.sh` é o projeto antigo e suas revisões não devem ser promovidas no domínio principal.
- Build: `npm run build`, saída `dist`.
- Verificação: `npm run check`.
- Prévia: `npm run deploy:preview`. Usar o login salvo do Surge quando não houver `SURGE_TOKEN` explícito no ambiente. Não recuperar automaticamente um token persistido no Windows que foi removido da sessão.
- O fluxo escolhido é publicação pelo PC, sem GitHub Actions ou serviço no YunoHost. `npm run publicar` baixa a versão atual de `main` em uma pasta temporária, gera, verifica e publica uma prévia. `Publicar.cmd` executa o mesmo fluxo.
- Um token opcional no ambiente só deve ser repassado ao processo de publicação, nunca ao clone ou ao build. Precisa ter acesso a `vialibertas.com.br`.
- Não faça login pelo usuário e não imprima tokens.
- Publique uma prévia e apresente o URL. `npm run promover -- ID_DA_REVISAO` promove a revisão específica do domínio principal, apenas quando o usuário autorizar. Não publica um novo build nem escolhe automaticamente a última revisão.
- Não altere DNS, permissões, colaboradores ou remova publicações sem autorização explícita.
