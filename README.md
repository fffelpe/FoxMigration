<img width="2048" height="2048" alt="foxmigration" src="https://github.com/user-attachments/assets/42e2596a-37ea-448d-a900-9a3e97de72c4" />

**FoxMigration**

FoxMigration é uma extensão experimental para Mozilla Firefox que ajuda a importar dados locais do Google Chrome para o Firefox.
A versão 2.3.0 foi desenvolvida para detectar perfis locais do Chrome, importar categorias selecionadas e verificar periodicamente se existem novos dados.

 **Status:** 
experimental. Esta versão utiliza uma API experimental do Firefox (`experiment_apis`). Sua instalação e distribuição dependem da configuração do Firefox e das políticas da Mozilla. Não presuma que o arquivo XPI possa ser instalado em qualquer versão ou canal do Firefox.

Funcionalidades da versão 2.3.0

Importação do histórico de navegação.
Importação de termos de pesquisa encontrados no histórico do Chrome para o histórico de formulários/pesquisas do Firefox.
Importação de favoritos e organização em pastas.
Detecção de perfis locais `Default` e `Profile N` nos caminhos implementados.
Seleção das categorias que serão importadas.
Verificação periódica de alterações, configurada para ocorrer a cada dois minutos.
Registro local do progresso para reduzir reimportações desnecessárias.
Sistemas e caminhos contemplados

O código da versão 2.3.0 procura perfis do Chrome nos seguintes locais:
Windows: `%LOCALAPPDATA%/Google/Chrome/User Data`
macOS: `~/Library/Application Support/Google/Chrome`
Linux: `~/.config/google-chrome`
Linux (Flatpak): `~/.var/app/com.google.Chrome/config/google-chrome`

A detecção depende da existência dos caminhos e arquivos esperados. Outras distribuições, instalações personalizadas e navegadores baseados em Chromium podem não ser reconhecidos.

**Instalação e compatibilidade**
A versão 2.3.0 utiliza uma API experimental própria (`chromeData`) declarada em `experiment_apis`. Por isso:
não é uma extensão WebExtension convencional;
pode exigir um ambiente de desenvolvimento ou uma distribuição especial do Firefox;
não há garantia de instalação por carregamento temporário ou instalação permanente em todas as versões/canais;
a aceitação na loja Firefox Add-ons não deve ser presumida.
Consulte a documentação da Mozilla sobre APIs experimentais antes de tentar instalar ou distribuir esta versão.
Como usar
Faça uma cópia de segurança dos dados importantes do Firefox e do Chrome.
Verifique se o Firefox consegue carregar a extensão no ambiente compatível com APIs experimentais.
Abra o menu do FoxMigration.
Selecione quais categorias deseja importar.
Inicie a importação e acompanhe o status exibido pela extensão.
A extensão verifica alterações periodicamente enquanto seu processo em segundo plano estiver ativo. O intervalo configurado no código é de dois minutos.
Privacidade
O código-fonte desta versão não contém chamadas explícitas a serviços remotos, como `fetch`, `XMLHttpRequest` ou WebSocket. O processamento implementado ocorre localmente: a extensão lê os bancos de dados/arquivos dos perfis do Chrome, importa os dados para as APIs locais do Firefox e guarda preferências e progresso no armazenamento local da extensão.
A extensão acessa histórico, termos de pesquisa e favoritos porque essas informações são necessárias para a função de migração. Os arquivos temporários criados durante a leitura do histórico são removidos ao final do processamento.
Consulte PRIVACY.md para obter a política de privacidade. Essa descrição corresponde à inspeção do código da versão 2.3.0 disponibilizada neste repositório; alterações futuras no código podem mudar essas práticas.
Arquivos do repositório
`README.md` — apresentação e instruções.
`LICENSE` — Mozilla Public License 2.0.
`EULA.md` — termos complementares de uso.
`PRIVACY.md` — política de privacidade.
Licença
O código-fonte é distribuído sob a Mozilla Public License 2.0 (MPL-2.0). Consulte o arquivo LICENSE.
O EULA não substitui nem restringe os direitos concedidos pela MPL-2.0. Em caso de conflito quanto aos direitos sobre o código coberto pela MPL-2.0, prevalece a licença de código aberto.
Aviso sobre marcas
FoxMigration é um projeto independente e não é desenvolvido, patrocinado ou endossado oficialmente pela Mozilla ou pelo Google. Firefox, Mozilla e Google Chrome são marcas de seus respectivos titulares.
Contribuições e problemas
Relate erros, limitações ou sugestões na área de Issues do repositório. Ao enviar contribuições, observe os termos da MPL-2.0.
