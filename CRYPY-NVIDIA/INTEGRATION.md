# NVIDIA e Núcleo Gráfico Quantum — integração web

## Objetivo
Fornecer uma política adaptativa comum às páginas que carregam os runtimes compartilhados da Colmeia. O navegador usa as APIs disponíveis no dispositivo; o site não instala DirectX, drivers, CUDA ou binários.

## Modos automáticos
- **Econômico:** dispositivos móveis/de baixa capacidade, economia de dados, movimento reduzido ou renderizador de software.
- **Performance:** capacidade intermediária, WebGL disponível e recursos de CPU/memória suficientes.
- **Quantum:** capacidade alta, WebGPU disponível, pelo menos 8 threads lógicas e 8 GB de memória reportada pelo navegador, sem sinal de renderizador de software.

O perfil pode baixar de nível quando a cadência de `requestAnimationFrame` permanece baixa e subir novamente somente após estabilidade. Essa cadência mede a responsividade da aba, não é uma medição certificada do FPS interno de cada jogo.

## Arquivos compartilhados
- `assets/js/crypy-quantum-graphics.js`: detecção de capacidades, modos e variáveis CSS.
- `assets/js/crypy-global-nav.js`: carrega o perfil nas páginas que usam a navegação global.
- `assets/js/crypy-world.js`: carrega o perfil nas páginas que usam o runtime visual compartilhado.
- `assets/js/crypy-home-matrix.js` e `assets/js/crypy-quantum-data-collider.js`: ajustam resolução, partículas e cadência conforme o perfil.

A API pública é `window.CRYPY_QUANTUM_GRAPHICS.getProfile()`. Eventos: `crypy:graphicsready`, `crypy:graphicschange` e `crypy:graphicsmetrics`. Variáveis CSS: `--crypy-render-scale`, `--crypy-particle-budget`, `--crypy-shadow-quality`, `--crypy-glow-quality` e `--crypy-texture-quality`.

## Limites e segurança
- Não presumir que WebGPU/WebGL está usando NVIDIA; a identificação do adaptador pode ser ocultada pelo navegador.
- Não carregar CUDA, drivers, DLLs ou binários NVIDIA no browser.
- DirectX 9/10/11/12 não é instalado nem selecionado por uma página web. WebGPU usa a implementação do navegador/sistema operacional; não promete compatibilidade com cada versão do DirectX.
- RTX, ray tracing e DLSS só ficam disponíveis em caminhos de renderização e hardware compatíveis; não são ativados por este perfil.
- CUDA/TensorRT/NIM devem executar em serviço externo autenticado; nunca expor chaves no HTML.
- A HOME oficial `index.html` permanece preservada. Páginas que não carregam nenhum dos runtimes compartilhados ainda precisam de integração própria.
- Este patch não provisiona GPU em nuvem nem altera serviços externos.

Referências: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API ; https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API ; https://developer.nvidia.com/rtx
