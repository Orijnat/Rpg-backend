---
name: grimorium-postgresql
description: Use ao alterar modelos, tabelas, índices, relacionamentos, persistência ou migrações PostgreSQL/Sequelize do Rpg-backend.
---

# Persistência e migrações do Grimorium

Use esta skill para mudanças de schema e persistência no backend. Priorize compatibilidade com os dados existentes, repetibilidade das migrações e segurança contra perda de dados.

## Antes de alterar

- Leia `docs/modelo-dados.md`, os modelos relacionados e as migrações próximas em `database/migrations/`.
- Confira `database/migrate.js` antes de escolher a estratégia: o runner aplica `database/banco.sql` somente quando não encontra a tabela `usuarios`, aplica `database/banco_v2.sql` e executa as migrações incrementais em ordem de nome.
- Não reescreva migrações já existentes para acomodar uma mudança nova; crie uma migração incremental com prefixo de data/hora e nome descritivo.
- Confirme como o modelo é serializado e quais campos/aliases da API são consumidos pelo frontend antes de renomear ou remover dados.

## Regras de schema e migração

- Siga o padrão local das migrações: exporte `up(queryInterface)` e `down(queryInterface)` e use `queryInterface.sequelize.query(...)` quando esse for o padrão do arquivo relacionado.
- As migrações incrementais precisam ser idempotentes: `database/migrate.js` executa os `up` incrementais em cada execução. Use operações seguras como `IF NOT EXISTS` quando corretas para o caso e não dependa apenas do registro em `sequelize_meta` para impedir repetição.
- Faça `down` tão reversível quanto possível, mas não presuma que o runner customizado executa `down`. Antes de qualquer rollback, confirme a ferramenta e o ambiente; nunca execute operação destrutiva em produção sem autorização explícita e plano de backup/restauração.
- Preserve dados durante renomeações, conversões de tipo ou mudanças de relacionamento: planeje migração de valores, defaults, constraints e compatibilidade em etapas. Não descarte coluna/tabela com dados sem avaliar impacto e estratégia de recuperação.
- Use constraints e índices coerentes com as consultas e relacionamentos existentes. Evite índices redundantes e valide a necessidade antes de adicioná-los.
- Em SQL bruto, mantenha identificadores fixos no código e passe valores como parâmetros; não interpole entrada do usuário em SQL.
- Considere como os campos são mapeados pelo Sequelize, pelas tabelas canônicas em português e pela compatibilidade de API descrita em `docs/modelo-dados.md`.
- Não altere schema ou dados reais para testar. Use testes e uma base local descartável/configurada para esse fim; nunca assuma que a conexão ambiente é segura para operações destrutivas.

## Testes e validação

- Atualize os testes em `test/` para cobrir a mudança de modelo, compatibilidade e comportamento em execução repetida quando aplicável.
- Execute `npm test` no backend. Se a validação exigir PostgreSQL, confirme explicitamente que a configuração aponta para uma base local de teste antes de executar migrações.
- Revise o SQL de `up` e `down` em busca de perda de dados, bloqueios prolongados, dependências e comportamento em schema parcialmente atualizado.

## Checklist

- [ ] Migração nova, ordenável, compatível com o runner e idempotente.
- [ ] Dados existentes preservados ou transformação/recuperação documentada.
- [ ] `down` avaliado sem presumir que o runner o executará.
- [ ] Tipos, constraints, índices e aliases compatíveis com o domínio e a API.
- [ ] Testes executados sem acessar ou modificar produção.