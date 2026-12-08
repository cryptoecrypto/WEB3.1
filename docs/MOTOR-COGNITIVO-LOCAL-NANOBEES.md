# Motor Cognitivo Local — 13 IAs Nanobots CRYPY

**Versão:** 1.0.0  
**Modo:** LOCAL / SEM APIs / SEM REDE  
**Estado:** biblioteca cognitiva determinística implementada; não é um LLM.

## O que foi construído

- 13 identidades próprias (ABE-01 a ABE-13), cada uma com especialidade.
- Memória individual separada por abelha, persistida no IndexedDB do navegador quando disponível.
- Recuperação local de memórias por correspondência de termos e relevância temporal.
- Motor de reflexão baseado nas evidências recuperadas, com indicação explícita de lacunas.
- Aprendizagem incremental: lições validadas são adicionadas à memória da abelha.
- Colaboração local entre abelhas, gravada na memória da destinatária.
- Estatísticas, exportação e exclusão individual de memórias.
- Bloqueio básico de padrões comuns de credenciais/segredos.
- Nenhuma chamada de rede, API externa, execução de código recebido ou alteração do modelo.

## Limite técnico honesto

Este motor é uma primeira camada cognitiva local: memória + busca + regras + síntese estruturada. Ele **não** é um modelo generativo, não possui compreensão geral, não treina pesos neurais e não cria raciocínio novo comparável a um LLM. Para isso, futuramente seria necessário empacotar/servir um modelo local no dispositivo ou servidor próprio, ainda sem API externa. O arquivo atual não baixa modelos nem depende de CDN.

## Como integrar numa página

Carregue o manifesto antes do motor:

```html
<script src="/assets/crypy-bee-registry.js"></script>
<script src="/assets/crypy-nanobee-cognition.v1.js"></script>
```

Exemplo de uso após carregar:

```js
const bee = window.CRYPY_NANOBEE_COGNITION;
const result = await bee.think("abe-04", "Quais evidências temos sobre o tema?");
console.log(result);
```

Para guardar conteúdo, o chamador deve pedir autorização ao usuário e enviar `authorized: true`:

```js
await bee.remember("abe-05", {
  authorized: true,
  title: "Nota aprovada",
  text: "Conteúdo que o usuário autorizou guardar.",
  source: "entrada manual do Sensei",
  tags: ["contexto", "web31"]
});
```

## Privacidade e persistência

Os dados ficam no armazenamento local do navegador/dispositivo. Não sincronizam automaticamente entre computador e celular. Limpar dados do navegador pode apagá-los. Não use para senhas, tokens, chaves privadas ou dados pessoais sensíveis. O sinal `authorized: true` é uma confirmação fornecida pela aplicação chamadora, não um sistema de autenticação ou segurança.

## Ativação

O carregador global `web3.1/assets/js/crypy-global-nav.js` agora inclui o motor por caminho local. Nas páginas WEB3.1 que carregam esse carregador, a biblioteca fica disponível como `window.CRYPY_NANOBEE_COGNITION`. Não foi necessário alterar `index.html`. Páginas que não carregam o carregador global não recebem o motor automaticamente. A animação visual existente permanece separada.


## Conjunto de 13 motores por abelha — versão 1.2.0

Cada uma das 13 identidades oficiais recebe uma instância própria de cada motor abaixo. A matriz contém **13 × 13 = 169 instâncias registradas**. O código é compartilhado, mas cada instância recebe o ID, a especialidade, os domínios e a memória da sua abelha.

| # | Motor | Responsabilidade |
|---:|---|---|
| 1 | Criatividade | Gerar alternativas e combinar ideias com a especialidade da abelha |
| 2 | Resiliência | Diagnosticar falhas e propor recuperação com limite de até 3 tentativas seguras |
| 3 | Memória | Consultar e registrar memória individual |
| 4 | Aprendizagem | Registrar lições validadas com autorização explícita |
| 5 | Raciocínio | Relacionar perguntas a evidências locais e apontar lacunas |
| 6 | Planejamento | Decompor objetivos em etapas e dependências |
| 7 | Percepção | Extrair sinais, termos e domínios relevantes |
| 8 | Comunicação | Preparar mensagens e relatórios para a Colmeia |
| 9 | Colaboração | Propor colaboração e partilhar lições autorizadas entre abelhas |
| 10 | Adaptação | Recomendar ajustes a partir de resultados observados |
| 11 | Verificação | Conferir origem, aprovação e confiança das evidências |
| 12 | Defesa e Segurança | Detectar padrões comuns de segredos e bloquear ações não autorizadas |
| 13 | Evolução | Acompanhar memória e métricas de crescimento |

### Interface e chamadas

- `motorCatalog()`: catálogo dos 13 tipos.
- `motorMatrix()`: matriz com 13 abelhas e 13 instâncias por abelha.
- `motorStatus()`: contagem e estado das 169 instâncias.
- `runMotor(beeId, motorId, input)`: executa uma capacidade local específica.

O painel da Colmeia apresenta a lista de 13 motores em cada ficha de abelha e permite testar cada motor individualmente.

### Limites operacionais

As instâncias são motores locais determinísticos; não são 169 modelos de linguagem independentes. Consultas generativas continuam centralizadas no BABY V13. Os motores de criatividade, percepção, planejamento e adaptação produzem estruturas e propostas heurísticas locais; o motor de raciocínio local usa evidências armazenadas. Nenhum motor executa código recebido, repete chamadas externas, concede permissões ou altera produção automaticamente. Aprendizagem, gravação de memória e colaboração persistentes exigem autorização explícita. A evolução acompanha conhecimento e métricas; não altera pesos neurais.
