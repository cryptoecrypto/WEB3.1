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

A biblioteca fica disponível como `window.CRYPY_NANOBEE_COGNITION` quando incluída por uma página. Ela não foi injetada em `index.html` nem em todas as páginas WEB3.1 nesta etapa. A animação visual existente permanece separada.
