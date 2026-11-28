# Relatório Técnico: Sprint 12

## Sistema Integrado de Gestão Acadêmica e Alocação de Salas com IA (SIGAAS)

**Disciplina:** Fábrica de Software & Tópicos Avançados em Computação  
**Curso:** Curso de Bacharelado em Ciência da Computação  
**Turma:** 8MB - CC  
**Equipe:** Grupo 31 — SIGAAS  
**Entrega:** Sprint 12 - Versão Final do Sistema (Code Freeze `v1.0.0`, Motor OpenCL + OpenMP, Planejamento de Vídeos e Ensaio Completo)  
**Data-Limite de Entrega:** 28 de Novembro de 2026 às 23:59  
**Repositório Oficial no GitHub:** [https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas)

---

### 1. Identificação da Equipe e Distribuição de Papéis

| Integrante | Matrícula | Papel no Squad | Responsabilidade Técnica Principal |
| :--- | :---: | :--- | :--- |
| **Ewerton Thyago Tavares da Silva** | 01573977 | Scrum Master (Líder) | Facilitação ágil, gestão de entregas, governança de branches e submissão no Teams |
| **Wesclei Batista Da Cruz Júnior** | 01606772 | Product Owner | Levantamento de requisitos, regras de negócio e validação dos critérios de aceite |
| **Osvaldo Vasconcelos de Carvalho** | 01614171 | Dev Backend / Sistemas | Arquitetura de API, integração FFI C/OpenMP/OpenCL (`ctypes`), endpoints e migrations |
| **Gabriel Porfírio dos Santos** | 01591399 | Dev Frontend | Interface SPA Angular 20, componentes, estados reativos e interceptors |
| **Flávio Vecch de Brito Farias** | 01600988 | DBA & Documentação | Modelagem relacional PostgreSQL, scripts de seed, integridade e documentação técnica |

---

# PARTE 12 - SPRINT 12: VERSÃO FINAL DO SISTEMA (`v1.0.0`), CODE FREEZE, VÍDEOS E ENSAIO COMPLETO

## 12.1 Versão Final Congelada (`v1.0.0`) e Evidência do Motor OpenCL + OpenMP

A Sprint 12 (data oficial de entrega: **28/11/2026**) consolida o congelamento da **Versão Final do Sistema (`v1.0.0`)** do **SIGAAS**, em conformidade com a especificação normativa `SPEC-012` (`docs/specs/sprint12-versao-final.md`, História 3 e Seção 4) e a especificação do motor heterogêneo `SPEC-M2-01` (`docs/specs/spec-motor-opencl-cuda.md`).

Em estrita observância à **Seção 4.2 da `SPEC-012` (Regra de Honestidade da Entrega)**, este relatório registra exclusivamente os componentes efetivamente mesclados na branch `main` até o commit base `d7c096f` e os números estatísticos reais medidos em `backend/app/motor/relatorio_benchmark_c.md`.

### 12.1.1 Evolução Arquitetural da Versão `v1.0.0` (OpenCL + OpenMP)

O motor de alocação nativo em C11 (`backend/motor_alocacao/`) foi evoluído para operar com quatro modos de execução selecionáveis (`auto`, `opencl`, `openmp` e `cpu_sequencial`), mantendo zero dependências de banco de dados e comunicação em memória com o FastAPI via `ctypes`:

1. **Checagem de Conflito Docente e Alinhamento ABI 64-bit (`PR #113`, commit `acfa97e`):** inclusão de `int32_t professor_id` na struct `TurmaC` (32 bytes com validação `_Static_assert`), pool pré-alocado por thread (`PoolOcupacao`) sem `realloc` em região paralela e mapeamento denso de docentes para impedir colisão de horários de um mesmo professor em salas distintas.
2. **Descoberta de Dispositivos e Compilação JIT OpenCL (`PR #114`, commit `2be62a3`):** módulo `motor_opencl.{h,c}` compilado sob `#ifdef USE_OPENCL` com priorização `GPU -> ACCELERATOR -> CPU`, captura segura de `CL_PROGRAM_BUILD_LOG` e limpeza determinística via `liberar_recursos_motor()`.
3. **Execução do Kernel Multi-Start, Profiling e Fallback (`PR #115`, commit `a53298a`):** kernel OpenCL `alocar_turmas_multistart` com profiling de eventos (`CL_PROFILING_COMMAND_START/END`) separando tempo de kernel e transferências H2D/D2H, além de fallback automático e auditável para OpenMP (`fallback_ativado: true`) quando OpenCL estiver indisponível ou falhar.
4. **Ponte `ctypes` v2, Seleção de Backend e Endpoint de Dispositivos (`PR #116`, commit `037e2e7`):** exposição das structs `OpenCLDeviceInfoC` (192B) e `MetricasAlocacaoC` (144B), criação do endpoint autenticado `GET /api/v1/motor/dispositivos` (RBAC `ADMIN` e `COORDENADOR`) e retorno dos campos `backend_usado`, `fallback_ativado`, `dispositivo_opencl`, `tempo_kernel_ms` e `tempo_transferencia_ms` em `/api/v1/alocacao/otimizar` e `/api/v1/alocacao/benchmark`.
5. **Indicador Visual de Backend na Interface Angular (`PR #117`, commit `687d971`):** exibição do backend efetivamente utilizado (`OpenCL` com nome do dispositivo e tempos de kernel/transferência, ou `OpenMP (CPU)`) no grid de métricas da aba de Alocação Inteligente em `/admin`.

### 12.1.2 Benchmark Estatístico Real Medido (`N=10`, OpenMP CPU vs. OpenCL GPU)

Os resultados abaixo foram coletados de forma reproduzível e registrados em `backend/app/motor/relatorio_benchmark_c.md` no ambiente de medição oficial: **CPU AMD64 Family 25 Model 80 Stepping 0** (`3901,0 MHz`, 6 núcleos físicos / 12 lógicos, 13,89 GB RAM, Windows 11), compilador **gcc 15.2.0** com flags `-Wall -Wextra -pedantic -std=c11 -O3 -fPIC -fopenmp -shared -DUSE_OPENCL -lOpenCL`, **4 threads OpenMP** e dispositivo OpenCL **`AMD Radeon(TM) Graphics`** (`N=10` repetições por carga).

| Carga (Turmas x Salas) | Média Seq (ms) | Desvio Seq (ms) | CV Seq (%) | Média OpenMP (ms) | Desvio OpenMP (ms) | CV OpenMP (%) | Speedup OpenMP | Eficiência OpenMP | Estabilidade (`CV < 15%`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **10 x 5** | 1,43 | 0,09 | 6,51% | 0,51 | 0,04 | 7,41% | **2,79x** | 69,7% | Aprovado |
| **50 x 20** | 3,50 | 0,40 | 11,31% | 1,45 | 0,09 | 6,01% | **2,42x** | 60,5% | Aprovado |
| **100 x 40** | 19,14 | 1,32 | 6,90% | 5,93 | 0,23 | 3,84% | **3,23x** | 80,7% | Aprovado |
| **500 x 150** | 377,64 | 25,53 | 6,76% | 119,00 | 7,43 | 6,24% | **3,17x** | 79,3% | Aprovado |

#### Comparativo Honesto: CPU Sequencial vs. OpenMP CPU vs. OpenCL GPU (`N=10`)

| Carga (Turmas x Salas) | CPU Sequencial (ms) | OpenMP CPU (ms) | OpenCL Total (ms) | Speedup OpenMP | Speedup OpenCL | Kernel OpenCL (ms) | Transf. H2D/D2H (ms) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **10 x 5** | 1,43 | 0,51 | 1,60 | **2,79x** | 0,89x | 1,11 | 0,01 |
| **50 x 20** | 3,50 | 1,45 | 4,20 | **2,42x** | 0,83x | 3,27 | 0,01 |
| **100 x 40** | 19,14 | 5,93 | 22,00 | **3,23x** | 0,87x | 21,03 | 0,02 |
| **500 x 150** | 377,64 | 119,00 | 716,60 | **3,17x** | 0,53x | 713,18 | 0,02 |

**Análise Técnica Honesta:** o paralelismo em CPU via **OpenMP** obteve aceleração consistente e estável (`CV < 15%` em todos os cenários), alcançando **3,23x de speedup** e **80,7% de eficiência** em `100 x 40`, e **3,17x** em `500 x 150`. No backend **OpenCL** executado sobre a GPU integrada `AMD Radeon(TM) Graphics`, o custo de transferência H2D/D2H foi desprezível (`0,01` a `0,02 ms`), porém a natureza irregular e com desvios condicionais (*branch divergence*) da heurística construtiva gulosa penalizou o tempo de kernel na iGPU frente aos núcleos de CPU de alta frequência (`0,53x` a `0,89x`). Essa constatação empírica valida integralmente a decisão arquitetural de manter o suporte OpenCL com profiling transparente, seleção explícita de backend e fallback automático para OpenMP.

---

## 12.2 Evidências dos Principais Módulos em Funcionamento

Na versão congelada `v1.0.0`, todos os módulos principais operam de forma integrada nas 3 camadas da arquitetura (**Angular 20 SPA**, **FastAPI Python 3.12** e **PostgreSQL 16 + Motor C11/OpenMP/OpenCL + IA `scikit-learn`**):

| Módulo do SIGAAS | Rotas / Componentes Verificados | Funcionalidade Comprovada na `v1.0.0` |
| :--- | :--- | :--- |
| **Autenticação e RBAC Multi-Campus** | `/login`, `POST /api/v1/auth/login`, `deps.py` | Autenticação JWT (HS256), proteção contra *timing attacks* (`DUMMY_HASH`), 5 perfis (`admin`, `coordenador`, `secretaria`, `professor`, `aluno`) e isolamento por `campus_id`. |
| **Infraestrutura e Cadastros** | `/admin`, `/secretaria`, 14 tabelas PostgreSQL | CRUD completo de campi, salas, equipamentos, cursos, disciplinas, turmas e matrículas com contagem atômica e 3 migrations Alembic (`001` a `003`, incluindo 6 índices compostos). |
| **Motor de Alocação HPC** | `POST /api/v1/alocacao/otimizar`, `/benchmark`, `GET /api/v1/motor/dispositivos`, aba Alocação em `/admin` | Alocação sem choques de sala ou professor em `O(T * S)`, seleção de backend (`auto`, `opencl`, `openmp`, `cpu_sequencial`), badge visual de backend na UI e persistência com auditoria. |
| **IA Preditiva (Human-in-the-Loop)** | `POST /api/v1/ia/analisar`, `GET /api/v1/sugestoes`, `PATCH /api/v1/sugestoes/{id}` | Pipeline `HistGradientBoostingClassifier` + `CalibratedClassifierCV` (`TimeSeriesSplit`), geração de `SugestaoRemanejamento` pendente quando ociosidade `>= 40%` (e desperdício `>= 10` lugares), com troca de sala condicionada à aprovação humana. |
| **Grades Horárias** | `/professor`, `/aluno`, `GET /api/v1/horarios/meus` | Visualização semanal personalizada para docentes e discentes (incluindo painel `Minhas Matriculas`), respeitando o isolamento de perfil e campus. |
| **Dashboard, Relatórios e Auditoria** | `/dashboard`, `/relatorios`, `/historico`, `GET /api/v1/logs` | Indicadores de ocupação por turno/campus, exportação CSV em streaming com proteção contra CSV Injection e trilha imutável `LogAlocacao`. |
| **Documentação e Operação Local** | Swagger `/api/v1/docs`, `docs/manuais/`, `make setup`, `scripts/serve_local.py` | OpenAPI 3.1 dos 17 grupos de endpoints, Manual Técnico (378 linhas), Manual do Usuário (244 linhas, 16 capturas), ambiente Docker Compose e modo de contingência local em SQLite. |

### Evidências de Integração Contínua (CI) na Branch `main`

O último commit de código-fonte consolidado na `main` antes do Code Freeze ocorreu no **PR `#117` (commit `687d971`)**, validado integralmente pelo **GitHub Actions Run `#46155068495`** (duração total `5m33s`, **5/5 checks `SUCCESS`**). O commit subsequente `d7c096f` (PR `#118`) adicionou exclusivamente o documento `docs/entregas/roteiro-videos-e-apresentacao.md`.

| Check de CI (GitHub Actions — Run `#46155068495`) | Status | Duração | Evidência Verificada no Log |
| :--- | :---: | :---: | :--- |
| **1. Code Quality & Policy Enforcement** | `SUCCESS` | `24s` | `py_compile`, `ruff`, `bandit` (segurança estática) e `prettier --check` 100% aprovados. |
| **2. Allocation Engine (C & OpenMP)** | `SUCCESS` | `21s` | Compilação limpa do motor C11 com OpenMP e OpenCL (`PoCL`), zero erros e zero warnings bloqueantes. |
| **3. Backend Tests & Coverage (Pytest)** | `SUCCESS` | `2m44s` | **293 testes aprovados** (0 falhas), cobertura global de **89,93%** (acima do piso mínimo obrigatório `>= 85%`). |
| **4. Frontend Tests & Build (Angular)** | `SUCCESS` | `41s` | **167/167 specs Karma/ChromeHeadless SUCCESS** e build de produção Angular limpo (**480,25 kB** inicial / `116,42 kB` transferido). |
| **5. Docker Environment Smoke Test** | `SUCCESS` | `2m17s` | Build das imagens, inicialização full-stack (`db`, `backend`, `frontend`, `cron`), healthchecks e smoke tests HTTP aprovados. |

---

## 12.3 Correções de Bugs Realizadas e Limitações Conhecidas

### 12.3.1 Correções de Bugs e Saneamentos Aplicados na Sprint 12

| Correção Aplicada | PR / Commit | Causa Raiz e Solução Validada |
| :--- | :---: | :--- |
| **Conflito de horário de professor no motor C** | `#113` (`acfa97e`) | O motor anterior verificava apenas colisão de sala, permitindo que o mesmo docente fosse alocado simultaneamente em salas distintas. Adicionado `int32_t professor_id` em `TurmaC` (32B), pool de ocupação pré-alocado por thread e verificação determinística de sobreposição docente (coberto por testes TDD em `test_motor_c.py`). |
| **Limpeza normativa de domínio `@ufma.br` em testes** | `#117` (`687d971`) | Identificadas 7 ocorrências de domínio externo não autorizado (`@ufma.br`) em fixtures de teste Angular (`admin.component.spec.ts`, `secretaria.component.spec.ts` e `admin.service.spec.ts`). Todas foram substituídas por `@sigaas.edu` em conformidade com a Regra 8 do `AGENTS.md`. |
| **Drift de contrato em `/api/v1/motor/status` e proteção RBAC de dispositivos** | `#116` (`037e2e7`) | `MotorStatusResponse` omitia o campo `heuristica` retornado pelo serviço. O contrato foi sincronizado com `heuristica`, `opencl_disponivel`, `dispositivo_opencl_padrao` e `backends_suportados`, e o novo endpoint `GET /api/v1/motor/dispositivos` foi protegido com JWT e RBAC (`ADMIN` e `COORDENADOR`). |
| **Segurança de memória e fallback OpenCL -> OpenMP** | `#114` / `#115` (`2be62a3`, `a53298a`) | Garantida liberação determinística de handles OpenCL (`liberar_recursos_motor` via `atexit`), tratamento seguro de OOM com barreira OpenMP uniforme e fallback transparente para OpenMP quando o dispositivo OpenCL não está disponível. |

### 12.3.2 Declaração Transparente de Limitações Conhecidas (Adiadas para 29/11 a 07/12)

Conforme registrado na auditoria técnica da Sprint 12 (`PR #112`, commit `27a878b`) e na Seção 4.3 da `SPEC-012`, as seguintes limitações conhecidas estão documentadas de forma transparente e especificadas em `docs/specs/` para a janela de ajustes finais pós-Code Freeze (**29/11 a 07/12/2026**), sem comprometer o funcionamento estável da `v1.0.0`:

1. **Segurança Avançada, MFA TOTP e Paridade RBAC (`docs/specs/spec-seguranca-mfa-rbac.md` — `SPEC-014`):** endpoints auxiliares (`/campi`, `/equipamentos` GET e `/motor/status` + `/teste-integracao`) ainda aguardam restrição uniforme; política reforçada de senhas (guarda UTF-8 `<= 72` bytes em `get_password_hash`), revogação de sessão via `token_version`, MFA TOTP (RFC 6238 com `pyotp` e cifra Fernet), remoção de `AuthService.setRole()` e paridade estrita de `hasRole` no frontend estão planejados para os ajustes finais.
2. **Persistência Não Destrutiva de Horários e Fluxos Acadêmicos (`SPEC-M2-01` PR 4 e `docs/specs/spec-fluxos-matricula-academico.md` — `SPEC-015`):** a gravação de horários otimizados ainda opera por substituição do período; o fluxo governado de solicitação/aprovação de cancelamento de matrícula pelo aluno, controle de `vagas` em `Turma`, diário de frequência docente para alimentação contínua da IA, importação em lote CSV/XLSX, exportação PDF via API e ativação do scheduler real (`APScheduler` + `cron` com *advisory lock*) ficam para a fase de ajustes finais. Nota técnica registrada: resolver previamente o conflito de numeração da migration `004` reservada tanto pela `SPEC-M2-01` (PR 4) quanto pela `SPEC-014` (PR 2), com a `SPEC-015` utilizando `005`.
3. **Redesign Completo de UX/UI (`docs/specs/spec-redesign-ux-ui.md` — `SPEC-013`):** unificação do Design System em 3 camadas (Slate + Academic Navy + `lucide-angular`), remoção de estilos inline e duplicados em `styles.scss`, adequação integral de contraste WCAG AA, modais de confirmação para ações destrutivas e paginação em todas as listagens.
4. **Infraestrutura DevOps, Observabilidade e Nuvem AWS (`docs/specs/spec-devops-entrega-final.md` — `SPEC-DEVOPS`, entrega 07/12):** eliminação do sombreamento de volume do motor C no compose local, integração de **Zabbix** e **Grafana** em Docker, deploy automatizado em servidor **AWS** (`staging` e `main`) e suíte de coleção **Postman / Newman CLI**.

---

## 12.4 Identificação Formal do Code Freeze (`v1.0.0`) e Link do Repositório

- **Repositório Oficial no GitHub:** [https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas)
- **Branch Protegida de Referência:** `main`
- **Commit Base Consolidado na `main` (pré-PR final):** `d7c096f` (`d7c096f85e5cb3919ac47fcb2117f7ea33b4f56f`, PR `#118`)
- **Último Commit de Código Validado no CI:** `687d971` (PR `#117`, GitHub Actions Run `#46155068495` — 5/5 checks `SUCCESS`)
- **Tag de Code Freeze e Release Oficial:** **`v1.0.0`** — será publicada na branch `main` imediatamente após a aprovação humana (Gate 2) e o *Squash and Merge* deste Pull Request (`docs/sprint12-relatorio-pdf`), acionando automaticamente `.github/workflows/release.yml` para geração da Release oficial no GitHub.

### Rastreabilidade dos Pull Requests da Sprint 12

| PR | Branch | Commit na `main` | Escopo Entregue | ID ClickUp | Situação |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **#112** | `docs/sprint12-auditoria-specs` | `27a878b` | Auditoria técnica completa e specs do Code Freeze e ajustes finais (`SPEC-012`, `SPEC-M2-01`, `SPEC-013`, `SPEC-014`, `SPEC-015`, `SPEC-DEVOPS`) | — | **Mesclado na `main`** |
| **#113** | `feat/motor-c-professor-conflict` | `acfa97e` | `professor_id` em `TurmaC` (32B) e checagem de conflito docente no motor C | `#1dft1fan6rn` | **Mesclado na `main`** |
| **#114** | `feat/motor-opencl-discovery` | `2be62a3` | Descoberta de dispositivos e compilação JIT OpenCL (`motor_opencl.{h,c}`) | `#1dft1fan6rp` | **Mesclado na `main`** |
| **#115** | `feat/motor-opencl-kernel-exec` | `a53298a` | Kernel OpenCL multi-start, profiling H2D/D2H e fallback para OpenMP | `#1dft1fan6rq` | **Mesclado na `main`** |
| **#116** | `feat/motor-ffi-status-opencl` | `037e2e7` | Ponte `ctypes` v2, seleção de backend, `GET /api/v1/motor/dispositivos` e benchmark honesto `N=10` | `#1dft1fan6rr` | **Mesclado na `main`** |
| **#117** | `feat/ui-opencl-badge-cleanup` | `687d971` | Badge de backend OpenCL/OpenMP na UI Angular e remoção de 7 ocorrências `@ufma.br` em specs | `#1dft1fan6p0` | **Mesclado na `main`** |
| **#118** | `docs/sprint12-videos-ensaio` | `d7c096f` | Roteiro cronometrado dos dois vídeos (16:9 e 9:16) e ensaio completo da apresentação | `#1dft1fan6p1` | **Mesclado na `main`** |
| **PR Final** | `docs/sprint12-relatorio-pdf` | Em revisão | `relatorio-sprint12.md`, `relatorio-consolidado-sprints-01-a-12.md` e `Grupo31_SIGAAS_Sprints01-12.pdf` (pré-tag `v1.0.0`) | `#1dft1fan6p2` | **Aberto para Gate 2** |

---

## 12.5 Planejamento dos Dois Vídeos (16:9 YouTube e 9:16 Instagram)

O planejamento detalhado, cena a cena, com falas objetivas, comandos de terminal e storyboard completo encontra-se versionado no repositório em [docs/entregas/roteiro-videos-e-apresentacao.md](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas/blob/main/docs/entregas/roteiro-videos-e-apresentacao.md) (PR `#118`, commit `d7c096f`).

### 12.5.1 Vídeo Horizontal (16:9 — YouTube, Duração Máxima 10 Minutos)

- **Especificação Técnica:** formato `16:9`, Full HD (`1920x1080`), 30 fps, H.264 (`.mp4`), áudio normalizado, publicação no YouTube (Público ou Não Listado).
- **Duração Planejada:** **`09:30`** (respeitando o teto rígido de **`<= 10:00`**, com margem de segurança de 30 segundos).
- **Cobertura Integral dos 10 Tópicos Obrigatórios:**
  1. **Problema** (`00:00 - 00:45`, Ewerton): gargalos da alocação manual multi-campus, conflitos e ociosidade.
  2. **Solução** (`00:45 - 01:25`, Ewerton): ciclo operacional unificado em 6 etapas.
  3. **Arquitetura 3 Camadas** (`01:25 - 02:15`, Osvaldo): fronteiras entre Angular 20, FastAPI e PostgreSQL + Motor C + IA.
  4. **Tecnologias** (`02:15 - 02:55`, Osvaldo): stack completa, `docker compose ps` e Swagger `/api/v1/docs`.
  5. **Demonstração ao Vivo** (`02:55 - 05:10`, Gabriel): `/login`, `/dashboard`, `/admin` (com badge OpenCL/OpenMP), `/relatorios`, `/historico`, `/secretaria`, `/professor` e `/aluno`.
  6. **IA Preditiva `scikit-learn`** (`05:10 - 06:25`, Wesclei): `POST /api/v1/ia/analisar`, limiar de 40% e aprovação humana via `PATCH /api/v1/sugestoes/{id}`.
  7. **OpenCL + OpenMP com Comparativo Real** (`06:25 - 07:45`, Osvaldo): `clinfo -l`, `GET /api/v1/motor/dispositivos`, `POST /api/v1/alocacao/benchmark` e tabela estatística `N=10`.
  8. **Otimizações** (`07:45 - 08:30`, Flávio): `TurmaC` 32B com `professor_id`, 6 índices compostos (migration `003`) e `TimeSeriesSplit`.
  9. **Resultados Alcançados** (`08:30 - 09:05`, Flávio): 14 tabelas, 17 roteadores, 293 testes backend (89,93% de cobertura), 167 testes frontend e CI 5/5 verde.
  10. **Considerações Finais** (`09:05 - 09:30`, Ewerton): síntese dos aprendizados e link oficial do repositório GitHub.

### 12.5.2 Vídeo Vertical (9:16 — Instagram Reels, 45 a 60 Segundos)

- **Especificação Técnica:** formato `9:16` (`1080x1920`), 30 fps, Reels (`.mp4`), legendas em alto contraste na zona segura central, duração planejada de **`55 segundos`**.
- **Storyboard Dinâmico em 5 Blocos:** Problema (`00s-08s`) -> Solução (`08s-16s`) -> Produto Rodando (`16s-30s`) -> OpenCL + OpenMP e IA 40% Human-in-the-Loop (`30s-45s`) -> Resultado `v1.0.0` e Grupo 31 (`45s-55s`).
- **Marcações Obrigatórias na Publicação do Instagram:** legenda oficial preparada em `docs/entregas/roteiro-videos-e-apresentacao.md` (Seção 2.3) contendo menção explícita aos perfis docentes **`@pryscillabgoncalves`** e **`@antenorparnaiba`**, identificação do Grupo 31 (Turma 8MB - CC) e link do repositório GitHub.

---

## 12.6 Preparação e Roteiro do Ensaio Completo da Apresentação

A preparação do ensaio geral e a divisão exata das falas dos 5 integrantes estão formalizadas na Seção 3 de `docs/entregas/roteiro-videos-e-apresentacao.md`:

- **Checklist de Ambiente (30 Minutos Antes):** validação de branch limpa na tag `v1.0.0`, subida via `make setup` e `make ps`, checagem do PostgreSQL (`pg_isready`), verificação do seed idempotente (2 campi, 6 salas, 3 disciplinas, 3 turmas, 8 semanas de frequência e 5 perfis `@sigaas.edu` com senha `sigaas123`) e inspeção OpenCL (`clinfo -l`, `/api/v1/motor/status`, `/api/v1/motor/dispositivos`).
- **Plano de Contingência Validado:** em caso de falha do Docker ou conflito de portas, execução imediata de `python scripts/serve_local.py` (servindo API + SPA Angular em `http://localhost:8000` sobre SQLite); na ausência de GPU OpenCL, demonstração ao vivo do fallback auditável para OpenMP (`fallback_ativado: true`); e cópia offline dos vídeos e slides para independência de rede.

### Divisão Exata das Falas entre os 5 Integrantes (Meta Total: `09:30 <= 10:00`)

| Ordem | Integrante | Papel no Squad | Blocos sob Responsabilidade | Meta Planejada |
| :---: | :--- | :--- | :--- | :---: |
| **1** | **Ewerton Thyago Tavares da Silva** | Scrum Master | Abertura, Grupo 31, Problema e Solução | `01:25` |
| **2** | **Osvaldo Vasconcelos de Carvalho** | Dev Backend | Arquitetura em 3 Camadas e Stack Tecnológica | `01:30` |
| **3** | **Gabriel Porfírio dos Santos** | Dev Frontend | Demonstração ao Vivo na SPA Angular (perfis, alocação, relatórios, auditoria) | `02:15` |
| **4** | **Wesclei Batista Da Cruz Júnior** | Product Owner | IA Preditiva `scikit-learn` (limiar 40%) e aprovação *Human-in-the-Loop* | `01:15` |
| **5** | **Osvaldo Vasconcelos de Carvalho** | Dev Backend | Motor C11: OpenCL + OpenMP, `clinfo`, `/motor/dispositivos` e benchmark real | `01:20` |
| **6** | **Flávio Vecch de Brito Farias** | DBA & Docs | Otimizações (C, PostgreSQL, IA) e Resultados Alcançados (`v1.0.0`) | `01:20` |
| **7** | **Ewerton Thyago Tavares da Silva** | Scrum Master | Considerações Finais, link GitHub e abertura para perguntas da banca | `00:25` |
| — | **TOTAL PLANEJADO** | **5 Integrantes** | **Cobertura integral dos 10 tópicos oficiais** | **`09:30`** |

> **Nota de Transparência sobre Cronometragem:** os valores acima correspondem ao orçamento planejado no roteiro oficial. A tabela de medição empírica (`Ensaio 1` e `Ensaio 2`) em `docs/entregas/roteiro-videos-e-apresentacao.md` (Seção 3.3) permanece com os campos reais marcados como `[A preencher apos ensaio]`, sendo preenchida pela equipe exclusivamente após a execução cronometrada real, sem tempos fabricados.

---

## 12.7 Lista Clara dos Ajustes Finais Previstos (29/11 a 05/12 e Marco DevOps 07/12)

Com o Code Freeze `v1.0.0` consolidado em **28/11/2026**, os trabalhos da reta final seguem um plano objetivo e controlado:

| Janela | Frente de Trabalho | Ações Previstas e Critério de Conclusão |
| :---: | :--- | :--- |
| **29/11 a 01/12** | **Ensaio Cronometrado e Gravação dos Vídeos** | Executar os Ensaios 1 e 2 preenchendo os tempos reais em `roteiro-videos-e-apresentacao.md`; gravar, editar e revisar o vídeo horizontal 16:9 (`<= 10:00`) e o vídeo vertical 9:16 (`55s`). |
| **29/11 a 03/12** | **Ajustes Finais Prioritários de Engenharia (pós-`v1.0.0`)** | Resolver previamente o conflito de numeração da migration `004` (`SPEC-M2-01` PR 4 vs. `SPEC-014` PR 2); executar entregas incrementais priorizadas de segurança/MFA/RBAC (`SPEC-014`), fluxos acadêmicos e scheduler `APScheduler`/cron real (`SPEC-015`), e refinamentos visuais UX/UI (`SPEC-013`), mantendo CI 100% verde. |
| **03/12 a 04/12** | **Publicação e Validação de Links Públicos** | Publicar o vídeo 16:9 no YouTube e o Reels 9:16 no Instagram com marcação obrigatória de `@pryscillabgoncalves` e `@antenorparnaiba`; validar em aba anônima todos os links (GitHub, Release `v1.0.0`, YouTube e Instagram). |
| **05/12/2026** | **Entrega Final Definitiva no Microsoft Teams** | Submeter o PDF único definitivo com todos os links funcionais validados dentro do prazo improrrogável de `05/12/2026`. |
| **Até 07/12/2026** | **Entrega Final DevOps (`SPEC-DEVOPS`)** | Consolidar observabilidade Docker (**Zabbix** + **Grafana**), pipeline de deploy automatizado em servidor **AWS** (`staging` e `main`) e coleção **Postman / Newman CLI**. |

---

## 12.8 Conclusão da Sprint 12 e Próximos Passos Imediatos

A Sprint 12 encerra a etapa de congelamento funcional do **SIGAAS (`v1.0.0`)** com rastreabilidade completa, honestidade empírica nos benchmarks de **OpenCL + OpenMP**, **293 testes backend (89,93% de cobertura)**, **167 testes frontend**, **5/5 checks de CI aprovados**, roteiro cronometrado dos dois vídeos e plano completo do ensaio com divisão de falas entre os 5 integrantes.

### Encerramento Operacional da Sprint 12
1. Submeter o PR final (`docs/sprint12-relatorio-pdf`, Task ClickUp `#1dft1fan6p2`) à aprovação humana no **Gate 2** e efetivar o *Squash and Merge* na branch `main`.
2. Publicar a tag oficial de Code Freeze **`v1.0.0`** na `main` consolidada (acionando `.github/workflows/release.yml`) e realizar a submissão do PDF cumulativo `docs/entregas/Grupo31_SIGAAS_Sprints01-12.pdf` no Microsoft Teams até **28/11/2026 às 23:59**.
