# CRYPY — Contrato Canônico de Contagem da Colmeia

**Status:** padrão oficial de contagem para revisão em Pull Request.

## Conta obrigatória

- Grupos independentes: **13**
- Abelhas oficiais por grupo: **13**
- Nanoboots por grupo: **23.000**
- Agentes por grupo: **23.013**
- Abelhas oficiais totais: **169**
- Nanoboots totais: **299.000**
- Total geral: **299.169 agentes**

## Fórmula

`13 × (13 + 23.000) = 299.169`

## Invariantes de código

1. `TOTAL_BEES = 169`
2. `TOTAL_NANOBOOTS = 299000`
3. `TOTAL_AGENTS = 299169`
4. `AGENTS_PER_GROUP = 23013`
5. Os 13 líderes/abelhas oficiais de cada grupo já estão incluídos nos 23.013 agentes daquele grupo. **Não somar mais 13 ao total.**
6. Limites de renderização, LOD, partículas de amostragem e draw calls não representam a população lógica.
7. `MAX_RENDERED_PER_GROUP` pode limitar o que é desenhado para preservar desempenho, mas não pode alterar a contagem oficial.

## Regra de migração

Arquivos com números antigos não devem ser apagados ou renomeados apenas pelo nome. Primeiro verificar conteúdo, referências, imports, manifestos, links e se o arquivo é ativo, duplicado ou histórico. Depois corrigir a contagem e atualizar todas as referências na mesma alteração revisável.

## Estado de verificação

Este contrato define a contagem oficial. Ele não prova que 299.169 instâncias estejam materializadas, renderizadas ou ativas no runtime. A auditoria deve distinguir população lógica, registros presentes no repositório e instâncias efetivamente executadas.
