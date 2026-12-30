# Resina & Pincel
Jogo 3D de ateliê de miniaturas. Sirva a pasta (`npx serve`) e abra `index.html`.

- `js/data.js`: tintas, equipamentos, clientes, pacotes
- `js/mix.js`: mistura de tintas e tons especiais
- `js/models.js`: esculturas das miniaturas (motor em `js/sdf.js`)
- `js/bench.js`: ferramentas da bancada
- `js/game.js`: economia, pedidos, contas, salvamento
- `js/world.js`, `js/ui.js`, `js/audio.js`: cena, interface, som

Testes (exigem Playwright e `npm i`): `node test/mesh.js`, `node test/regras.js /tmp r`, `node test/mistura.js /tmp x`, `node test/play.js /tmp d`
