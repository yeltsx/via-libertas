# Via Libertas

- Preserve os textos enviados pelo usuário em `content/originais/`. Não reescreva nem resuma esses arquivos.
- Resumos ficam separados e recebem o rótulo visível “Resumo de IA”. O original completo vem logo abaixo.
- Não exponha autores sem solicitação. Não exponha o endereço reservado do YunoHost.
- Mantenha corpo de texto legível, fontes de pelo menos 12px e os modos claro, escuro e automático.
- A navegação deve usar páginas HTML reais. Artigos possuem URLs próprias.
- Não acrescente rótulos de espectro político ao texto institucional.
- O acesso gratuito ao Diaelo é um benefício válido enquanto a pessoa for membro.
- Os princípios são abertos; a organização interna da ordem, seus membros, ritos e endereço de YunoHost são reservados. A ordem possui liderança responsável pela Custódia dos princípios.
- O tom da ordem pode ser místico e simbólico. Não apresentar crenças ou símbolos como fatos científicos.
- O acolhimento da vítima não confere exclusividade ou peso decisório automático maior a seu relato. Preservar escuta das demais partes, avaliação das informações e imparcialidade.
- Cidade e país são campos separados e obrigatórios no contato.
- O CMS utiliza `content/paginas/*.json`, `content/artigos/*.json` e `.pages.yml`. Não edite cópias antigas de conteúdo ou os arquivos gerados em `dist`.
- O Google Analytics só carrega com ID configurado e consentimento. Não enviar campos do formulário para análise.

## Publicação no Surge

Referência: https://surge.sh/docs/agents

- Domínio autorizado: `via-libertas.surge.sh`.
- Build: `npm run build`, saída `dist`.
- Verificação: `npm run check`.
- Prévia: `npm run deploy:preview`, com `SURGE_TOKEN` no ambiente.
- O fluxo escolhido é publicação pelo PC, sem GitHub Actions ou serviço no YunoHost. `npm run publicar` baixa a versão atual de `main` em uma pasta temporária, gera, verifica e publica uma prévia. `Publicar.cmd` executa o mesmo fluxo.
- O token pode ser lido da variável de usuário do Windows e só deve ser repassado ao processo de publicação, nunca ao clone ou ao build.
- Não faça login pelo usuário e não imprima tokens.
- Publique uma prévia e apresente o URL. Promova uma revisão específica apenas quando o usuário autorizar a promoção.
- Não altere DNS, permissões, colaboradores ou remova publicações sem autorização explícita.
