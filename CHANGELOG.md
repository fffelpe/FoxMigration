# Histórico de versões do FoxMigration

[Releases do GitHub](https://github.com/fffelpe/FoxMigration/releases) · [Guia de importação](./README.md) · [Privacidade](./PRIVACY.md)

Este histórico distingue os pacotes de desenvolvimento das publicações no GitHub. A aprovação no Firefox Add-ons é independente.

## 2.4.2 — 23 de dezembro de 2026

[Pré-lançamento e pacote ZIP](https://github.com/fffelpe/FoxMigration/releases/tag/v2.4.2)

**Pré-lançamento para Firefox de computador a partir da versão 140.** O ZIP é um pacote de desenvolvimento sem assinatura. A validação no Firefox real e a aprovação da Mozilla continuam pendentes.

### O que mudou

- Importe favoritos, visitas ou termos de pesquisa somente ao clicar em **Importar agora**. Não há leitura automática de perfis ou verificação periódica.
- O Firefox solicita permissões de favoritos e histórico conforme a seleção. Para salvar apenas pesquisas, a extensão dispensa ambas.
- Ao importar apenas navegação, a extensão ignora visitas identificadas pelo Chrome como resultados de pesquisa. Outros títulos e endereços ainda podem revelar buscas.
- A exclusão dos termos limpa também o filtro e a lista exibida. A interface informa que o armazenamento local não oferece criptografia própria.

### Correções

- A interface passou a mostrar a versão do manifesto. O pacote 2.4.1 ainda mostrava 2.4.0.
- O código da branch principal deixou de registrar URLs em erros e de marcar visitas recusadas como concluídas.
- O leitor de arquivos verifica a estrutura dos registros SQLite e limita a quantidade de favoritos.

### Verificação

13 testes passaram com SQLite e dados fictícios, incluindo 600 visitas, duplicatas, exclusão e recusa de permissões. As APIs do Firefox foram simuladas.

[Código da 2.4.2](https://github.com/fffelpe/FoxMigration/tree/d7c2cd68e746d94477e0a149051df02e397457e3)

## 2.4.1 — 23 de dezembro de 2026

**Validação confirmada pelo desenvolvedor.** Essa confirmação diz respeito à versão anterior à 2.4.2 e não estabelece a disponibilidade pública na loja. O identificador do manifesto passou a coincidir com o cadastro do Firefox Add-ons, `foxmigration-importador@extensao.local`. A divergência bloqueava a validação da 2.4.0. Não houve mudança nas categorias de importação. O cabeçalho ainda indicava 2.4.0, corrigido na 2.4.2.

## 2.4.0 — 23 de dezembro de 2026

**Pacote de desenvolvimento para computador.**

- Migração para Manifest V3, substituindo a API experimental por seleção manual de Bookmarks, AccountBookmarks e History.
- Importação de links HTTP e HTTPS, pastas e visitas com data original. Conferência de links por pasta e visitas por URL e horário para evitar repetições.
- Lista local de pesquisas com filtro e exclusão. Os termos deixaram de alimentar as sugestões nativas do Firefox.
- Processamento local sem monitoramento periódico. Seis testes automatizados com dados fictícios.
- O envio foi bloqueado por divergência no identificador da extensão. A versão 2.4.1 corrigiu o cadastro no manifesto.

## 2.3.1 — 23 de dezembro de 2026

**Desenvolvimento experimental.**

- Recuperação do código da 2.3.0 a partir do pacote XPI.
- Preservação de pastas vazias e aninhadas, redução de consultas repetidas à mesma pasta e retomada de gravações de favoritos que falharam.
- Quatro testes para favoritos, incluindo uma pasta com 500 links.
- A [revisão integrada à main](https://github.com/fffelpe/FoxMigration/tree/d69b4b3ceee0f38814942415a1eb8b798ab841bc) mantinha a verificação periódica. Uma [revisão separada](https://github.com/fffelpe/FoxMigration/commit/bd81f25f5778bf1978a7325f70d5e6cd0725e95c) passou a exigir clique e testou as sete combinações de categorias.

## 2.3.0 — 12 de dezembro de 2026

[Publicação experimental no GitHub](https://github.com/fffelpe/FoxMigration/releases/tag/v2.3.0)

- Detecção de perfis locais do Chrome em Windows, macOS e Linux.
- Importação de favoritos, visitas e termos de pesquisa. Registro local de preferências e progresso.
- Leitura na inicialização com preferências salvas e verificação de alterações a cada dois minutos.
- Dependência de uma API privilegiada do Firefox, com restrições de instalação. Essa abordagem foi substituída na série 2.4.
