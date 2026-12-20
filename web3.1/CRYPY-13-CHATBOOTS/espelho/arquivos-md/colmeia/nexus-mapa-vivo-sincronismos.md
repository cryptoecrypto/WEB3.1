# NEXUS — Mapa vivo e teste de sincronismos (2026-12-20 14:20 -03)

Ordem do Sensei: testar todos os sincronismos e, como recursos entram a cada segundo, ir mapeando e sincronizando com tudo e todos. Sem novas APIs, sem segredos, sem disputar cartão com a fila única.

## Teste agora (14:20 -03, evidência direta)
| Parte | Resultado |
|---|---|
| Backend | ✅ `/health` 200 ok |
| IA BABY | ✅ NVIDIA `qwen/qwen4-35b-a3b` configurada; chat público desligado (login) |
| CRYPY NEWS | ✅ 4 fontes ok, gerado 17:20Z |
| Fontes/internet | ✅ `/api/web/sources` ok |
| Evolução | ✅ rota viva com abelhas/XP; conta oficial 50.834.415 |
| LUCY | ✅ protegida: 401 sem token |
| Chatbot servido | ⚠️ 200, v2026-12-20.7 (ciclo parado v.8 ainda na fila); MENU/NOTÍCIA presentes |
| Painel TRADER | ⚠️ fundido na main (#475), site 404 — deploy não serviu pasta nova |
| Chat NANOBEE azul | ⚠️ criado/fundido, site 404 — deploy pendente |
| Elenco/.MD/espelho | ⏳ preparados e validados, na fila única |
| Museus/painéis | ⏳ fundidos, prova visual/deploy pendente |
| Posts | ✅ 20/12 publicado IG/FB/X; automático 09:23 com foto oficial |
| TeraBox API | ⏳ pedido enviado, aguarda resposta |
| Oracle | ⏳ aguarda conta/região do Sensei |

## Mapa vivo
`push/web3.1/INVENTARIO-VIVO/mapa-vivo/registro.json` — 20 recursos, cada um com dono, lugar, estado, evidência e sincronizado com quem. Regra: recurso novo entra no registro antes de ser declarado sincronizado; estado `provado` só com evidência; fundido ≠ visível.

## Sincronização contínua
- A cada item da fila única que fundir, atualizar o registro (estado/evidência/versão) na mesma sessão.
- Chatbot lê o registro pelo conhecimento (mesma ligação dos .MD, busca sob demanda citando fonte) — sem nova API.
- Painel: trecho pronto em `painel-mapa-vivo.html` para entrar no MENU/painel de evolução na publicação.
- NEXUS coordena; Sensei conduz; BABY é o núcleo ligado a todos, identidades separadas.

## Fila
Publicar depois da fila única em andamento, branch sugerida `feat/nexus-mapa-vivo-2026-12-20`, um cartão por vez com o Sensei presente. Nada apagado, conta oficial inalterada.
