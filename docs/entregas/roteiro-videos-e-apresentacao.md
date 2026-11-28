# Roteiro dos Videos (16:9 e 9:16) e Ensaio Completo da Apresentacao

## Sistema Integrado de Gestao Academica e Alocacao de Salas com IA (SIGAAS)

- **Disciplina:** Fabrica de Software & Topicos Avancados em Computacao
- **Curso e Turma:** Curso de Bacharelado em Ciencia da Computacao — Turma 8MB - CC
- **Equipe:** Grupo 31 — SIGAAS
- **Referencia Normativa:** `docs/specs/sprint12-versao-final.md` (Historia 2, Entregas 4 e 5) e Task ClickUp `#1dft1fan6p1`
- **Repositorio Oficial:** [https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas)

| Integrante | Matricula | Papel no Squad | Bloco Principal na Apresentacao |
| :--- | :---: | :--- | :--- |
| **Ewerton Thyago Tavares da Silva** | 01573977 | Scrum Master (Lider) | Abertura, Problema, Solucao e Consideracoes Finais |
| **Wesclei Batista Da Cruz Junior** | 01606772 | Product Owner | Regras de Negocio, RBAC e IA Preditiva (Limiar 40% Human-in-the-Loop) |
| **Osvaldo Vasconcelos de Carvalho** | 01614171 | Dev Backend / Sistemas | Arquitetura 3 Camadas, Tecnologias, Motor C/OpenMP + OpenCL e Benchmarks |
| **Gabriel Porfirio dos Santos** | 01591399 | Dev Frontend | Demonstracao ao Vivo na SPA Angular 20 (Fluxo Ponta a Ponta) |
| **Flavio Vecch de Brito Farias** | 01600988 | DBA & Documentacao | Persistencia PostgreSQL, Otimizacoes Tecnicas e Resultados Alcancados |

---

## 1. Video Horizontal (16:9 — YouTube, Duracao Maxima 10 Minutos)

### 1.1 Especificacoes de Producao e Publicacao

- **Formato e Resolucao:** 16:9, Full HD (`1920x1080`), 30 fps, codec H.264 (`.mp4`), audio estereo normalizado sem ruido de fundo.
- **Duracao Planejada:** **09:30** (teto rigido: **10:00**; margem de seguranca de 30 segundos para transicoes).
- **Publicacao:** Upload no YouTube como **Publico** ou **Nao Listado**, com link validado antes do envio do PDF final no Microsoft Teams.

### 1.2 Grade Cronometrada — Cobertura dos 10 Topicos Oficiais (Aula 01)

| Bloco | Topico Obrigatorio | Intervalo | Duracao | Responsavel | Tela / Recurso Visual |
| :---: | :--- | :---: | :---: | :--- | :--- |
| 1 | Problema | `00:00 - 00:45` | `00:45` | Ewerton Thyago | Slide de abertura (Grupo 31) + diagrama do gargalo de alocacao manual |
| 2 | Solucao | `00:45 - 01:25` | `00:40` | Ewerton Thyago | Visao geral do SIGAAS: fluxo unificado em 6 etapas |
| 3 | Arquitetura 3 Camadas | `01:25 - 02:15` | `00:50` | Osvaldo Vasconcelos | Diagrama de 3 camadas (Angular -> FastAPI -> PostgreSQL + Motor C + IA) |
| 4 | Tecnologias | `02:15 - 02:55` | `00:40` | Osvaldo Vasconcelos | Tabela da stack + `docker compose ps` + Swagger `/api/v1/docs` |
| 5 | Demonstracao ao Vivo do Software | `02:55 - 05:10` | `02:15` | Gabriel Porfirio | Navegacao real: `/login`, `/dashboard`, `/admin`, `/professor`, `/aluno`, `/relatorios`, `/historico` |
| 6 | IA Preditiva `scikit-learn` (40% Human-in-the-Loop) | `05:10 - 06:25` | `01:15` | Wesclei Batista | Endpoint `POST /api/v1/ia/analisar`, aba Remanejamento IA em `/admin` (`GET /api/v1/sugestoes`) e `PATCH /api/v1/sugestoes/{id}` |
| 7 | OpenCL + OpenMP com Comparativo Real | `06:25 - 07:45` | `01:20` | Osvaldo Vasconcelos | `clinfo -l`, `GET /api/v1/motor/dispositivos`, `POST /api/v1/alocacao/benchmark` e tabela real |
| 8 | Otimizacoes | `07:45 - 08:30` | `00:45` | Flavio Vecch | Struct `TurmaC` 32B, `professor_id`, indices migration `003` e `TimeSeriesSplit` |
| 9 | Resultados Alcancados | `08:30 - 09:05` | `00:35` | Flavio Vecch | Painel de metricas reais (14 tabelas, 17 roteadores, cobertura >90%, CI verde) |
| 10 | Consideracoes Finais | `09:05 - 09:30` | `00:25` | Ewerton Thyago | Resumo de aprendizados, link do repositorio GitHub e encerramento |

**Tempo Total Planejado:** `09:30` (`<= 10:00`).

### 1.3 Roteiro Detalhado Cena a Cena (Telas, Comandos e Falas)

#### Bloco 1 — Problema (`00:00 - 00:45`, Ewerton Thyago)
- **Cena/Tela:** Capa limpa com identificacao da disciplina, Turma 8MB - CC e Grupo 31 (SIGAAS); transicao para esquema de conflitos de grade.
- **Fala Objetiva:** "Ola. Somos o Grupo 31 da disciplina de Fabrica de Software e Topicos Avancados em Computacao, Turma 8MB - CC, e apresentamos o SIGAAS: Sistema Integrado de Gestao Academica e Alocacao de Salas com IA. A distribuicao manual de turmas em multiplos campi gera tres gargalos criticos: choques de horario entre salas e docentes, subutilizacao de espacos grandes por baixa frequencia e ausencia de rastreabilidade quando ocorrem remanejamentos."

#### Bloco 2 — Solucao (`00:45 - 01:25`, Ewerton Thyago)
- **Cena/Tela:** Fluxograma de 6 etapas do ciclo operacional do SIGAAS (Cadastros -> Motor C/OpenMP/OpenCL -> IA Preditiva -> Aprovacao Humana -> Grade/Dashboard -> Auditoria).
- **Fala Objetiva:** "Para resolver esse problema combinatorio NP-dificil, construimos uma plataforma multi-campus com controle de acesso por perfil. O SIGAAS une um motor nativo em C paralelizado com OpenMP e OpenCL para montar grades sem conflitos e um modelo preditivo em scikit-learn que estima absenteismo e propoe remanejamentos sob governanca Human-in-the-Loop, garantindo que nenhuma sala seja trocada sem aprovacao humana."

#### Bloco 3 — Arquitetura em 3 Camadas (`01:25 - 02:15`, Osvaldo Vasconcelos)
- **Cena/Tela:** Diagrama de arquitetura em 3 camadas evidenciando fronteiras inviolaveis.
- **Fala Objetiva:** "A arquitetura separa rigidamente tres camadas. Na apresentacao, a SPA Angular 20 apenas consome a API conforme o perfil autenticado, sem regras de negocio pesadas. Na aplicacao, o FastAPI centraliza autenticacao JWT, isolamento multi-campus por `campus_id`, validacao Pydantic e orquestracao. Na camada de dados e processamento, o PostgreSQL 16 atua como unica fonte de verdade, o motor em C11 roda em processo via `ctypes` sem acesso direto ao banco e a IA executa em pipeline desacoplado."

#### Bloco 4 — Tecnologias (`02:15 - 02:55`, Osvaldo Vasconcelos)
- **Cena/Tela:** Quadro resumido da stack seguido de terminal executando `docker compose ps` e navegador aberto em `http://localhost:8000/api/v1/docs`.
- **Comandos na Tela:**
  ```bash
  docker compose ps
  ```
- **Fala Objetiva:** "Utilizamos Angular 20 e TypeScript no frontend; Python 3.12, FastAPI, SQLAlchemy 2.0, Alembic e APScheduler no backend; PostgreSQL 16 na persistencia; C11 com OpenMP e OpenCL 1.2+ no motor de alocacao; scikit-learn na IA preditiva; e Docker Compose com pipeline de integracao continua no GitHub Actions. Todos os 17 grupos de endpoints estao documentados em OpenAPI 3.1 no Swagger."

#### Bloco 5 — Demonstracao ao Vivo do Software (`02:55 - 05:10`, Gabriel Porfirio)
- **Cena/Tela:** Navegador em `http://localhost:4200` (ou `http://localhost:8000` em contingencia).
- **Sequencia de Telas e Acoes:**
  1. `/login`: autenticar como `admin@sigaas.edu` / `sigaas123`.
  2. `/dashboard`: mostrar indicadores de ocupacao por turno, salas ativas e distribuicao do campus.
  3. `/admin`: exibir abas `Salas & Espacos`, `Equipamentos` e `Alocacao Inteligente`; acionar a otimizacao de alocacao e mostrar o badge do backend utilizado (`opencl` ou `openmp`) e as metricas retornadas.
  4. `/relatorios` e `/historico`: demonstrar exportacao CSV em streaming e trilha imutavel de `LogAlocacao`.
  5. Troca rapida de perfil: login como `secretaria@sigaas.edu` (`/secretaria` para cursos, disciplinas, turmas e matriculas), `alan.turing@sigaas.edu` (`/professor`) e `joao.silva@sigaas.edu` (`/aluno`), comprovando o isolamento RBAC nas rotas protegidas.
- **Fala Objetiva:** "Na demonstracao ao vivo, entramos como Administrador em `/login`. No `/dashboard`, acompanhamos ocupacao em tempo real. No painel `/admin`, gerenciamos salas e equipamentos do campus e disparamos o motor de alocacao, visualizando imediatamente o backend selecionado e os horarios alocados sem choques. Em `/relatorios` e `/historico`, exportamos dados em CSV e auditamos cada alteracao. Por fim, acessamos Secretaria, Professor e Aluno, confirmando que cada perfil visualiza apenas seus proprios modulos e permissoes."

#### Bloco 6 — IA Preditiva `scikit-learn` (40% Human-in-the-Loop) (`05:10 - 06:25`, Wesclei Batista)
- **Cena/Tela:** Diagrama do pipeline `ColumnTransformer -> HistGradientBoostingClassifier -> CalibratedClassifierCV` + execucao ao vivo no painel `/admin` (aba de sugestoes) ou Swagger (`POST /api/v1/ia/analisar` e `PATCH /api/v1/sugestoes/{id}`).
- **Fala Objetiva:** "Nosso modulo de IA preditiva utiliza `HistGradientBoostingClassifier` com calibracao sigmoide no `scikit-learn`, treinado sobre o historico de frequencia ordenado cronologicamente. Para cada aula, o modelo estima a probabilidade de ausencia e calcula a taxa de ociosidade projetada da sala. Quando a ociosidade atinge o limiar de 40% e ha desperdicio minimo de 10 lugares, o sistema cria uma `SugestaoRemanejamento` com status `pendente`. A IA nunca altera a tabela `horario` sozinha: a troca real so acontece quando um Admin ou Coordenador aprova a sugestao via `PATCH /api/v1/sugestoes/{id}`, registrando a decisao em `LogAlocacao`."

#### Bloco 7 — OpenCL + OpenMP com Comparativo Real (`06:25 - 07:45`, Osvaldo Vasconcelos)
- **Cena/Tela:** Terminal exibindo `clinfo -l` e chamadas aos endpoints `GET /api/v1/motor/dispositivos` e `POST /api/v1/alocacao/benchmark`, seguido da tabela de benchmark verificada.
- **Comandos na Tela:**
  ```bash
  clinfo -l
  curl -s http://localhost:8000/api/v1/motor/status
  ```
- **Dados Verificados da `v1.0.0` (`backend/app/motor/relatorio_benchmark_c.md`, N=10 repeticoes, 4 threads OpenMP, OpenCL em `AMD Radeon(TM) Graphics`, `CV < 15%`):**
  - Cenario `10 x 5`: Seq `1,43 ms` | OpenMP `0,51 ms` (`2,79x`, efic. `69,7%`) | OpenCL `1,60 ms` (`0,89x`, kernel `1,11 ms`, transf. `0,01 ms`).
  - Cenario `50 x 20`: Seq `3,50 ms` | OpenMP `1,45 ms` (`2,42x`, efic. `60,5%`) | OpenCL `4,20 ms` (`0,83x`, kernel `3,27 ms`, transf. `0,01 ms`).
  - Cenario `100 x 40`: Seq `19,14 ms` | OpenMP `5,93 ms` (`3,23x`, efic. `80,7%`) | OpenCL `22,00 ms` (`0,87x`, kernel `21,03 ms`, transf. `0,02 ms`).
  - Cenario `500 x 150`: Seq `377,64 ms` | OpenMP `119,00 ms` (`3,17x`, efic. `79,3%`) | OpenCL `716,60 ms` (`0,53x`, kernel `713,18 ms`, transf. `0,02 ms`).
- **Demonstracao ao Vivo:** Executar `POST /api/v1/alocacao/benchmark` com `backend: "opencl"` e `backend: "openmp"` no cenario `medio` (`100 x 40`), exibindo os campos reais de `metricas` (`backend_usado`, `dispositivo_opencl`, `tempo_sequencial_ms`, `tempo_paralelo_ms`, `tempo_kernel_ms`, `tempo_transferencia_ms`, `speedup` e `fallback_ativado`).
- **Fala Objetiva:** "No nucleo de alto desempenho, o motor em C11 oferece tres modos: sequencial, paralelo em CPU com OpenMP e paralelo heterogeneo em OpenCL 1.2+. Nos benchmarks reais da versao 1.0.0 com 10 repeticoes e CV abaixo de 15%, o OpenMP atingiu speedup de ate 3,23x e eficiencia de 80,7% no cenario 100 por 40. No OpenCL, executado em GPU integrada AMD Radeon com profiling separado de kernel e transferencia, o comparativo honesto mostrou que a divergencia de desvios da heuristica gulosa penaliza a iGPU frente a CPU multicore — validando a escolha arquitetural de manter OpenCL com selecao explicita e fallback automatico e auditavel para OpenMP."

#### Bloco 8 — Otimizacoes (`07:45 - 08:30`, Flavio Vecch)
- **Cena/Tela:** Slide tecnico com 4 pilares de otimizacao e trecho curto de `motor.h` / migration `003`.
- **Fala Objetiva:** "Aplicamos otimizacoes em todas as camadas. No motor C, a heuristica Best-Fit Decreasing resolve cada tentativa em O(T vezes S), a struct `TurmaC` foi alinhada em 32 bytes de 64 bits com `professor_id` para impedir colisoes docentes, e eliminamos quatro bugs criticos de HPC com testes de regressao. No PostgreSQL, a migration 003 adicionou seis indices compostos para consultas de grade, frequencia e IA/sugestoes. Na IA, adotamos `TimeSeriesSplit` para evitar vazamento temporal."

#### Bloco 9 — Resultados Alcancados (`08:30 - 09:05`, Flavio Vecch)
- **Cena/Tela:** Quadro consolidado de entregas verificadas da versao `v1.0.0`.
- **Fala Objetiva:** "Como resultados concretos, entregamos 14 tabelas normalizadas no PostgreSQL com migrations Alembic versionadas, 17 grupos de endpoints REST documentados, 5 perfis RBAC com isolamento multi-campus, mais de 276 testes automatizados no backend com cobertura superior a 90% — acima do piso de 85% —, alem de testes unitarios em C e Angular validados continuamente no GitHub Actions, culminando no Code Freeze v1.0.0."

#### Bloco 10 — Consideracoes Finais (`09:05 - 09:30`, Ewerton Thyago)
- **Cena/Tela:** Tela de encerramento com nome do projeto, integrantes do Grupo 31 e QR Code / URL do repositorio GitHub.
- **Fala Objetiva:** "O desenvolvimento do SIGAAS integrou engenharia de software disciplinada, computacao de alto desempenho em C com OpenMP e OpenCL e aprendizado de maquina aplicado com supervisao humana. Todo o codigo, manuais e scripts reproduziveis estao disponiveis no nosso repositorio oficial no GitHub. Muito obrigado."

---

## 2. Video Vertical (9:16 — Instagram, 45 a 60 Segundos)

### 2.1 Especificacoes de Producao

- **Formato e Resolucao:** 9:16 (`1080x1920`), 30 fps, formato Reels (`.mp4`), ritmo agil com legendas grandes em alto contraste na zona segura central.
- **Duracao Planejada:** **55 segundos** (dentro da janela obrigatoria de 45 a 60 segundos).

### 2.2 Storyboard Dinamico (Problema -> Solucao -> Produto -> OpenCL + IA -> Resultado)

| Tempo | Etapa do Arco | Enquadramento / Visual (9:16) | Texto na Tela | Locucao Objetiva |
| :---: | :--- | :--- | :--- | :--- |
| `00s - 08s` | Problema | Corte rapido: planilha caotica de horarios com conflitos destacados em vermelho | Alocacao manual de salas gera conflitos e ociosidade | "Montar horarios de varios campi na mao gera choques de sala, conflito de professor e espacos vazios." |
| `08s - 16s` | Solucao | Transicao para tela de login e logo SIGAAS (Grupo 31) | SIGAAS: Gestao de Salas com HPC + IA | "Criamos o SIGAAS: uma plataforma web multi-campus que automatiza a alocacao de salas com alto desempenho e IA." |
| `16s - 30s` | Produto Rodando | Gravacao vertical de tela (crop limpo): `/dashboard`, `/admin` e troca para `/aluno` | Angular 20 + FastAPI + PostgreSQL 16 | "Com 5 perfis de acesso e isolamento por campus, o sistema gerencia salas, turmas, grades, relatorios CSV e trilha completa de auditoria." |
| `30s - 45s` | OpenCL + IA | Split screen: terminal/API rodando motor C (OpenMP/OpenCL) + card de sugestao IA 40% | Motor C: OpenMP (ate 3,23x) + OpenCL / IA 40% Human-in-the-Loop | "Por baixo do capuz, um motor em C com OpenMP e OpenCL acelera a alocacao em ate 3,23x sem conflitos. E a IA em scikit-learn preve faltas acima de 40% de ociosidade, sugerindo trocas com aprovacao humana." |
| `45s - 55s` | Resultado | Selo `v1.0.0`, CI verde, cobertura >90% e tela final com Grupo 31 + GitHub | +90% cobertura de testes / Versao v1.0.0 | "Codigo aberto, testado com mais de 90% de cobertura e pronto para uso. Esse e o SIGAAS, do Grupo 31." |

### 2.3 Legenda Obrigatoria para Publicacao no Instagram

> Apresentamos o SIGAAS (Sistema Integrado de Gestao Academica e Alocacao de Salas com IA), desenvolvido pelo Grupo 31 da Turma 8MB - CC nas disciplinas de Fabrica de Software e Topicos Avancados em Computacao.
>
> O sistema une Angular 20, FastAPI, PostgreSQL 16, motor de otimizacao em C com paralelismo OpenMP e OpenCL (speedup medido de ate 3,23x em OpenMP) e IA preditiva em scikit-learn com governanca Human-in-the-Loop para sugerir remanejamentos quando a ociosidade projetada atinge 40%.
>
> Equipe Grupo 31: Ewerton Thyago, Wesclei Batista, Osvaldo Vasconcelos, Gabriel Porfirio e Flavio Vecch.
>
> Acompanhamento docente: @pryscillabgoncalves @antenorparnaiba
>
> Repositorio: https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas
>
> #SIGAAS #FabricaDeSoftware #TopicosAvancados #CienciaDaComputacao #OpenMP #OpenCL #FastAPI #Angular #MachineLearning

---

## 3. Ensaio Completo da Apresentacao

### 3.1 Checklist de Preparacao do Ambiente (Executar 30 Minutos Antes)

#### A. Subida do Ambiente Principal (Docker Compose)
1. Atualizar branch estavel (`main` / tag `v1.0.0`): `git status` deve estar limpo.
2. Subir containers, aplicar migrations Alembic e popular banco de dados:
   ```bash
   make setup
   ```
3. Verificar saude dos servicos (`sigaas_postgres`, `sigaas_backend`, `sigaas_frontend`, `sigaas_cron`):
   ```bash
   make ps
   ```
4. Validar URLs principais no navegador:
   - Frontend Angular: `http://localhost:4200`
   - Documentacao Swagger (OpenAPI 3.1): `http://localhost:8000/api/v1/docs`

#### B. Plano de Contingencia Local (Sem Docker)
Caso o Docker falhe ou esteja indisponivel na maquina da apresentacao:
```bash
python scripts/serve_local.py
```
- Inicializa `sigaas_local.db` (SQLite), executa `seed_database()`, roda o pipeline de IA e serve simultaneamente a API (`/api/v1`), o Swagger em `http://localhost:8000/docs` e a SPA Angular compilada em `http://localhost:8000`.

#### C. Verificacao do Banco de Dados e Credenciais Oficiais (`scripts/seed_db.py`)
1. Checar prontidao do PostgreSQL (modo Docker):
   ```bash
   docker compose exec -T db pg_isready -U gestao_salas -d gestao_salas
   ```
2. Confirmar povoamento idempotente (`make seed`): espera-se 2 campi (`Campus Central` e `Campus Zona Norte`), 6 salas, 3 disciplinas (`CC-101`, `CC-102`, `CC-201`), 3 turmas, 3 horarios base e 8 semanas de historico de frequencia.
3. Validar login com as credenciais oficiais do `scripts/seed_db.py` (senha padrao: `sigaas123`):

| Perfil RBAC | E-mail de Acesso | Senha | Rota Principal |
| :--- | :--- | :---: | :--- |
| Administrador | `admin@sigaas.edu` | `sigaas123` | `/dashboard` e `/admin` |
| Coordenador | `coord.cc@sigaas.edu` | `sigaas123` | `/dashboard` e `/historico` |
| Professor | `alan.turing@sigaas.edu` | `sigaas123` | `/professor` |
| Aluno | `joao.silva@sigaas.edu` | `sigaas123` | `/aluno` |
| Secretaria | `secretaria@sigaas.edu` | `sigaas123` | `/secretaria` |

#### D. Verificacao do Motor C e Suporte OpenCL (`clinfo`)
1. Verificar plataformas e dispositivos OpenCL instalados no host ou container:
   ```bash
   clinfo -l
   docker compose exec -T backend clinfo -l
   ```
2. Confirmar carregamento da biblioteca nativa via `ctypes`:
   ```bash
   curl -s http://localhost:8000/api/v1/motor/status
   ```
3. Autenticar como Admin (`POST /api/v1/auth/login`) e consultar `GET /api/v1/motor/dispositivos`, validando `opencl_disponivel` e a lista de dispositivos (GPU fisica ou CPU via `pocl-opencl-icd`). Caso nao haja dispositivo OpenCL no host, confirmar que `backend: "auto"` aciona o fallback auditavel para `openmp` (`fallback_ativado: true`).

### 3.2 Sequencia da Apresentacao e Distribuicao Exata das Falas (5 Integrantes)

| Ordem | Integrante | Papel | Topicos sob Responsabilidade | Meta Planejada |
| :---: | :--- | :--- | :--- | :---: |
| 1 | **Ewerton Thyago Tavares da Silva** | Scrum Master | Abertura, identificacao do Grupo 31, Problema e Solucao | `01:25` |
| 2 | **Osvaldo Vasconcelos de Carvalho** | Dev Backend | Arquitetura em 3 camadas e Stack Tecnologica | `01:30` |
| 3 | **Gabriel Porfirio dos Santos** | Dev Frontend | Demonstracao ao vivo na SPA Angular (perfis, alocacao, relatorios, logs) | `02:15` |
| 4 | **Wesclei Batista Da Cruz Junior** | Product Owner | IA Preditiva `scikit-learn` (limiar 40%) e aprovacao Human-in-the-Loop | `01:15` |
| 5 | **Osvaldo Vasconcelos de Carvalho** | Dev Backend | Motor C11: OpenCL + OpenMP, `clinfo`, `/motor/dispositivos` e benchmark real | `01:20` |
| 6 | **Flavio Vecch de Brito Farias** | DBA & Docs | Otimizacoes (C, PostgreSQL, IA) e Resultados Alcancados (`v1.0.0`) | `01:20` |
| 7 | **Ewerton Thyago Tavares da Silva** | Scrum Master | Consideracoes Finais, repositorio GitHub e abertura para perguntas da banca | `00:25` |

**Soma das Metas Planejadas:** `09:30` (dentro do teto maximo de `10:00`).

### 3.3 Registro de Tempo Cronometrado (Planejamento vs. Execucao Real de Ensaio)

> **Nota de Transparencia:** Os valores da coluna **Meta Planejada** correspondem ao orcamento de tempo definido neste roteiro. Os campos da coluna **Tempo Real Medido** devem ser preenchidos pela equipe somente apos a realizacao do ensaio cronometrado, sem estimativas artificiais.

| Etapa / Integrante | Meta Planejada | Ensaio 1 (Real) | Ensaio 2 (Real) | Status (`<= 10:00`) | Observacoes / Ajustes |
| :--- | :---: | :---: | :---: | :---: | :--- |
| 1. Ewerton (Abertura, Problema, Solucao) | `01:25` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 2. Osvaldo (Arquitetura e Tecnologias) | `01:30` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 3. Gabriel (Demonstracao ao Vivo) | `02:15` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 4. Wesclei (IA 40% Human-in-the-Loop) | `01:15` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 5. Osvaldo (OpenCL + OpenMP Benchmark) | `01:20` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 6. Flavio (Otimizacoes e Resultados) | `01:20` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| 7. Ewerton (Consideracoes Finais) | `00:25` | `[A preencher apos ensaio]` | `[A preencher apos ensaio]` | `[Pendente]` | `[A preencher apos ensaio]` |
| **TOTAL ACUMULADO** | **`09:30`** | **`[A preencher apos ensaio]`** | **`[A preencher apos ensaio]`** | **`[Pendente]`** | **Data/Horario do ensaio: `[A preencher]`** |

### 3.4 Matriz de Problemas Previstos e Plano de Contingencia

| Risco / Problema Potencial | Sintoma na Apresentacao | Acao de Contingencia Imediata | Responsavel |
| :--- | :--- | :--- | :--- |
| Falha no daemon Docker ou conflito de porta (`5432`/`8000`/`4200`) | `make setup` retorna erro ou container nao sobe | Executar `python scripts/serve_local.py` e abrir `http://localhost:8000` (backend + SPA integrados em SQLite) | Osvaldo / Gabriel |
| Ambiente sem driver/GPU OpenCL | `clinfo -l` vazio ou `opencl_disponivel: false` | Acionar `backend: "auto"` demonstrando ao vivo o fallback auditavel para OpenMP (`fallback_ativado: true`) e exibir tabela `N=10` | Osvaldo |
| Ausencia de sugestoes pendentes da IA no banco | Aba Remanejamento IA em `/admin` (`GET /api/v1/sugestoes`) vazia durante a demo | Disparar `POST /api/v1/ia/analisar` pelo painel ou Swagger (o seed garante 8 semanas de frequencia com absenteismo noturno na sexta-feira) | Wesclei / Flavio |
| Estouro de tempo em bloco intermediario | Cronometro ultrapassa a meta do bloco em >20s | Scrum Master sinaliza discretamente para condensar a troca de perfis no Bloco 5 e ir direto aos indicadores finais | Ewerton |
| Falha de internet ou projecao na sala | Nao abre links externos (GitHub/YouTube) | Apresentacao inteira roda 100% em `localhost`; manter copia offline do video 16:9 (`.mp4`) e slides em pendrive/pasta local | Ewerton / Gabriel |
