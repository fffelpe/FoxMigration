<div align="center">

<img src="./icon-128.png" width="96" height="96" alt="Logo do FoxMigration">

# FoxMigration

**Do Chrome para o Firefox, com seus favoritos e sua história.**

[![Firefox](https://img.shields.io/badge/Firefox-140%2B-FF7139?logo=firefoxbrowser&logoColor=white)](#como-importar)
[![Versão](https://img.shields.io/badge/2.4.2-em_validação-6D49DF)](#versões)
[![Licença](https://img.shields.io/badge/licença-MPL_2.0-176B58)](./LICENSE)

[Como importar](#como-importar) · [Privacidade](#privacidade) · [Versões](#versões) · [Relatar um problema](https://github.com/fffelpe/FoxMigration/issues/new)

</div>

O **FoxMigration** é uma extensão de código aberto para quem quer mudar do Google Chrome para o Mozilla Firefox. Você escolhe o que levar e quando começar. A versão 2.4.2 processa os arquivos no computador, sem criar conta ou enviar seu histórico a um servidor da extensão.

> **Status da versão 2.4.2** — Pacote preparado para envio ao Firefox Add-ons. A validação no Firefox e a aprovação da Mozilla ainda estão pendentes. O guia abaixo descreve essa versão.

## O que você pode levar

| Dados do Chrome | Onde encontrar depois da importação |
| --- | --- |
| **Favoritos e pastas** | Na barra de favoritos ou em Outros favoritos do Firefox. A estrutura inclui pastas vazias. |
| **Histórico de navegação** | No histórico do Firefox, com a data original das visitas a páginas HTTP e HTTPS. |
| **Histórico de pesquisas** | Em **Pesquisas salvas na extensão**. Você pode filtrar e apagar os termos. Eles não aparecem nas sugestões da barra de pesquisa do Firefox. |

Senhas, cookies, dados de pagamento e sessões abertas ficam fora da importação.

## Como importar

1. No Chrome, abra `chrome://version` e copie o **Caminho do perfil**. Se você usa vários perfis, confira qual está aberto.
2. Feche completamente o Chrome. Faça uma cópia de segurança dos dados importantes.
3. No Firefox, abra o FoxMigration e marque as categorias desejadas.
4. Na pasta do perfil, selecione **Bookmarks** e, se existir, **AccountBookmarks** para os favoritos. Para visitas ou pesquisas, selecione **History**. Esses arquivos não têm extensão.
5. Clique em **Importar agora**. Mantenha a aba aberta e confira o resumo ao final.

<details>
<summary>Onde ficam os arquivos do Chrome?</summary>

| Sistema | Pasta de perfil padrão |
| --- | --- |
| Windows | `%LOCALAPPDATA%\Google\Chrome\User Data\Default` |
| macOS | `~/Library/Application Support/Google/Chrome/Default` |
| Linux | `~/.config/google-chrome/Default` |

O caminho de outro perfil pode terminar em `Profile 1`, por exemplo. Use o caminho exibido pelo próprio Chrome. A versão 2.4.2 aceita até 250 mil itens por arquivo de favoritos, 32 MiB de favoritos e 256 MiB de histórico por importação. Algumas variantes do banco de dados podem ser incompatíveis.

</details>

## Privacidade

- A importação é manual. Abrir o Firefox não inicia a leitura de arquivos na versão 2.4.2.
- As permissões de favoritos e histórico permitem consultar os itens existentes e inserir os novos. O Firefox só solicita permissões de favoritos e histórico para as categorias escolhidas. Se você selecionar apenas pesquisas, os termos são salvos localmente pela extensão.
- Para limpar os termos, abra **Pesquisas salvas na extensão** e clique em **Apagar pesquisas da extensão**. Os favoritos e as visitas são gerenciados pelo Firefox e podem ser sincronizados conforme as configurações da sua conta.

## Versões

[Histórico completo de atualizações e correções](./CHANGELOG.md) · [Releases no GitHub](https://github.com/fffelpe/FoxMigration/releases)

| Versão | Situação |
| --- | --- |
| [2.4.2](https://github.com/fffelpe/FoxMigration/releases/tag/v2.4.2) | Permissões opcionais, exclusão de pesquisas aprimorada e 13 testes automatizados. |
| **2.4.1** | ID corrigido. Validação da extensão confirmada pelo desenvolvedor. |
| **2.4.0** | Manifest V3, seleção manual de arquivos e lista local de pesquisas. |
| **2.3.1** | Versão anterior com APIs privilegiadas e verificação periódica. |
| [2.3.0](https://github.com/fffelpe/FoxMigration/releases/tag/v2.3.0) | Publicação experimental anterior, com verificação periódica. |

A importação ao iniciar o Firefox está planejada para uma versão futura. A opção ficará **desativada por padrão** e dependerá de ativação pelo usuário.

## Verificação local

A raiz contém o código da versão 2.4.2. Execute `node --test bookmarks.test.cjs` com Node.js 26. Os testes usam SQLite com dados fictícios e simulam as APIs do Firefox. A extensão não usa Node.js em execução.

Para montar o ZIP, inclua na raiz apenas `manifest.json`, `background.js`, `api.js`, `import.js`, `popup.html`, `popup.js`, `style.css`, os ícones PNG e `PRIVACY.md`. O arquivo legado `schema.json` não é carregado.

Consulte a [política de privacidade](./PRIVACY.md). Mesmo com pesquisas desmarcadas, URLs e títulos podem revelar termos. A extensão ignora nesse caso as visitas associadas à tabela de pesquisas do Chrome, quando disponível.

## Como contribuir

Encontrou um erro? [Abra uma issue](https://github.com/fffelpe/FoxMigration/issues/new) com a versão do Firefox, o sistema operacional e a categoria selecionada. **Não anexe os arquivos do seu perfil** nem publique endereços ou pesquisas pessoais.

Projeto independente distribuído sob a [Mozilla Public License 2.0](./LICENSE). FoxMigration não é afiliado à Mozilla ou ao Google.

---

**English** · FoxMigration is an open-source Firefox extension for migrating Chrome bookmarks and browsing history. Version 2.4.2 also provides a local, searchable list of Chrome search terms. Firefox Add-ons approval is pending.
