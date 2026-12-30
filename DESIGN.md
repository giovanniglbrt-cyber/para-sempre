---
name: Para sempre G&P
description: Site de casamento de Giovanni e Paloma
colors:
  papel: "#f7f5ee"
  branco: "#fffdf7"
  terra: "#eae4d7"
  tinta: "#26392e"
  verde-escuro: "#22372b"
  verde-acao: "#304a3a"
  ouro: "#d9c8a2"
  filete: "#cdc7b8"
typography:
  titulo:
    fontFamily: "Bodoni Moda Variable, Georgia, serif"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.037em"
  leitura:
    fontFamily: "Manrope Variable, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.65
rounded:
  controle: "7px"
  cartao: "14px"
components:
  botao-principal:
    backgroundColor: "{colors.verde-acao}"
    textColor: "{colors.branco}"
    rounded: "{rounded.controle}"
    padding: "10px 20px"
---

# Para sempre G&P

## Overview

A identidade vem das fotos fornecidas por Giovanni e Paloma e da assinatura tipográfica “Para sempre G&P”. O álbum traz as 20 imagens, incluindo a foto do anel. Retratos menores acompanham os cabeçalhos das páginas de serviço.

As cópias WebP em `public/fotos` derivam por nome dos originais em `assets/fotos-originais`, com variantes de 480, 960 e 1600 pixels no lado maior. As montagens temporárias em `public/videos-demo` usam essas mesmas fotos.

## Colors

O verde escuro sustenta a abertura, o rodapé e as ações. Papel e branco dão contraste aos formulários, enquanto o dourado suave acompanha a assinatura, o envelope e a celebração. A faixa de acesso por convite usa verde claro.

## Typography

Bodoni Moda Variable nos nomes e títulos. Manrope Variable no texto, rótulos, navegação e números. As fontes são servidas pelo próprio projeto. O ajuste de texto eleva a escala base a 117%.

## Layout

A abertura tem duas colunas com nomes à esquerda e foto à direita. Até 700 px, o retrato vertical abre a página e os nomes ficam abaixo. A margem lateral varia de 20 a 84 px e o conteúdo principal tem largura máxima de 1.220 px. Checkout e painel reservam espaço aos controles, tabelas e QR Codes.

## Elevation & Depth

Filetes delimitam campos operáveis e cartões. O envelope e a janela modal ganham sombras mais profundas quando entram em primeiro plano.

## Shapes

Os controles têm cantos de 7 px, o carrossel usa 14 px e os retratos internos têm recortes ajustados por página. O selo redondo é parte gráfica do envelope da demonstração.

## Components

- **Carrossel de presentes.** Uma contribuição por vez. O cartão flutua até quatro pixels e pausa com foco. O toque no retrato ou em um botão produz uma leve reação visual.
- **Convite.** A aba abre e a carta desliza ao longo de aproximadamente cinco segundos. Em movimento reduzido, o conteúdo aparece imediatamente.
- **Celebração.** A confirmação do pagamento usa três lançamentos. Uma meta recém-completada também mostra confete. Em movimento reduzido, o status e o selo ficam visíveis sem partículas.
- **Vídeo.** Os clipes temporários têm controle de reprodução e legenda. O agradecimento pode repetir o nome escolhido no checkout.
