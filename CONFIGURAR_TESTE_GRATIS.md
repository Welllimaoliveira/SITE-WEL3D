# Teste grátis 14 dias: como colocar no ar

Páginas novas: `teste-gratis.html` (escolher ferramenta + cadastro) e `cliente.html` (Área do Cliente).
API em `api/` (funções da Vercel). Banco: Supabase. E-mail: Brevo (ou Resend).

## 1. Supabase (banco + instaladores)
1. Crie um projeto gratuito em supabase.com (região São Paulo).
2. SQL Editor > New query > cole `supabase/schema.sql` > Run.
3. Storage > New bucket > nome `instaladores` > **Private** (não marque público).
4. Envie os instaladores respeitando o caminho de `api/_lib/products.js`.
   Ex.: `arvore-projeto/WellTec3D_ArvoreProjeto_Setup_v1.0.0.exe`.
5. Project Settings > API: copie a **Project URL** e a chave **service_role** (secreta).

## 2. Brevo (e-mail do link de acesso)
1. Crie conta gratuita em brevo.com (300 e-mails/dia).
2. Senders > adicione e confirme `welltec3d@outlook.com` como remetente.
3. SMTP & API > API Keys > gere uma chave.

## 3. Variáveis na Vercel (Project > Settings > Environment Variables)
| Nome | Valor |
|---|---|
| `SUPABASE_URL` | Project URL do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | chave service_role |
| `SUPABASE_BUCKET` | `instaladores` |
| `BREVO_API_KEY` | chave da Brevo |
| `MAIL_FROM` | `welltec3d@outlook.com` |
| `SESSION_SECRET` | texto aleatório com 40+ caracteres |
| `SITE_URL` | `https://weltec3d-site.vercel.app` |
| `LICENSE_PRIVATE_KEY` | saída de `node scripts/gerar-chaves-licenca.js` |

Guarde a chave pública que o mesmo script mostra: ela vai dentro dos plugins na fase 2.
Sem essas variáveis, o cadastro em produção responde "temporariamente indisponível".

## 4. Publicar
```
npm run build
git add -A && git commit -m "Teste gratis 14 dias" && git push
```

## Testar no computador (sem Supabase/e-mail)
```
npm run dev
```
Abra http://127.0.0.1:4174/teste-gratis.html. Os dados ficam em `.data/dev-db.json`
e o link de acesso aparece num botão amarelo (modo de teste local).

## Rotina do dia a dia (Supabase > Table Editor)
- `painel_trials`: quem testa o quê, dias restantes, último uso.
- Estender teste, liberar troca de PC e converter em licença paga: comandos no fim de `supabase/schema.sql`.

## Ferramentas e instaladores
Edite `api/_lib/products.js`. `installer: null` mostra "Instalador em preparação" no painel.
Hoje só a Árvore do Projeto tem caminho de instalador definido.

## Importante: o bloqueio após 14 dias depende da fase 2
O site já controla cadastro, prazo, chave e download, e a API `/api/license/validate`
já vincula a máquina e assina a licença. Mas os plugins ainda precisam chamar essa API
(biblioteca `WellTec3D.Licensing`) para travar no dia 15. Até lá, quem baixar continua usando.
