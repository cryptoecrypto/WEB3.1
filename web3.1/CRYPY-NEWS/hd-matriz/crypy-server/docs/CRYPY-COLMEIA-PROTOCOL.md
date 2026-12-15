# Protocolo CRYPY-COLMEIA/1

Este protocolo conecta participantes externos ao barramento sem compartilhar a chave mestra do BABY nem conceder permissões automaticamente.

## Contrato do participante

Cada participante expõe dois endpoints HTTPS:

### `GET /health`

Requer `Authorization: Bearer <token individual>`.

Resposta obrigatória:

```json
{
  "protocol": "CRYPY-COLMEIA/1",
  "participantId": "alice",
  "ready": true
}
```

O identificador deve corresponder exatamente ao participante cadastrado. Uma resposta de health confirma apenas o handshake; não marca a comunicação como concluída.

### `POST /messages`

Requer o mesmo token individual. Corpo:

```json
{
  "protocol": "CRYPY-COLMEIA/1",
  "message": {
    "id": "msg-00001",
    "from": "baby",
    "to": "alice",
    "intent": "pesquisar",
    "payload": {}
  }
}
```

Resposta de entrega sem resposta:

```json
{ "accepted": true, "receiptId": "recibo-unico" }
```

Resposta de ida-e-volta:

```json
{
  "accepted": true,
  "receiptId": "recibo-unico",
  "reply": { "text": "Resposta do participante" }
}
```

Somente `accepted=true`, um `receiptId` e um objeto `reply` permitem marcar a ida-e-volta como verificada. A resposta precisa ser produzida pelo próprio participante, não pelo BABY.

## Configuração no servidor

- `CRYPY_PARTICIPANT_ENDPOINTS`: JSON com o mapa `{ "alice": "https://agente.example", "abe-01": "https://mel.example" }`.
- `CRYPY_PARTICIPANT_TOKEN_<ID>`: token individual de cada participante, com o ID em maiúsculas e hífens convertidos em sublinhados. Exemplos: `CRYPY_PARTICIPANT_TOKEN_ALICE`, `CRYPY_PARTICIPANT_TOKEN_ABE_01`, `CRYPY_PARTICIPANT_TOKEN_LUCY_DEFENDER`.

Os tokens devem ser configurados somente no gerenciador de variáveis do servidor. Nunca colocar tokens em HTML, JavaScript público, commits, logs ou no mapa de endpoints.

## Ativação e permissões

1. Configurar endpoint e token individuais.
2. Fazer o registro conectar com `integration.kind="webhook"`; o BABY executa o handshake.
3. O Sensei concede somente as capacidades e tarefas necessárias àquela identidade.
4. Enviar uma mensagem de teste pelo barramento.
5. Conferir recibo, resposta e trilha de auditoria.

O estado `conectada` indica handshake. O estado operacional da Colmeia só é contado após uma entrega e resposta reais.

## Limites desta versão

- O adaptador implementa transporte HTTP síncrono e resposta no mesmo ciclo; não é uma fila assíncrona nem um mecanismo de inferência.
- As abelhas que hoje rodam no navegador ainda precisam de um adaptador de sessão autenticado para não expor credenciais do servidor.
- A LUCY-DEFENDER deve ter endpoint e token próprios, separados da abelha LUCY.
- Nenhum endpoint ou segredo de participante está configurado por este commit.
