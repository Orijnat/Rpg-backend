---
name: grimorium-api
description: Use ao criar, corrigir ou revisar endpoints, validação, autorização, serialização ou integrações da API Express do Grimorium no Rpg-backend.
---

# Desenvolvimento da API do Grimorium

Use esta skill para mudanças na API REST Node.js/Express que atende a ficha de RPG. O objetivo é manter autorização no servidor, validar entradas e preservar o contrato já consumido pelo frontend.

## Antes de alterar

- Consulte `README.md` para comandos e proteções HTTP e `docs/modelo-dados.md` para campos e compatibilidade.
- Leia as rotas, middlewares, controller/serviço e testes do domínio afetado antes de escolher onde implementar.
- Para ficha de personagem, confira `src/schemas/apiSchemas.js` e `src/services/characterPublic.js`; não crie um segundo formato de serialização.
- Use ES modules e siga os padrões de código próximos ao trecho alterado.

## Regras de implementação

- Mantenha as rotas em `src/routes/` responsáveis por compor middleware, validação e controller; deixe regras de domínio nas camadas já usadas pelo domínio.
- Valide entradas com os schemas Zod de `src/schemas/apiSchemas.js` e o middleware `validar` de `src/middlewares/validate.js`. Limite tamanho, formato e valores conforme os padrões existentes; não confie na validação do navegador.
- Aplique autenticação e autorização no servidor. Verifique propriedade do recurso, campanha e perfil em cada operação; não aceite do cliente alterações de papel/permissão nem exponha dados privados por uma rota de leitura.
- Preserve as respostas e aliases legados documentados em `docs/modelo-dados.md`. Ao alterar payloads da ficha, confira o efeito no frontend `Rpg-ficha` antes de mudar o contrato.
- Use `publicCharacter()` para serializar personagens. Nunca devolva o objeto bruto de usuário, hash de senha, senha do cofre, tokens ou outros segredos; a serialização pública já remove campos sensíveis.
- Retorne erros com o formato/status já adotados pelo middleware e controllers. Não envie stack traces, SQL, credenciais ou detalhes internos ao cliente e não registre tokens ou senhas em logs.
- Faça mudanças pequenas e compatíveis. Não amplie permissões nem torne públicos dados de mestre, notas privadas, conteúdo oculto ou arquivos sem verificar o controle de acesso existente.

## Testes e validação

- Acrescente ou atualize testes para o comportamento novo, incluindo entradas inválidas e casos sem autorização/propriedade quando aplicável.
- Use os helpers e padrões já existentes em `test/`; evite adicionar dependências para testes simples.
- Execute `npm test` no backend e verifique a resposta/contrato afetado. `package.json` não define script de lint; não presuma que `npm run lint` exista.
- Para mudanças no formato consumido pela ficha, confira também os testes relevantes em `Rpg-ficha` quando esse repositório estiver disponível.

## Checklist

- [ ] Entrada validada no servidor e limitada em tamanho/valores.
- [ ] Autenticação, autorização e propriedade verificadas no backend.
- [ ] Resposta mantém o contrato e aliases existentes, sem dados sensíveis.
- [ ] Testes cobrem caminho de sucesso e falhas relevantes.
- [ ] Nenhum segredo, dado privado ou erro interno é exposto em resposta/log.