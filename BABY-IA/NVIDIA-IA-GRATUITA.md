# NVIDIA GRATUITA NA COLMEIA — BABY V13

**Estado:** portal de recursos criado em `NVIDIA-COLMEIA.html` na branch de trabalho; integração de APIs com BABY ainda não realizada.  
**Escopo:** somente WEB3.1 / BABY-IA.  
**Orçamento autorizado:** R$ 0,00.  
**Hardware de referência:** Intel Core i3-2100, 8 GB RAM, Intel integrada, sem GPU NVIDIA, Windows 10.

## Objetivo

Permitir que BABY e os módulos autorizados da Colmeia experimentem recursos NVIDIA acessíveis pela nuvem, sem exigir placa NVIDIA no computador do Sensei e sem gerar cobranças.

## Recursos permitidos

1. **NVIDIA AI Catalog / endpoints hospedados** — prototipagem pelo navegador e API quando o modelo estiver explicitamente marcado como gratuito e dentro dos limites publicados pela NVIDIA. A disponibilidade, limites, autenticação e termos devem ser verificados antes de cada integração.
   - https://build.nvidia.com/
   - https://docs.api.nvidia.com/nim/docs/product
2. **NVIDIA Developer Program** — documentação, ferramentas e materiais de desenvolvimento gratuitos.
   - https://developer.nvidia.com/developer-program
3. **NVIDIA NIM hospedado** — somente endpoints gratuitos de prototipagem disponibilizados pela NVIDIA. Não instalar NIM localmente neste computador.
4. **GeForce NOW via ABYA Brasil** — opção separada de computação gráfica/jogos em nuvem, apenas no plano Free se disponível para a conta/região. Não é uma API de IA nem uma GPU local.
   - https://abya.com/gfn

## Recursos não habilitados neste hardware

- CUDA local e processamento CUDA: requerem GPU NVIDIA compatível.
- NVIDIA Broadcast: não habilitar sem hardware compatível.
- DLSS local: não disponível sem GPU GeForce compatível.
- NVIDIA NIM local: não instalar neste computador sem GPU suportada.
- Não instalar drivers NVIDIA para simular GPU inexistente.

## Política obrigatória de custo zero

- Orçamento: R$ 0,00; nenhuma cobrança autorizada.
- Não cadastrar cartão, meio de pagamento ou iniciar trial que possa converter em cobrança.
- Não usar endpoints pagos, serverless pago, instâncias cloud pagas, GPU alugada ou créditos que exijam pagamento.
- Antes de cada chamada, conferir que o endpoint está marcado como gratuito e registrar limites e data da verificação.
- Se o limite gratuito acabar, suspender chamadas; nunca fazer fallback automático para um endpoint pago.
- Implementar allowlist de provedores/modelos gratuitos e bloqueio por padrão para qualquer provedor desconhecido.
- Não armazenar chaves API no navegador, neste repositório, em logs ou em arquivos versionados. Segredos devem ficar somente em variável de ambiente segura no backend, após autorização expressa.
- Não enviar dados privados, credenciais, memórias sensíveis ou conteúdo dos repositórios a serviços externos sem autorização específica.

## Arquitetura planejada

```
BABY V13
  |
  v
Adaptador NVIDIA (backend; ainda não implementado)
  |
  +--> Verificador de custo: FREE_ONLY
  |
  +--> Allowlist de modelos/endpoints gratuitos
  |
  +--> Limites, timeout, logs sem segredos e botão de desligamento
  |
  v
Endpoint NVIDIA hospedado e gratuito
```

O cliente WEB3.1 nunca deve chamar a API NVIDIA diretamente com uma chave secreta. O backend deve validar a allowlist e impedir qualquer rota paga.

## Critérios antes de ativar

- [ ] Confirmar conta NVIDIA Developer sem cadastrar pagamento.
- [ ] Selecionar apenas endpoint com indicação explícita de gratuito.
- [ ] Verificar termos, limites, disponibilidade e retenção de dados.
- [ ] Implementar adaptador no backend com chave em variável de ambiente.
- [ ] Testar bloqueio de endpoint pago e de endpoint desconhecido.
- [ ] Testar parada automática ao atingir limite gratuito ou receber erro de quota.
- [ ] Revisão de segurança independente (LUCY).
- [ ] Aprovação do Sensei antes de conectar BABY em produção.

## Estado real

- [x] Diagnóstico do computador registrado.
- [x] Diretriz de custo zero registrada.
- [x] Recursos em nuvem e limitações locais documentados.
- [ ] Conta NVIDIA criada/verificada.
- [ ] Chave API configurada.
- [ ] Adaptador backend implementado.
- [ ] Integração BABY testada.
- [ ] Auditoria LUCY.
- [ ] Homologação e aprovação de produção.

**Importante:** registrar esta especificação não ativa os serviços, não cria conta, não gera chave, não conecta BABY e não altera o computador do Sensei.


## Portal instalado na Colmeia

Foi criado `BABY-IA/NVIDIA-COLMEIA.html`, um painel estático com três atalhos externos: NVIDIA AI Catalog, NVIDIA Developer Program e GeForce NOW Brasil (ABYA). O painel não instala software no computador, não cria contas, não ativa serviços automaticamente e não contém chaves API.

- [NVIDIA-COLMEIA.html](./NVIDIA-COLMEIA.html)

A página foi adicionada à branch `feat/nvidia-gratuita-colmeia`; não foi feito merge na `main` nem deploy.
