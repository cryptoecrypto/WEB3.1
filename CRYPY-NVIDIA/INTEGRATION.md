# NVIDIA — integração web
Fonte canônica: https://github.com/cryptoecrypto/HD-MATRIZ/tree/main/CRYPY-NVIDIA

Papel: cliente web público. Usar WebGPU/WebGL quando suportados, com fallback de CPU; nunca presumir que o adaptador é NVIDIA.

Regras:
- Não carregar CUDA, drivers, DLLs ou binários NVIDIA no browser.
- Não afirmar uso de GPU NVIDIA sem consultar o adaptador e registrar evidência.
- Three.js e Babylon.js são bibliotecas de terceiros, não produtos NVIDIA.
- CUDA/TensorRT/NIM devem executar em serviço externo autenticado; nunca expor chaves no HTML.
- Preservar HTMLs existentes. Esta sincronização é documental.

Referências: https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API ; https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API ; https://developer.nvidia.com/rtx
