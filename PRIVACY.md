# Privacidade da FoxMigration 2.4.2

Atualizada em 23 de dezembro de 2026. Esta política descreve a versão 2.4.2 para Firefox de computador.

## Escolha dos dados

A importação só começa ao clicar em **Importar agora**. A extensão lê os arquivos escolhidos e processa os dados no dispositivo. Não há monitoramento periódico, publicidade, telemetria ou envio de dados pela extensão.

- **Favoritos** usa Bookmarks e AccountBookmarks. A permissão de favoritos permite consultar itens e criar links e pastas no Firefox.
- **Navegação** usa History. A permissão de histórico permite conferir visitas existentes e inserir páginas, títulos e datas no Firefox.
- **Pesquisas** também usa History. Quando a opção está marcada, os termos ficam na lista da extensão, fora das sugestões do Firefox. Selecionar só esta categoria dispensa as permissões de favoritos e histórico.

O Firefox pode manter as permissões concedidas. Você pode revogá-las no gerenciador de extensões. O arquivo History é lido em memória e pode conter categorias não selecionadas. Ao importar somente visitas, a extensão consulta os identificadores das pesquisas reconhecidas pelo Chrome para excluir as respectivas páginas, quando a tabela está disponível. Outros endereços, títulos e favoritos podem conter pesquisas ou informações sensíveis.

## Armazenamento e remoção

A extensão usa browser.storage.local para guardar termos sem criptografia própria até a exclusão. Quem acessa seu perfil do Firefox pode consultá-los. Evite importar pesquisas confidenciais. Para excluir a lista, abra **Pesquisas salvas na extensão** e confirme **Apagar pesquisas da extensão**. Isso não limpa os dados do Chrome ou do histórico do Firefox.

O Firefox administra as visitas e os favoritos e pode sincronizá-los conforme as configurações da conta. Remover a extensão não apaga esses itens. Para excluí-los, use as ferramentas do próprio navegador.

Para relatar problemas, use https://github.com/fffelpe/FoxMigration/issues sem anexar arquivos, endereços ou termos pessoais.
