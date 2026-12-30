# Para sempre G&P

Front-end de demonstração do site de casamento de Giovanni e Paloma, feito com Next.js e TypeScript.

## Abrir a prévia

```powershell
npm ci
npm run dev
```

Abra [a prévia local](http://127.0.0.1:3000/). No rodapé, **Acessos de demonstração** abre o convite individual, o convite compartilhado dos padrinhos e o painel dos noivos. A contribuição pode ser testada sem convite.

## Versão para o GitHub Pages

```powershell
npm ci
npm run build:pages
```

A exportação estática em `out/` usa o caminho `/para-sempre/`. A branch `gh-pages` recebe os arquivos exportados. A versão pública usa datas e local ilustrativos, convites fictícios e pagamentos simulados. As respostas de teste ficam no navegador.

As fotos otimizadas e as mídias temporárias estão em `public/`. O material original e as configurações locais ficam na pasta de trabalho do projeto. Sete metas, calendário, mapa, quiz, mural e painel podem ser exercitados como demonstração.
