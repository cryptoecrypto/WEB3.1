# Geracao individual da Colmeia CRYPY

Contrato fixo:
- 13 grupos.
- 229.169 agentes por grupo.
- 2.979.197 agentes no total.
- 13 vinculos de motor por agente (38.729.561 atribuicoes).
- 3 arquivos individuais por agente: BIO.md, SOUL.md e MEMORYBOOST.md.
- 13.000 caracteres por arquivo.
- Total declarado: 8.937.591 arquivos e 116.188.683.000 caracteres.

## Gerar um lote de teste

```bash
node tools/generate-colmeia-agent-files.mjs --out=/caminho/seguro/colmeia --limit=1
```

## Gerar a faixa completa

```bash
node tools/generate-colmeia-agent-files.mjs --out=/caminho/seguro/colmeia --confirm-full
```

A execucao completa produz aproximadamente 116,19 bilhoes de caracteres antes de qualquer compressao e exige capacidade de armazenamento, I/O e tempo substanciais. O bucket R2 de 10 GB mencionado no planejamento nao comporta o conjunto integral sem uma estrategia de compactacao/particionamento e capacidade adicional. Este PR instala o gerador e o contrato; nao executa a geracao massiva, nao envia dados ao R2 e nao declara arquivos materializados.

O gerador interrompe ao encontrar conjuntos parciais, pula agentes cujos tres arquivos ja existem e verifica exatamente 13.000 caracteres Unicode por arquivo. O conteudo registra os 13 motores como atribuicoes logicas; somente telemetria do runtime pode comprovar execucao real.
