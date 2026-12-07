# Ponte BABY V13 ↔ Colmeia CRYPY

**Estado:** ponte de cliente implementada no WEB3.1; conexão em produção depende de sessão BABY válida, CORS autorizado e rota generativa ativa no serviço Railway.

## Topologia
BABY V13 é o núcleo de inteligência central. As 13 nanobots e os 13 agentes são identidades destinatárias com especialidades distintas. LUCY-DEFENDER recebe uma perspectiva de revisão de segurança, mas continua sentinela independente: a resposta gerada pelo BABY não equivale a uma auditoria ou aprovação real da LUCY.

## Fluxo de cada consulta
1. A identidade escolhida envia a pergunta ao BABY.
2. A ponte consulta `POST /api/baby/prepare-response` para recuperar contexto da memória central.
3. A ponte encaminha contexto + especialidade ao fluxo generativo `POST /api/nvidia/chat`, o mesmo caminho utilizado por `chatboot-live.html`.
4. A resposta do BABY é devolvida com identificação explícita de que foi gerada pelo núcleo central.
5. Para nanobots, a resposta é gravada na memória individual local da abelha.
6. `askAllBees` consulta as 13 abelhas sequencialmente para não disparar 13 requisições simultâneas.

## Destinatários
- 13 nanobots ABE-01 a ABE-13: memória local individual; consulta ao BABY sob sua especialidade.
- 13 agentes oficiais: função `consultRecipient(id, pergunta)` para as 13 perspectivas registradas.
- LUCY-DEFENDER: função `consultRecipient("lucy-defender", pergunta)`; perspectiva de segurança via BABY não é substituto do runtime independente da LUCY.

## Segurança e requisitos
- Usa apenas o backend BABY conhecido: `https://baby-site-auth-production.up.railway.app`.
- Usa `credentials: include`; não embute tokens nem senhas no JavaScript.
- Requer cookie de sessão BABY válido e origem WEB3.1 permitida no CORS.
- Requer que o backend publicado exponha `/api/nvidia/chat`; essa rota é usada por `chatboot-live.html`, mas não aparece no `src/server.js` versionado atualmente. A ponte falha claramente se a rota não estiver ativa.
- Não usa APIs de terceiros diretamente. A inferência acontece no caminho central BABY configurado no servidor.
- Não autoriza ações de produção, operações financeiras, mudanças de permissão ou aprovação de segurança.
- O endpoint `/api/baby/capture` não é chamado pela ponte nesta versão para evitar registrar 13 vezes a mesma conversa; a resposta fica na memória local da abelha.

## Uso
```js
const swarm = window.CRYPY_NANOBEE_COGNITION;
await swarm.connectBaby();
const answer = await swarm.askBee("abe-04", "Analise este assunto...");
const all = await swarm.askAllBees("Analise este assunto...");
const securityReview = await swarm.consultRecipient("lucy-defender", "Avalie os riscos...");
```

## Estado de comprovação
Código e sintaxe podem ser verificados no repositório. Conexão real exige teste em navegador com sessão BABY ativa; não é declarada como concluída sem esse teste. O serviço publicado pode ter diferenças em relação ao código versionado.
