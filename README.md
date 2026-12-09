# Via Libertas

Site estático com edição pelo Pages CMS e publicação pelo computador. Não há dependência de GitHub Actions nem de um serviço no YunoHost para publicar.

## Publicar pelo PC

1. Salve as alterações no [Pages CMS](https://app.pagescms.org/), na branch `main` de `yeltsx/via-libertas`.
2. Na pasta deste projeto, dê dois cliques em **Publicar.cmd**. Ou execute:

```sh
npm run publicar
```

O publicador baixa a versão mais recente do GitHub em uma pasta temporária, gera as páginas, executa as verificações e envia uma prévia do projeto `vialibertas.com.br`. O Surge gera um endereço temporário como `https://ID_DA_REVISAO--vialibertas--com--br.surge.sh`. Sua pasta de trabalho não é sobrescrita. Não precisa executar git pull nem copiar arquivos editados no CMS.

O comando termina mostrando o endereço da prévia. Depois de revisá-la, para colocar uma revisão específica em produção:

```sh
npm run promover -- ID_DA_REVISAO
```

Use o ID numérico exato informado nessa prévia. A promoção faz o domínio `https://vialibertas.com.br` servir a mesma revisão, sem gerar nem enviar outro build. Publicar uma prévia não altera o site principal. Salvar no CMS, sozinho, também não publica: é necessário acionar o publicador no PC.

O domínio antigo `via-libertas.surge.sh` é um projeto separado. Seus IDs de revisão não são usados neste fluxo. A prévia continua em um domínio temporário `.surge.sh`, mas já pertence ao projeto do domínio principal.

## Requisitos

- Node.js 20 ou superior.
- Git instalado e disponível no terminal.
- Internet no computador para acessar GitHub, npm e Surge.
- Login salvo no Surge com acesso a `vialibertas.com.br`, ou token opcional autorizado para esse domínio.

Sem `SURGE_TOKEN` no ambiente, os comandos usam seu login salvo pelo Surge. Caso seja necessário autenticar, execute você mesmo `surge login --browser` no terminal e confira `surge whoami`. O publicador não faz login por você.

Se você preferir um token, configure `SURGE_TOKEN` no ambiente com acesso a `vialibertas.com.br`. O script não consulta por fora a variável de usuário do Windows; assim, não restaura um token antigo que você tenha removido da sessão atual. Uma variável persistente do Windows ainda é herdada por novos terminais até que seja removida nas configurações de usuário. Não coloque o token no GitHub, em arquivos do projeto ou no CMS. O valor não é impresso e só é repassado à publicação, nunca ao clone, build ou verificação.

## Editar o conteúdo

A configuração do Pages CMS está em `.pages.yml`. Autorize o aplicativo apenas para o repositório `yeltsx/via-libertas` e abra a branch `main`.

- **Páginas:** títulos, aberturas, seções e texto livre com editor visual. Uma página publicada aparece em **Explore o site**. O endereço não inclui a extensão, por exemplo `minha-pagina`.
- **Artigos e cadernos:** metadados e resumo. Para um novo artigo, cole o original em **Texto original integral**. O resumo continua identificado como IA e separado do original.
- **Página inicial:** chamada, título e descrição de abertura.
- **Ajustes do site:** slogan, descrição, links de redes e comunidade e script do Plausible Analytics.

O CMS salva os arquivos no GitHub. A publicação é realizada pelo PC quando você executa o comando. Não é necessário configurar um segredo no GitHub ou habilitar Actions.

## Endereços públicos

As páginas usam URLs sem extensão, como `/principios/consentimento-e-liberdade` e `/movimento/vila-libertas`. O Surge resolve esses caminhos para os arquivos HTML reais; não é necessário contratar regras de redirecionamento. Links antigos com `.html` continuam carregando e são encaminhados pelo navegador ao endereço limpo, preservando parâmetros e âncoras.

A cópia local também pode ser aberta no Firefox: abra `dist/index.html`. O JavaScript adapta os links para os arquivos locais somente no protocolo `file:`. O servidor de prévia atende as mesmas rotas sem extensão do site publicado.

A Vila Libertas integra a página O movimento. Os novos princípios aparecem na central de princípios e possuem páginas próprias, editáveis na coleção **Páginas** do CMS.

## Originais e privacidade

O artigo enviado é mantido em `content/originais/` e protegido por hash em `content/originals-lock.json`. O editor de resumo não o substitui. Para alterar a apresentação, edite o template sem reescrever o original.

O site utiliza somente o Plausible Analytics para estatísticas, com o script personalizado configurado em `analytics.plausibleScript`. Os campos do formulário não são enviados como propriedades de eventos de análise. A política de privacidade explica o tratamento técnico dos acessos.

O endereço do YunoHost, os encontros internos e os dados de membros não fazem parte do site público ou do CMS. Não anunciar gratuidade do Diaelo como benefício de participação.

## Desenvolvimento local

```sh
npm run build
npm run check
npm run test:publicacao
npm run preview
```

Esses comandos trabalham sobre os arquivos locais. O comando `npm run publicar` busca os arquivos atuais do CMS/GitHub. O comando `npm run deploy:preview` permanece disponível para publicar uma pasta `dist` já preparada por um desenvolvedor.

A saída do build está em `dist/index.html`. Em uma cópia local, o formulário prepara a mensagem no aplicativo de e-mail. Na versão hospedada, o encaminhamento automático depende da ativação do endereço responsável no FormSubmit.

## Organização

- `content/paginas/*.json`: páginas institucionais.
- `content/artigos/*.json`: metadados, resumos e textos de artigos.
- `content/home.json`: abertura da página inicial.
- `content/principles.json`: seleção de princípios na página central.
- `assets/`: estilos, ilustrações, JavaScript e mídia do CMS.
- `scripts/publish-latest.mjs`: publicação da versão atual do GitHub pelo PC.
- `scripts/deploy.mjs`: comunicação com o Surge, prévias e promoção de revisão.

Referência de publicação: https://surge.sh/docs/agents

## Identidade e conteúdo

A apresentação usa a paleta petróleo, ameixa e sálvia do Disroot, com portal, órbitas e luz como símbolos filosóficos. A comunicação pública identifica o Via Libertas como movimento. As páginas públicas usam /movimento e /movimento/vila-libertas. Os caminhos antigos /ordem e /ordem/vila-libertas redirecionam para os novos, preservando parâmetros e âncoras; não entram no sitemap. No servidor local, o redirecionamento é HTTP 308. No Surge estático, os documentos antigos usam redirecionamento no navegador, com alternativa sem JavaScript e URL canônica nova.

As três máximas da página inicial também recebem ênfase no manifesto. A referência a Giovanni di Giovanni possui página própria em /memoria/giovanni-di-giovanni, com fonte e indicação das incertezas históricas. Não foram alterados os arquivos originais preservados.

A homepage apresenta três caminhos de entrada, as máximas, Giovanni di Giovanni com acesso às demais memórias, o VNES, os convites públicos do Discord e Telegram e a diversidade. Os links da comunidade e os destaques podem ser editados no CMS, na coleção Página inicial. Todos os artigos e cadernos continuam disponíveis no Acervo, sem links individuais no menu principal.

O grupo Projetos reúne /projetos e as páginas publicadas sob /projetos/, incluindo /projetos/vnes. O mapa em /paginas organiza todas as páginas e artigos por assunto e oferece busca sem distinção de acentos. O rodapé reúne caminhos institucionais, projetos, comunidade, privacidade e contato.

As animações de entrada, rolagem e elementos simbólicos respeitam a preferência de movimento reduzido do dispositivo. O botão no rodapé permite pausá-las; a escolha fica apenas no navegador. Sem JavaScript ou sem IntersectionObserver, os textos e links permanecem visíveis. A apresentação compartilhada fica em scripts/presentation.mjs, os novos estilos em assets/aurora.css e as interações em assets/motion.js.

## Páginas internas e acessibilidade

O Manifesto tem capítulos numerados e navegação lateral. Os dez princípios usam composições simbólicas próprias, criadas para o site e reunidas em assets/principles-sheet.png; as imagens são decorativas e não substituem os nomes e as descrições. O símbolo do VNES foi recuperado do SVG original de yeltsx/vnes, preservando seus traços.

As memórias têm uma galeria de símbolos, sem fotos de vítimas ou agressões. A página /memoria/fabiane-maria-de-jesus inclui cronologia, sete fontes e referências por seção. As decisões judiciais são identificadas pela data; não representam uma afirmação sobre a situação prisional atual.

A apresentação interna fica em scripts/interiors.mjs e assets/interiors.css. As transições entre documentos usam aprimoramento progressivo, preservando URLs reais, histórico e navegação sem JavaScript. A preferência de pausar animações é aplicada ainda no head e pode ser alterada no topo ou no rodapé.

npm run check inclui scripts/accessibility.mjs: hierarquia de títulos, rótulos e nomes de controles, salto ao conteúdo com foco, alternativas de imagens, indicação de nova aba, ausência de tabindex positivo e de bloqueio de zoom, além de 37 combinações de contraste da paleta. Também há estilos para alto contraste e movimento reduzido. Esses controles estáticos não substituem avaliação com leitores de tela, zoom e navegadores reais e não constituem certificação WCAG. Referências técnicas: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html e https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html.
