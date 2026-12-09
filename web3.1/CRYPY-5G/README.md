# CRYPY 5G + Edge — fundação de conectividade

## Estado real

Esta entrega adiciona uma camada cliente de **consciência de conectividade** ao WEB3.1 e prepara um transporte WebSocket seguro para um serviço Edge futuro. Ela **não instala uma rede 5G**, não provisiona SIM/eSIM, antenas, núcleo 5G, network slicing ou infraestrutura de operadora.

O navegador usa automaticamente a rede disponível no dispositivo (Wi‑Fi, 4G, 5G etc.). A API Network Information, quando suportada pelo navegador, informa métricas aproximadas como effectiveType, RTT e downlink; ela não confirma de forma confiável que o rádio está conectado em 5G. Por isso o painel reporta métricas observadas, não um selo falso de “5G ativo”.

## Componentes entregues

- `crypy-5g-client.js`: estado online/offline, métricas de rede disponíveis, eventos `crypy:connectivity` e `crypy:edge-message`.
- Transporte WebSocket opcional, somente por URL `wss://` informada explicitamente pelo operador.
- Reconexão exponencial limitada a 30 s.
- Nenhum dado é transmitido por padrão; `send()` só envia quando uma conexão Edge explícita está aberta.
- Sem credenciais, tokens ou segredos embutidos no frontend.

## Uso

```html
<script src="/web3.1/CRYPY-5G/crypy-5g-client.js"></script>
<script>
  const unsubscribe = window.Crpy5G.subscribe((state) => {
    console.log("Conectividade CRYPY", state);
  });

  // Opcional: informar endpoint WSS já provisionado e autorizado.
  // window.Crpy5G.start({ edgeUrl: "wss://edge.exemplo.com/comeia" });

  // Ao desmontar a interface:
  // unsubscribe();
  // window.Crpy5G.stop();
</script>
```

## Próximas dependências externas (não provisionadas nesta alteração)

1. Escolher operadora e confirmar cobertura, plano, SIM/eSIM e política de dados.
2. Provisionar um serviço Edge/MEC e endpoint WSS com TLS, autenticação, autorização e limites.
3. Definir protocolo de eventos, identidade de dispositivos/agentes, filas, confirmação, idempotência e retenção.
4. Adicionar telemetria de latência/disponibilidade e testes em rede real 4G/5G/Wi‑Fi.
5. Para dispositivos físicos/IoT, cadastrar equipamentos e aplicar segurança, consentimento e regras de operação.

## Segurança e limites

- Não enviar chaves de API, dados pessoais ou comandos de controle por este canal sem autenticação e autorização no backend.
- Não interpretar `effectiveType: "4g"` como prova de 4G/5G físico; é uma estimativa de qualidade.
- Edge/MEC e baixa latência dependem da operadora, localização do workload, roteamento, dispositivo e carga. 5G não acelera automaticamente os modelos de IA.

## Compatibilidade

A API Network Information não está disponível em todos os navegadores. Quando ausente, os campos ficam como `unknown`/ `null`, sem impedir a conectividade normal do site.
