# Ponte da Absorção Real — conhecimento que a colmeia consegue consultar e absorver

Autorização do Sensei (2026-12-13): “Começa a ponte da absorção real”.
Objetivo: as abelhas absorverem de verdade o conhecimento da colmeia, com
**transporte medido**, não só contador declarado.

> **MODO REAL:** o que está provado aqui é local e medido. Operacional vivo
> continua **0** até teste no navegador com o Sensei vendo. A conta declarada
> do coração (50.559.561) não vira processo executando por causa desta ponte.

## As três peças

### 1. Conhecimento consultável — `consulta_colmeia.py`
Índice/serviço local somente leitura (Python 3, só biblioteca padrão) sobre o
inventário vivo, as palavras-chave e o coração. Consultas por módulo, tema e
palavra-chave retornam itens reais com repo/caminho/papel/estado/evidência e
ligações. Medido: **4.449 itens indexados**, 386 ocorrências de palavra-chave,
422 ligações entre módulos, 23 motores; carga de 15 arquivos / 7.442.338 bytes
em ~0,28 s; **12/12 testes verdes**. Detalhes em `README-consulta.md`.

```bash
python3 consulta_colmeia.py stats
python3 consulta_colmeia.py palavra-chave BABY
python3 -m unittest testes_consulta -v
```

### 2. Absorção real do coração (motor 16) — `absorcao-real.js`
Módulo acoplável, qualidade mínima (lote 64, orçamento 4 ms, índice a cada
60 s), que lê o índice do inventário por fetch relativo e absorve as partes em
lotes limitados, medindo itens/bytes/tempo/mudanças. Medido no harness local:
**4.443 itens, 6.174.648 bytes transportados, 0 erros**, mudança detectada
(novos=1, alterados=1, removidos=1); **17/17 checagens verdes**. A página do
coração não é reescrita: `criarTickMotor16` grava o número medido preservando
o declarado. Detalhes em `README-coracao.md`; prova no navegador:
`pagina-teste-local.html` servida por HTTP a partir da raiz do repositório.

### 3. Memória por abelha — HD-MATRIZ
Cliente `bee-memory.js` sobre o contrato `records.*` da Ponte 2
(`bee_memories`, `bee_lessons`, `bee_levels`), chave por abelha, flag desligada
por padrão e token só por ambiente. **9/9 testes verdes** contra o adaptador
real (13 abelhas gravando/lendo memória, lição e nível; isolamento no cliente).

## Registro e evidência
`absorcao-real.json` registra a ponte no inventário vivo com números medidos,
nível de evidência de cada peça e decisões pendentes. A conta do painel não
muda nesta ponte: total 50.834.241, ligadas 50.827.563, faltam 6.678,
operacional vivo 0.

## O que espera decisão do Sensei
Credenciais/modelo/orçamento dos motores de provedor das 13; backend canônico
e hospedagem oficial; persistência durável e autenticação do `records.*`;
teste no navegador. Nada disso foi decidido aqui, e nenhum segredo está no código.
