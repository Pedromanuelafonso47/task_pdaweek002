---
name: revisao-seguranca-dados
description: Revê alterações no AGROGENIUS que tocam em acesso a dados de propriedades (FarmAccessService, farmId, plantingId, clientId) ou no controlo de atuadores IoT (iot/safety.ts). Usa-a ao rever um PR ou diff deste repositório antes de fundir.
---

# Revisão de segurança de dados e IoT (AGROGENIUS)

Esta skill define o que rever num diff do AGROGENIUS e como reportar. Escreve sempre em português de Angola.

## Regras a rever

**(a) Acesso a dados de propriedades**
- Todo o acesso a dados de uma propriedade passa por `FarmAccessService` (`apps/api/src/modules/access/farm-access.service.ts`), que é o único ponto de isolamento multi-tenant.
- Quando o código recebe `farmId`, `plantingId` ou `clientId`, tem de os validar contra a organização do utilizador autenticado. Um identificador vindo do pedido nunca é confiável sem essa validação.
- Procura: consultas Prisma a tabelas de propriedades que não passam por `FarmAccessService.assert` ou `farmIds`; rotas novas sem validação; `findUnique` ou `findFirst` por id sem filtro de organização.

**(b) Atuadores IoT**
- Ligar um atuador (bomba, válvula, relé) passa por `validateCommand` em `apps/api/src/modules/iot/safety.ts`, no servidor.
- Desligar nunca é bloqueado. Qualquer alteração que bloqueie um comando OFF é um achado BLOQUEIA.
- Ligar uma bomba sem proteção contra funcionamento a seco não passa. Verifica os limites `HARD_MAX_RUN_SEC`, `UNPROTECTED_PUMP_MAX_SEC`, `WATER_READING_MAX_AGE_MS` e `MAX_COMMANDS_PER_MINUTE`, e se foram alterados sem razão.
- Um comando de atuador que chegue por um caminho novo, sem passar por `validateCommand`, é BLOQUEIA.

**(c) Testes para regras alteradas**
- Cada regra de (a) ou (b) que o diff altere tem de ter um teste que falharia se a regra fosse removida. Verifica em `apps/api/src/modules/iot/safety.spec.ts` e, para o motor de recomendações, em `apps/api/src/modules/recommendations/engine/engine.spec.ts`.
- Procura também testes `.spec.ts` novos no diff ou ao lado do ficheiro alterado, mesmo que não estejam nos ficheiros de referência acima.
- Se a regra mudou e não há teste novo ou alterado que a cubra, é BLOQUEIA.
- O caso Huambo de `engine.spec.ts` tem de continuar a passar. Se o diff o remover ou enfraquecer, é BLOQUEIA.

## Não repitas o que as ferramentas já apanham

Não reportes erros de lint, de typecheck (`npm run typecheck`) nem de build. Essas ferramentas já os apanham. Foca-te no que só a leitura do código revela.

## Não inventes achados

Só reportas um achado se conseguires apontar a linha exata do código e explicar o cenário concreto em que falha. Se não tiveres a certeza, classifica como DÚVIDA. Se não encontrares nada, diz que não encontraste nada.

## Classificação

- **BLOQUEIA**: quebra uma das regras (a), (b) ou (c), ou introduz uma falha de segurança ou de isolamento entre organizações. Não se funde sem correção.
- **SUGESTÃO**: melhora a segurança ou a clareza sem que haja falha concreta. Não bloqueia a fusão.
- **DÚVIDA**: parece um problema, mas não consegues confirmá-lo a partir do código. Diz o que faltaria para o confirmar.

## Formato de cada achado

```
**[CLASSIFICAÇÃO]** `ficheiro:linha`
- **Problema:** o que está errado, em uma ou duas frases.
- **Por que importa:** o impacto concreto (dados de outra organização, atuador ligado sem proteção, etc.).
```

Ordena os achados do mais grave para o menos grave. Termina com um veredicto: "Pode fundir" ou "Não fundir até resolver BLOQUEIA".
