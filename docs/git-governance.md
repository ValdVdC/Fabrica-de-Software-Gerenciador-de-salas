# Governança de Git, Branches e CI/CD — SIGAAS

Este documento estabelece o modelo de versionamento, fluxo de branches, políticas de proteção e automação de CI/CD para o projeto **SIGAAS**.

---

## 1. Modelo de Branches

Adotamos o modelo de **3 Branches Permanentes Protegidas (`develop` -> `staging` -> `main`) com Squash & Merge exclusivo, limite de 400 LOC por PR e Releases orientadas a Git Tags na `main`**:

```text
feat/*, fix/*, docs/*, ci/*, chore/*, perf/*, test/*
   |  (PR: Squash & Merge, <= 400 LOC, TDD + Debate Adversarial + CI + CodeRabbit)
   v
develop  (Permanente, Protegida -- Integracao Continua e QA)
   |  (PR: Squash & Merge por fatia <= 400 LOC, CI + CodeRabbit)
   v
staging  (Permanente, Protegida -- Pre-Producao AWS)
   |  (PR: Squash & Merge por fatia <= 400 LOC + Gate 2 Humano, CI + CodeRabbit)
   v
main     (Permanente, Principal, Protegida -- Producao AWS; Tags v* -> release.yml)
```

### 1.1 Branches Permanentes (Protegidas)
- **`develop` (Integração Contínua / QA):**
  - Recebe as branches efêmeras via Pull Request após TDD, Debate Adversarial e CI verde.
  - **Nunca recebe commits diretos.**
- **`staging` (Pré-Produção AWS):**
  - Recebe promoções fatiadas (`<= 400` LOC) provenientes de `develop` via Pull Request.
  - Dispara atualização automática do ambiente de pré-produção na AWS após CI verde.
- **`main` (Branch Principal / Produção Estável):**
  - Branch padrão do repositório, contendo o código validado em produção.
  - Recebe promoções fatiadas (`<= 400` LOC) de `staging` via Pull Request com Gate 2 humano.
  - **Nunca recebe commits diretos.** Cada marco ou fechamento de Sprint gera uma Tag de release (`v0.1.0-sprint1`, `v0.2.0-sprint2`, `v1.0.0`, etc.).
- **Exceção de Hotfix:**
  - Correções críticas em produção (`fix/hotfix-*`) partem de `main`, entram via PR em `main` (`<= 400` LOC + Gate 2) e são retroportadas imediatamente via PR (`main -> staging -> develop`).

### 1.2 Branches Temporárias (Efêmeras / Auto-delete)
- **`feat/<nome>`** (ex: `feat/schema-postgres`, `feat/login-coordenador`):
  - Para implementação de novas funcionalidades derivadas de Specs SDD.
- **`fix/<nome>`** (ex: `fix/cors-origins`, `fix/alocacao-capacidade`):
  - Para correções de bugs identificados nos testes ou em produção.
- **`docs/<nome>`** (ex: `docs/spec-sprint2`, `docs/devops-git-governance`):
  - Para criação ou alteração de especificações, diagramas e documentação.
- **`ci/<nome>`** (ex: `ci/aws-auto-deploy-pipelines`):
  - Para alterações em pipelines de CI/CD e automações do GitHub Actions.
- **`chore/<nome>`** (ex: `chore/atualizar-dependencias`, `chore/config-ci`):
  - Para melhorias de tooling, scripts ou dependências.
- **`perf/<nome>`** (ex: `perf/paralelismo-openmp`):
  - Para otimizações de performance e paralelismo no motor em C.
- **`test/<nome>`** (ex: `test/cobertura-alocacao`):
  - Para adição ou ajuste exclusivo de testes automatizados.
- **Auto-delete:** Assim que o PR for aprovado e mesclado, a branch efêmera é automaticamente excluída pelo GitHub.

---

## 2. Políticas de Proteção de Branch (Branch Policies)

Para todas as branches permanentes (`develop`, `staging` e `main`):
1. **Require a pull request before merging:**
   - Bloqueia `git push` direto para `develop`, `staging` e `main`.
   - Exige abertura formal de PR com limite máximo de 400 linhas de código modificado.
2. **Require approvals (Mínimo 1 revisão):**
   - Garante que nenhuma mudança entre sem revisão do responsável técnico (Gate 2 na `main`).
3. **Require status checks to pass before merging:**
   - O PR só pode ser mesclado se o GitHub Actions CI (`Continuous Integration (CI)`) estiver 100% verde:
     - `Code Quality & Policy Enforcement`
     - `Backend Tests & Coverage (Pytest)`
     - `Allocation Engine (C & OpenMP)`
     - `Frontend Tests & Build (Angular)`
     - `Docker Environment Smoke Test`
4. **Dismiss stale pull request approvals when new commits are pushed:**
   - Se novos commits forem adicionados ao PR, qualquer aprovação anterior é invalidada para nova checagem.
5. **Require conversation resolution before merging:**
   - Todos os comentários e revisões devem ser marcados como resolvidos.
6. **Block force pushes & branch deletions:**
   - Protege o histórico contra `git push --force` e exclusões acidentais.
7. **Squash and Merge exclusivo:**
   - `allow_merge_commit=false` e `allow_rebase_merge=false`, garantindo histórico linear e atômico.

---

## 3. Automação de CI/CD (GitHub Actions)

### 3.1 Pipeline de CI (`.github/workflows/ci.yml`)
- Disparada em:
  - `push` para `main`, `staging` e `develop`.
  - `pull_request` aberto contra `main`, `staging` e `develop`.
- Etapas:
  1. Auditoria de tamanho de PR (`<= 400` LOC), sintaxe de scripts, linting (`Ruff`), segurança (`Bandit`) e formatação (`Prettier`).
  2. Execução da suíte completa de testes do backend com `Pytest` (cobertura mínima de 85%).
  3. Compilação e teste do motor em C com OpenMP (`Makefile`).
  4. Testes e build de produção do frontend (`Angular`).
  5. Smoke test em ambiente Docker.

### 3.2 Pipeline de Deploy AWS e Release
- **Staging (`.github/workflows/deploy-staging.yml`):** Atualiza automaticamente a instância AWS Staging após CI verde em `staging`.
- **Produção (`.github/workflows/deploy-prod.yml`):** Atualiza a instância AWS Produção após CI verde em `main` e aprovação no Environment `production` (Gate 2).
- **Release (`.github/workflows/release.yml`):** Disparada ao criar tags no padrão `v*` na `main` (ex: `v0.2.0-sprint2`), gerando GitHub Release com changelog.

---

## 4. Convenção de Commits e Releases
 
- **Padrão de Commits (Conventional Commits):**
  - Formato: `<tipo>(<escopo>): <descrição curta no imperativo>`
  - Tipos válidos:
    - `feat`: Nova funcionalidade no sistema.
    - `fix`: Correção de defeito/bug.
    - `docs`: Documentação e especificações SDD.
    - `test`: Adição ou refatoração de testes.
    - `perf`: Otimizações de desempenho (ex.: OpenMP no motor C).
    - `refactor`: Refatoração interna sem alteração de comportamento.
    - `chore`: Tarefas de build, dependências ou governança.
    - `ci`: Alterações no pipeline de CI/CD e automações GitHub.
  - Exemplos:
    - `feat(schema): adicionar tabelas de salas, blocos e horarios`
    - `feat(auth): implementar geracao e validacao de token jwt`
    - `test(engine): adicionar testes de integracao ctypes para motor c`
    - `perf(engine): paralelizar alocacao de horarios com openmp`
    - `fix(auth): tratar erro 401 para credenciais invalidas`
    - `docs(specs): adicionar especificacao sdd da sprint 2`
    - `ci(pr-size): validar limite de 400 linhas de codigo no pr`
- **Rastreamento de Sprints:**
  - O controle por Sprint é mantido exclusivamente no ClickUp, GitHub Milestones e tags de release. Commits e branches permanecem desacoplados e semânticos.
- **Tags de Release (Consolidação na `main` ao final da Sprint):**
  - `git tag -a v0.2.0-sprint2 -m "Release Sprint 2: Schema PostgreSQL e Casos de Uso"`
  - `git push origin v0.2.0-sprint2`
