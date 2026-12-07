# Forno 72

Site estático de uma pizzaria artesanal conceitual de Porto Alegre. A experiência inclui dez páginas, 38 itens de cardápio, configuração visual de pizzas e combos, favoritos, carrinho com cupons e checkout que prepara a mensagem do pedido.

## Executar localmente

Na raiz do projeto, rode um servidor HTTP estático com Python 3.

```sh
python -m http.server 4173 --bind 127.0.0.1
```

Abra [a prévia local](http://127.0.0.1:4173/). O projeto usa HTML, CSS, módulos JavaScript, SVG e APIs nativas do navegador. Os módulos devem ser servidos por HTTP ou HTTPS. Os recursos do site ficam em `assets/` e são servidos pela mesma hospedagem.

## Configurar a loja

| Arquivo | Configurações |
| --- | --- |
| `js/config.js` | Número do WhatsApp, cidade, endereço, horários, Instagram, formas de pagamento, pedido mínimo e tabela de bairros. |
| `js/data/products.js` | Nomes, descrições, ingredientes, imagens e preços do cardápio. Preencha valores em **centavos**. Nas pizzas, use a ordem pequena, média, grande e família. |
| `js/data/ingredients.js` | Massas, bordas, adicionais, compatibilidade e acréscimos. Remoções de ingredientes mantêm o preço original. |
| `js/data/promotions.js` | Preço, itens fixos e opções elegíveis de cada combo. Os tamanhos dos itens fazem parte da composição e o total segue o preço anunciado do combo. |
| `js/store.js` | Condições dos cupons e cálculo de preços, descontos e totais. |
| `css/variables.css` | Paleta, fontes, espaçamento, transições e demais tokens visuais. |
| `assets/images/brand/` | Símbolo provisório. A assinatura tipográfica do cabeçalho e do rodapé está em `js/components.js`. |

Em `whatsapp`, informe o número comercial brasileiro em formato internacional, somente dígitos, incluindo `55` e DDD. Com o campo vazio, o checkout permite revisar e copiar a mensagem do pedido. Ao abrir o WhatsApp, o carrinho permanece salvo.

Os bairros da tabela usam chaves em minúsculas e sem acentos, por exemplo `cidade baixa`. Configure a cidade em `deliveryCity` e as taxas em centavos. Com `demoDelivery: false`, a taxa fica a confirmar com o atendimento. Os mínimos de entrega e retirada são independentes e começam em zero.

Os três cupons são demonstrativos. Forno10 considera os produtos elegíveis e exclui combos. PrimeiraPizza exige subtotal a partir de R$ 80,00. FreteGratis exige R$ 120,00 e uma taxa de entrega conhecida. Os códigos aceitam maiúsculas ou minúsculas.

## Testes

```sh
node --test tests/regras.test.mjs
```

Os testes de regras verificam preço em centavos, compatibilidade, dados corrompidos, carrinho, cupons, taxas, textos do pedido e validação do checkout. O exemplo do briefing resulta em **R$ 107,60 por unidade** e **R$ 215,20 por duas unidades**.

Para rodar a cobertura de ponta a ponta, mantenha o servidor local ativo e use Node com Playwright disponível. Playwright é usado só nos testes.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.mjs
```

É possível definir `CHROME_PATH` para usar um Chrome instalado, `FORNO_TEST_URL` para trocar o endereço do servidor e `FORNO_SCREENSHOTS` para salvar capturas. O teste visita as dez rotas a 320, 375, 390, 430, 768, 1024, 1440 e 1920 px e percorre compra, personalização, edição, recuperação de dados inválidos e navegação por teclado.

### Lighthouse móvel

Medição local com Lighthouse 13.7.0, no servidor HTTP de desenvolvimento.

| Página | Desempenho | Acessibilidade | Boas práticas | SEO |
| --- | ---: | ---: | ---: | ---: |
| Início | 96 | 100 | 100 | 100 |
| Monte sua pizza | 99 | 100 | 100 | 100 |

## Publicar

1. Preencha as configurações comerciais confirmadas. Substitua a marca e as imagens ilustrativas pelos arquivos oficiais quando disponíveis.
2. Prepare as URLs canônicas, o sitemap, o robots.txt e as URLs absolutas de compartilhamento com o endereço HTTPS público.

   ```sh
   node tools/publicacao.mjs https://seu-dominio.com.br/
   ```

3. Publique os arquivos HTML, `css/`, `js/`, `assets/`, `robots.txt` e `sitemap.xml` na hospedagem estática. Para uma publicação em subdiretório, passe a URL pública completa do subdiretório ao script.
4. Aponte a hospedagem para `index.html` na raiz do site e, se a hospedagem permitir, configure `404.html` como página de erro. O script de publicação configura a base dos links da página de erro para que funcionem também em URLs inexistentes em subdiretórios.
5. Revise os links, o contador, os valores do pedido e o destinatário do WhatsApp na URL publicada.

## Operação demonstrativa

O carrinho, os favoritos e o cupom ficam no navegador, em chaves versionadas do LocalStorage. O endereço, o telefone e a mensagem do pedido ficam na página de checkout enquanto ela está aberta. Se o armazenamento estiver indisponível, os dados de compra ficam em memória na página atual.

Preços, taxas, cupons e disponibilidade são calculados no cliente. Confirmação de pedidos, pagamento, estoque em tempo real, sincronização entre dispositivos, validação central de cupons e histórico comercial dependem de integração com o estabelecimento e um back-end. Consulte [ASSETS.md](ASSETS.md) para a origem dos recursos e os arquivos comerciais pendentes.
