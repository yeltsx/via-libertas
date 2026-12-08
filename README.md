# Via Libertas

## Editar pelo Pages CMS

O painel está preparado em `.pages.yml`: [abrir Pages CMS](https://app.pagescms.org/). Autorize o aplicativo do CMS apenas para `yeltsx/via-libertas` e selecione a branch `main`.

- **Páginas:** edite títulos, aberturas, seções e texto livre com editor visual. Uma nova página publicada aparece em **Explore o site**. O endereço é informado sem extensão, por exemplo `minha-pagina`.
- **Artigos e cadernos:** edite metadados e resumo. Para um novo artigo, cole o texto integral em **Texto original integral**. O resumo continua identificado como IA, separado do original.
- **Página inicial:** edite a chamada, o título e a descrição de abertura.
- **Ajustes do site:** altere a navegação, a descrição e o ID opcional de Google Analytics. Sem ID, nenhuma tag de análise carrega. Com ID, o visitante pode aceitar ou recusar a análise de acessos.

O original já enviado está protegido por um hash em `content/originals-lock.json`. O editor de resumo não o substitui. Não use o repositório ou o CMS público para endereços reservados, ritos internos ou dados de membros.

## Ligar a publicação ao painel uma vez

No GitHub, abra **Settings → Secrets and variables → Actions** e adicione o segredo de repositório **SURGE_TOKEN**, usando o token limitado a `via-libertas.surge.sh`. Nunca coloque esse segredo em um arquivo do projeto.

O workflow `preview.yml` gera e verifica o site em cada alteração. Com o segredo, ele publica uma prévia no Surge; sem o segredo, guarda o build como artefato e informa que a publicação está pendente. O botão **Gerar prévia no Surge**, no Pages CMS, permite solicitar uma nova execução. O workflow `promote.yml` promove apenas uma revisão indicada explicitamente pelo responsável, após aprovação.

Autorizar o aplicativo do Pages CMS e adicionar o segredo são passos feitos pelo responsável pela conta. O site público continua estático; o CMS não roda no Surge.

Site estático com páginas independentes, artigos integrais, resumo de IA separado do original, modos de aparência e formulário de aproximação.

## Abrir e editar

O site pronto está em `dist/index.html`. Os links relativos permitem abrir a cópia local no Firefox. O envio automático do formulário exige hospedagem; em uma cópia local ele prepara a mensagem no aplicativo de e-mail.

Use Node 20 ou superior. O build não precisa de instalar dependências:

```sh
npm run build
npm run check
npm run preview
```

- `content/paginas/*.json`: páginas institucionais editáveis pelo CMS.
- `content/artigos/*.json`: títulos, categorias, resumos e textos dos artigos.
- `content/home.json`: abertura da página inicial.
- `content/originais/`: textos recebidos, preservados integralmente. Não editar seu conteúdo para produzir resumos.
- `assets/`: identidade visual, estilos e interações compartilhadas.
- `site.config.json`: domínio público e contato. Não incluir aqui o endereço reservado do YunoHost ou credenciais.

O resumo é apresentado como “Resumo de IA”. O original vem abaixo e também é disponibilizado em TXT. A verificação compara o texto renderizado com o arquivo original e seu hash SHA-256.

## Surge

Domínio autorizado: `via-libertas.surge.sh`.

O token deve estar no ambiente, nunca no repositório, nos arquivos estáticos ou nos argumentos de linha de comando.

Em PowerShell, se o token já estiver na variável de usuário do Windows:

```powershell
$env:SURGE_TOKEN = [Environment]::GetEnvironmentVariable('SURGE_TOKEN','User')
npm run build
npm run check
npm run deploy:preview
```

O comando usa `npx surge@latest`, verifica a identidade e publica uma prévia. Ele exige acesso de rede ao registro npm e ao serviço Surge.

Depois de revisar a prévia, a pessoa responsável pode autorizar a promoção de uma revisão específica:

```sh
node scripts/deploy.mjs promote ID_DA_REVISAO_APROVADA
```

Não trocar por uma revisão implícita ou por uma publicação em outro domínio.

## Formulário

As mensagens têm destino em `yslima@proton.me` via FormSubmit. O primeiro envio da versão hospedada pode exigir confirmação do endereço no e-mail de ativação. O código distingue recebimento confirmado pelo serviço, ativação pendente e falha de rede. Nenhum estado deve prometer entrega na caixa postal sem confirmação.

## Plataforma reservada

O site apresenta o YunoHost sem publicar seu endereço ou inventar um inventário de aplicações. Membros têm acesso gratuito ao Diaelo enquanto permanecerem membros. A página de participação abre o contato; não provisiona contas automaticamente.
