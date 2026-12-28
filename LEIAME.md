# Evolution América — API

Servidor da plataforma de cursos de Inteligência Artificial (escolas, turmas, estudantes, avaliações, dúvidas e EVO IA), em português do Brasil, inglês e espanhol.

## Rodar no computador
```
npm ci
npm start          # porta 3001
npm test           # testes automáticos
```
Fora do Railway, a API cria duas escolas de demonstração (Colégio Atlas e Instituto Nova Era) para testes.

## Railway (produção) — variáveis
| Variável | Para quê |
|---|---|
| `DATA_DIR=/data` | **Obrigatória.** Pasta do Volume do Railway. Sem ela, os dados somem a cada atualização. |
| `TOKEN_SECRET` | Opcional. Se não existir, a API gera um segredo aleatório e guarda no volume. |
| `OWNER_PASSWORD` | Opcional. Senha inicial do dono. Sem ela, a API mostra uma senha provisória uma única vez nos Deploy Logs e pede a troca no primeiro acesso. |
| `ALLOWED_ORIGINS` | Opcional. Endereço(s) do site separados por vírgula, para só ele usar a API. |
| `SEED_DEMO=1` | Opcional. Cria as escolas de demonstração também em produção. |

Nunca coloque senhas, chaves ou tokens neste repositório.

## Segurança
- Senhas publicadas (as antigas de demonstração) não valem em produção: quem as usa precisa trocar no próximo acesso.
- Login com limite de tentativas (8 erros em 15 minutos).
- Dono e equipe da escola: senha com 8+ caracteres, letras e números. Estudante: 6+.
- Cópia de segurança diária em `DATA_DIR/backups` (14 dias) e download completo no Painel Evolution.
