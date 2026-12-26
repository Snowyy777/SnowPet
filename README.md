# Happy Paws · SnowPet

Pet shop fictício desenvolvido como demonstração da SnowDev. O site usa HTML, CSS e JavaScript puros, sem serviços externos em tempo de execução. Funciona em subdiretórios do GitHub Pages.

## Explorar a demonstração

- Filtre oito produtos entre **Cães** e **Gatos**. O botão **+** adiciona uma unidade e abre o carrinho. Aumente ou reduza a quantidade, remova a última unidade ou simule um pedido. Os valores são calculados em centavos.
- Abra **Agendar banho** ou escolha um serviço na seção **Banho e tosa**. Selecione o porte para ver preço e duração, escolha dia e horário, revise ou altere as escolhas e confirme a simulação.
- A agenda oferece datas a partir de amanhã, até 45 dias à frente, no calendário local do navegador. Aos domingos a loja está fechada. Os horários são ilustrativos e consideram a duração do serviço e o fechamento às 18h.
- Nenhum dado pessoal é solicitado. Carrinho e agenda ficam apenas na memória da aba e são descartados ao recarregar. Não há pedido, reserva ou pagamento real.

## Execução local

Na raiz do repositório, execute `python3 -m http.server 8765 --bind 127.0.0.1` e abra [a página local](http://127.0.0.1:8765/). Para encerrar, use Ctrl+C.

## Testes

Com o servidor ativo, inicie um Chromium em modo headless com porta de depuração local. No Termux com Chromium instalado, use outro terminal.

```sh
"$PREFIX/lib/chromium/headless_shell" --no-sandbox --disable-dev-shm-usage --disable-gpu --remote-debugging-port=9224 --user-data-dir="$(mktemp -d)"
```

Use esse perfil temporário apenas para testar a demonstração local. Em um terceiro terminal na pasta do site, execute os comandos abaixo.

```sh
npm install --no-save --ignore-scripts --package-lock=false playwright-core@1.66.1
BASE_URL=http://127.0.0.1:8765/ CDP_URL=http://127.0.0.1:9224 node tests/flow.cjs
```

O teste cobre navegação, filtros, preços, inclusão e remoção de itens, simulação de compra, mudança de mês, limites da agenda, revisão do serviço e confirmação em Chromium. Também verifica erros do console e respostas HTTP com erro. Ao terminar, encerre o Chromium de teste. A automação do GitHub Actions usa a versão estática em `/SnowPet/` antes de publicar no Pages.

## Arquivos

- `index.html` contém a estrutura, as seções e os ícones de navegação.
- `style.css` define a identidade visual, os componentes e a adaptação para diferentes larguras.
- `app.js` contém os catálogos, os preços em centavos e os fluxos de interação. Edite `products`, `services` e `sizes` para mudar os itens de demonstração.
- `assets/` contém fotos WebP, ilustrações SVG, fontes WOFF2 e licenças.

## Créditos e licenças

As três fotografias locais são distribuídas sob a [licença gratuita do Unsplash](https://unsplash.com/license). Foram obtidas em WebP, com largura adequada a cada uso.

- `amigo.webp` — [Nail Gilfanov](https://unsplash.com/photos/woman-in-yellow-turtleneck-sweater-LxlQWbvPIvQ)
- `banho.webp` — [Ayla Verschueren](https://unsplash.com/photos/a-dog-sitting-in-a-bathtub-next-to-a-blue-towel-ldIghI2FIA0)
- `gatinha.webp` — [Kabo](https://unsplash.com/photos/orange-and-white-tabby-cat-BHJs5TZ-Nt0)

As fontes [Fredoka](https://fontsource.org/fonts/fredoka) e [Plus Jakarta Sans](https://fontsource.org/fonts/plus-jakarta-sans) são distribuídas sob SIL Open Font License 1.1. As licenças acompanham as fontes em [Fredoka](assets/fredoka-LICENSE.txt) e [Plus Jakarta Sans](assets/plus-jakarta-sans-LICENSE.txt).

A marca com a pata, os ícones, os grafismos e as oito ilustrações vetoriais de produtos foram desenhados em SVG para esta demonstração.

## Publicação automática

O fluxo em [pages.yml](.github/workflows/pages.yml) requer que a origem do GitHub Pages seja GitHub Actions. A cada envio para `main` ou execução manual, o fluxo valida os scripts e testa o site no Chrome em um subdiretório. Só depois publica o HTML, CSS, JavaScript e a pasta `assets`. Os testes e a documentação ficam fora do site. A autenticação usa as permissões temporárias do Actions.
