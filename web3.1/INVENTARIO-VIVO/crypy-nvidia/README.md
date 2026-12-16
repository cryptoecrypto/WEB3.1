# CRYPY-NVIDIA — painel GPU (2026-12-16)

Pedido do Sensei: centralizar FPS, memória, compatibilidade e desempenho gráfico.

- 19 páginas em `web3.1/CRYPY-NVIDIA/` sobre UM motor compartilhado
  `crypy-nvidia-engine.js` — sem duplicar motor por página.
- Qualidade zero padrão: 1.200 partículas iniciais, teto 5.200, DPR máx. 1,15,
  LOD sobe só com FPS ≥ 55 e cai com FPS < 30.
- Medição real no aparelho: FPS/frame via rAF, memória via
  `performance.memory` quando o navegador expõe (senão nomeado indisponível),
  WebGPU/WebGL2/WebGL1, OffscreenCanvas, Worker e WebAssembly testados.
- CUDA, TensorRT, DLSS e Nsight: NÃO são motores HTML. As páginas registram a
  compatibilidade real e o equivalente web (WebGPU compute, dynamic
  resolution + LOD, perfil medido no painel). Integração nativa exige backend
  NVIDIA — nenhum motor fingido, nenhuma conta/API/gasto.
- Conta oficial inalterada 50.834.415. Nada apagado.
