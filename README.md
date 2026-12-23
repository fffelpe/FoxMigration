# FoxMigration 2.3.1

Versão experimental em desenvolvimento para importar dados do Google Chrome para o Mozilla Firefox.

## Importação manual

Abra a extensão, selecione as categorias desejadas e clique em **Importar agora**. A extensão lê os perfis locais detectados do Chrome. A seleção fica salva para o próximo uso.

- **Favoritos** inclui links HTTP e HTTPS e a estrutura de pastas.
- **Histórico de pesquisas** transfere termos registrados pelo Chrome para o histórico da barra de pesquisa do Firefox.
- **Histórico de navegação** transfere visitas HTTP e HTTPS.

Abrir o Firefox ou o menu da extensão não inicia uma importação. Não há verificações periódicas. A importação ao iniciar o Firefox é uma melhoria futura. Ela ficará desativada por padrão e dependerá de ativação explícita pelo usuário.

Faça backup antes de testar. Os testes automatizados usam dados fictícios. Execute `node --test *.test.cjs` com Node.js 26.

## Compatibilidade



O código da versão 2.3.1 procura perfis do Chrome nos seguintes locais:
Windows: `%LOCALAPPDATA%/Google/Chrome/User Data`
macOS: `~/Library/Application Support/Google/Chrome`
Linux: `~/.config/google-chrome`
Linux (Flatpak): `~/.var/app/com.google.Chrome/config/google-chrome`

A detecção depende da existência dos caminhos e arquivos esperados. Outras distribuições, instalações personalizadas e navegadores baseados em Chromium podem não ser reconhecidos.

**Instalação e compatibilidade**
A versão 2.3.1 utiliza uma API experimental própria (`chromeData`) declarada em `experiment_apis`. Por isso:
não é uma extensão WebExtension convencional;
pode exigir um ambiente de desenvolvimento ou uma distribuição especial do Firefox;
não há garantia de instalação por carregamento temporário ou instalação permanente em todas as versões/canais;
a aceitação na loja Firefox Add-ons não deve ser presumida.
Consulte a documentação da Mozilla sobre APIs experimentais antes de tentar instalar ou distribuir esta versão.

## Privacidade e licença

O processamento ocorre localmente. Consulte [PRIVACY.md](PRIVACY.md), [LICENSE](LICENSE) e [EULA.md](EULA.md).

O código-fonte é distribuído sob a Mozilla Public License 2.0 (MPL-2.0). Consulte o arquivo LICENSE.
O EULA não substitui nem restringe os direitos concedidos pela MPL-2.0. Em caso de conflito quanto aos direitos sobre o código coberto pela MPL-2.0, prevalece a licença de código aberto.

## Aviso sobre marcas

FoxMigration é um projeto independente e não é desenvolvido, patrocinado ou endossado oficialmente pela Mozilla ou pelo Google. Firefox, Mozilla e Google Chrome são marcas de seus respectivos titulares.

## Contribuições e problemas

Relate erros, limitações ou sugestões na área de Issues do repositório. Ao enviar contribuições, observe os termos da MPL-2.0.
