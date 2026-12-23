# Política de Privacidade — FoxMigration

**Versão abrangida:** 2.3.1  
**Última atualização:** 23 de dezembro de 2026

## 1. Sobre esta política

O FoxMigration é uma extensão experimental para Mozilla Firefox cuja finalidade é importar dados locais de perfis do Google Chrome para o Firefox.

Esta política descreve o comportamento identificado no código-fonte da versão 2.3.1 disponibilizada neste projeto. Se o código mudar, esta política deverá ser revisada.

## 2. Informações acessadas

Para executar a migração, a versão 2.3.1 pode acessar, nos perfis locais do Chrome:

- histórico de navegação;
- termos de pesquisa armazenados no banco de dados de histórico do Chrome;
- favoritos, títulos, URLs e estrutura de pastas;
- nomes e caminhos dos perfis locais necessários para localizar esses arquivos.

O usuário pode selecionar quais categorias deseja importar na interface da extensão.

## 3. Como as informações são utilizadas

As informações são acessadas exclusivamente para executar as funções de importação:

- os registros de navegação são adicionados ao histórico do Firefox;
- os termos de pesquisa são adicionados ao histórico de formulários/pesquisas do Firefox;
- os favoritos são criados no gerenciador de favoritos do Firefox, preservando a organização em pastas na medida suportada pelo código.

O progresso da importação, as opções selecionadas e o status são armazenados no armazenamento local da extensão no Firefox.

## 4. Transmissão e compartilhamento

Na inspeção do código da versão 2.3.1 fornecida para este projeto, não foram identificadas chamadas explícitas a serviços remotos por `fetch`, `XMLHttpRequest` ou WebSocket, nem funcionalidades de publicidade ou análise de comportamento.

O processamento implementado ocorre localmente no dispositivo. Esta declaração descreve o código examinado e não constitui garantia sobre versões modificadas por terceiros, o ambiente do usuário ou futuras versões.

O projeto não tem a finalidade de vender ou compartilhar os dados importados.

## 5. Arquivos temporários

Durante a leitura do banco de dados de histórico do Chrome, a extensão cria uma cópia temporária local dos arquivos necessários para a consulta. O código prevê a remoção desse diretório temporário ao terminar o processamento, inclusive em caso de erro.

## 6. Importação manual

A extensão só acessa os perfis do Chrome quando o usuário seleciona uma ou mais categorias e clica em **Importar agora**. Abrir o Firefox ou a extensão não inicia a leitura. Não há verificações periódicas. A seleção salva não autoriza importações automáticas.

## 7. Controle do usuário

O usuário escolhe as categorias de dados que deseja importar. Pode interromper o uso da extensão a qualquer momento, desativando-a ou removendo-a do Firefox.

A desinstalação da extensão não deve ser considerada uma ferramenta de exclusão de dados que já tenham sido importados para o histórico, histórico de formulários ou favoritos do Firefox. Esses dados devem ser administrados pelas ferramentas próprias do navegador.

## 8. Segurança e responsabilidade do usuário

A migração envolve dados pessoais de navegação. Recomendamos que o usuário:

- faça cópias de segurança antes de iniciar a importação;
- utilize o FoxMigration somente em dispositivos e perfis aos quais tenha autorização de acesso;
- mantenha o Firefox e o Chrome atualizados;
- obtenha a extensão somente de fontes confiáveis.

## 9. Alterações nesta política

Esta política poderá ser atualizada para refletir alterações no código, nas funcionalidades ou nas exigências legais. A versão vigente será publicada neste repositório.

## 10. Contato

Para dúvidas ou solicitações relacionadas a esta política, abra uma discussão ou Issue no repositório oficial do FoxMigration.

---

**FoxMigration — Sua navegação acompanha você.**
