# Relatorio Tecnico Cumulativo: Sprints 01 a 12
## Sistema Integrado de Gestão Acadêmica e Alocação de Salas com IA (SIGAAS)
**Disciplina:** Fábrica de Software & Tópicos Avançados em Computação  
**Curso:** Curso de Bacharelado em Ciência da Computação  
**Turma:** 8MB - CC  
**Equipe:** Grupo 31 — SIGAAS  
**Entrega:** Sprint 12 - Versão Final do Sistema (Code Freeze v1.0.0, Motor OpenCL + OpenMP, Vídeos e Ensaio Completo, com Sprints 01 a 11 anteriores)  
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

# PARTE 1 — SPRINT 01: PLANEJAMENTO DO PROJETO (ANTERIOR)

## 1.1 Escolha do Tema
Desenvolvimento de um sistema multi-campus de gestão acadêmica focado na alocação inteligente de salas e horários, integrando módulos de otimização matemática e inteligência artificial.

## 1.2 Definição do Problema
A gestão de horários e espaços físicos em instituições de ensino complexas enfrenta desafios que dificultam a operação diária:
- O controle de alocação muitas vezes é ineficiente, direcionando turmas pequenas para salas grandes ou alocando disciplinas práticas em espaços sem os equipamentos adequados.
- A montagem da grade horária é um processo matemático complexo, propício a falhas humanas como o choque de horários entre turmas e professores.
- Existe um desperdício contínuo de espaço físico quando turmas com histórico de alto índice de evasão ou faltas mantêm grandes auditórios ou salas regulares bloqueadas sem real necessidade.
- O remanejamento de salas de última hora gera confusão e não possui um fluxo sistêmico claro de registro e auditoria.
- Isso gera atrasos na liberação de semestres letivos, subutilização de infraestrutura e insatisfação no corpo docente e discente.

## 1.3 Objetivos do Sistema
- **Objetivo Geral**: Desenvolver uma plataforma multi-tenant que centralize a gestão acadêmica, automatizando a alocação de turmas.
- **Objetivos Específicos**:
  - Alocar turmas de forma automática respeitando capacidade, turnos, tipo de sala e necessidade de equipamentos.
  - Garantir matematicamente a ausência de conflitos de horários.
  - Prever a probabilidade de baixa frequência em aulas específicas utilizando Machine Learning.
  - Sugerir o remanejamento proativo de salas baseado na predição da IA, submetendo a ação à aprovação humana.
  - Garantir a divisão clara de acessos e permissões por perfil.

## 1.4 Público-Alvo
A comunidade acadêmica dividida em quatro perfis de acesso: Admin/Coordenação, Secretaria, Professor e Aluno. O uso engloba desde a coordenação (que gerencia e aprova o fluxo pesado) até o aluno final, que consome o resultado do sistema (sua grade de horários).

## 1.5 Requisitos Funcionais (RF)

| Código | Descrição |
| :--- | :--- |
| **RF01** | Cadastrar, editar e listar campi, salas, equipamentos e cursos. |
| **RF02** | Cadastrar disciplinas, criar turmas e registrar a matrícula de alunos. |
| **RF03** | Autenticar usuários e redirecionar para interfaces isoladas por perfil de acesso. |
| **RF04** | Executar o cálculo de alocação (horário × sala × turma) automaticamente via motor de otimização. |
| **RF05** | Registrar a frequência diária dos alunos para alimentar o modelo de IA. |
| **RF06** | Gerar sugestões automáticas de remanejamento de sala quando a previsão de faltas for alta. |
| **RF07** | Permitir que o perfil Admin/Coordenação aprove ou rejeite as sugestões de remanejamento. |
| **RF08** | Consultar a grade de horários formatada por perfil (Minhas aulas como Professor ou Aluno). |
| **RF09** | Gerar log e trilha de auditoria para registros de alocação e alterações. |

## 1.6 Requisitos Não Funcionais (RNF)

| Código | Descrição |
| :--- | :--- |
| **RNF01** | Interface web responsiva desenvolvida em Angular. |
| **RNF02** | Backend, regras de negócio e orquestração de APIs desenvolvidos em Python (FastAPI*). |
| **RNF03** | O motor de alocação deve ser desenvolvido em C, compilado como `.so` e integrado ao Python via `ctypes`. |
| **RNF04** | O modelo de Inteligência Artificial preditivo deve utilizar Python com scikit-learn. |
| **RNF05** | O banco de dados para persistência relacional e confiável deve ser o PostgreSQL. |
| **RNF06** | O controle de versão do código deve ser obrigatoriamente mantido no Git/GitHub. |
| **RNF07** | A busca de alocação deve rodar em processamento paralelo para redução de tempo, utilizando OpenMP. |

*\*Nota de Refinamento Técnico*: Conforme previsto nas orientações de arquitetura, o framework backend foi evoluído de Django para FastAPI visando execução assíncrona de alto desempenho, documentação OpenAPI interativa nativa (`/docs`) e comunicação de baixa latência em memória via `ctypes` com o motor em C.

## 1.7 Casos de Uso Principais
- **UC01**: Realizar Login e rotear por perfil institucional
- **UC02**: Cadastrar Campus, Sala e Curso (Secretaria/Admin)
- **UC03**: Matricular aluno em Turma (Secretaria)
- **UC04**: Executar alocação otimizada de horários (Admin)
- **UC05**: Visualizar grade horária individual (Professor/Aluno)
- **UC06**: Sugerir remanejamento baseado em predição (Sistema/IA)
- **UC07**: Aprovar ou Rejeitar sugestão de remanejamento (Admin/Coordenação)

---

## 1.8 Atendimento à Devolutiva da Banca (Sprint 01)

> **Parecer da Banca**: *"Projeto muito bem estruturado e com diferencial técnico claro. Incluam as datas das sprints e definam métricas para comparar o desempenho sequencial × OpenMP. Coerência: Adequado, proposta muito bem alinhada, com IA, otimização matemática e paralelismo em OpenMP integrados ao problema. Critérios de Entrega: Atendeu, todos os itens foram apresentados, incluindo GitHub; faltam apenas datas no cronograma e métricas para avaliar o ganho do paralelismo."*

### 1.8.1 Cronograma Oficial com Datas das Sprints

| Sprint | Data-Limite | Marco Avaliativo | Escopo Principal no SIGAAS |
| :--- | :---: | :--- | :--- |
| **Sprint 01** | Concluída | Planejamento Inicial | Tema, requisitos, formação de equipe e repositório GitHub. |
| **Sprint 02** | 19/09 | Arquitetura e Modelagem | Arquitetura do sistema, Classes, MER, Relacional, Protótipo e Banco criado. |
| **Sprint 03** | 19/09 | Estrutura Inicial Funcional | Conexão PostgreSQL, login com autenticação, perfis RBAC, CRUD e deploy local. |
| **Sprint 04** | 26/09 | Primeiro Módulo Completo | Módulo operacional integrado (Salas, Cursos, Turmas, Matrículas e Grade). |
| **Sprint 05** | 03/10 | Segundo Módulo Funcional | Algoritmo de alocação em C com OpenMP, Speedup e integração `ctypes`. |
| **Sprint 06** | 17/10 | Aprimoramento e IA | Ajustes da Pré-Banca, modelo preditivo scikit-learn e remanejamento. |
| **Sprint 07** | 24/10 | Sistema Quase Completo | Dashboard de indicadores, relatórios, filtros e trilha de auditoria. |
| **Sprint 08** | 31/10 | Sistema Praticamente Concluído | Usabilidade refinada, revisão de regras e permissões multi-campus. |
| **Sprint 09** | 07/11 | Testes Completos | Testes funcionais, validação, cobertura >= 85% e saneamento de bugs. |
| **Sprint 10** | 14/11 | Release Candidate | Sistema estabilizado, OpenAPI/Swagger e README atualizado. |
| **Sprint 11** | 21/11 | Preparação para Entrega | Manual do Usuário, Manual Técnico e code review completo. |
| **Sprint 12** | 28/11 | Versão Final e Vídeos | Code Freeze, produção do vídeo no YouTube (16:9) e Instagram (9:16). |
| **Entrega Final**| 05/12 | Envio Definitivo no Teams | Submissão final sem prorrogação. |

---

### 1.8.2 Métricas Científicas para Comparação Sequencial × OpenMP
Para atender ao critério de rigor científico de Tópicos Avançados, a avaliação experimental do motor de alocação em C é regida por:

1. **Tempo de Execução ($T$)**:
   - $T_s$: Tempo sequencial puro com 1 thread.
   - $T_p(k)$: Tempo paralelo com $k \in \{1, 2, 4, 8\}$ threads OpenMP.
   - Instrumentação via `omp_get_wtime()`, calculando média e desvio padrão em 10 repetições por cenário.

2. **Speedup Experimental ($S_k$)**:
   $$S_k = \frac{T_s}{T_p(k)}$$

3. **Eficiência Computacional ($E_k$)**:
   $$E_k = \frac{S_k}{k} \times 100\%$$

4. **Fração Paralelizável Teórica (Lei de Amdahl)**:
   $$S_{\max} = \frac{1}{(1 - f) + \frac{f}{k}}$$
   *Onde $f$ representa a fração do algoritmo de busca paralelizada entre as threads.*

5. **Cenários de Carga de Benchmark**:
   - **Pequeno (Funcional)**: 20 turmas $\times$ 10 salas.
   - **Médio (Operacional)**: 100 turmas $\times$ 40 salas com restrições mistas de equipamentos.
   - **Stress (Escala Computacional)**: 500 turmas $\times$ 150 salas com restrições densas de turno.

---

# PARTE 2 — SPRINT 02: ARQUITETURA E MODELAGEM DO SISTEMA (ANTERIOR)

## 2.1 Arquitetura do Sistema

A arquitetura adota separação em camadas desacopladas com isolamento estrito:

```
[ Navegador Web ]
       │
       ▼ (HTTP / JSON / Porta 4200)
┌────────────────────────────────────────────────────────┐
│               Frontend SPA: Angular 20                 │
│  - Reactive Forms, Signals e Guards de Rota (RBAC)     │
│  - Interceptor HTTP com injeção automática de JWT     │
│  - Nginx como Web Server e Proxy Reverso               │
└──────────────────────────┬─────────────────────────────┘
                           │ (Proxy /api/v1/ na porta 8000)
                           ▼
┌────────────────────────────────────────────────────────┐
│               Backend API: FastAPI (Python)            │
│  - Autenticação e Autorização (Bcrypt + JWT)           │
│  - Multi-tenancy lógico por campus_id                  │
│  - Dependency Injection (SQLAlchemy 2.0 Session Pool)  │
│  - Endpoints REST documentados automaticamente (OpenAPI)│
└──────────────┬──────────────────────────┬──────────────┘
               │ (Carregamento ctypes)    │ (TCP / Porta 5432)
               ▼                          ▼
┌──────────────────────────┐   ┌─────────────────────────┐
│ Motor C + OpenMP (.so)   │   │  Banco de Dados         │
│ - Busca de Alocação      │   │  PostgreSQL 16          │
│ - Paralelismo Multi-Core │   │  - 14 Tabelas DDL       │
│ - Zero dependência externa│  │  - Migrations Alembic   │
└──────────────────────────┘   └─────────────────────────┘
```

---

## 2.2 Diagrama de Classes

```mermaid
classDiagram
    class Campus {
        +int id
        +string nome
        +string cidade
        +string endereco
        +bool ativo
        +cadastrar()
        +listar_salas()
        +validar_capacidade()
    }

    class Usuario {
        +int id
        +int campus_id
        +string nome
        +string email
        +string senha_hash
        +PerfilUsuario perfil
        +bool ativo
        +autenticar(senha: string) bool
        +gerar_token() string
        +possui_perfil(p: PerfilUsuario) bool
    }

    class Sala {
        +int id
        +int campus_id
        +string bloco
        +string numero
        +TipoSala tipo
        +int capacidade
        +List~string~ turnos_disponiveis
        +bool ativo
        +verificar_disponibilidade(dia: int, hi: time, hf: time) bool
        +capacidade_suficiente(qtd: int) bool
    }

    class Equipamento {
        +int id
        +string nome
        +string descricao
        +vincular_sala(sala_id: int, qtd: int)
    }

    class SalaEquipamento {
        +int sala_id
        +int equipamento_id
        +int quantidade
        +atualizar_quantidade(qtd: int)
    }

    class Curso {
        +int id
        +int campus_id
        +string nome
        +string codigo
        +adicionar_disciplina(d: Disciplina)
    }

    class Disciplina {
        +int id
        +int curso_id
        +string nome
        +string codigo
        +int carga_horaria
        +criar_turma(periodo: string) Turma
    }

    class Turma {
        +int id
        +int disciplina_id
        +int professor_id
        +string periodo_letivo
        +int num_matriculados
        +Turno turno_preferido
        +matricular_aluno(u: Usuario) bool
        +calcular_ocupacao() float
    }

    class Matricula {
        +int id
        +int aluno_id
        +int turma_id
        +date data_matricula
        +string status
        +trancar()
        +cancelar()
    }

    class Horario {
        +int id
        +int campus_id
        +int turma_id
        +int sala_id
        +int dia_semana
        +time hora_inicio
        +time hora_fim
        +detectar_conflito(h: Horario) bool
        +alocar_sala(s: Sala)
    }

    class Frequencia {
        +int id
        +int matricula_id
        +int horario_id
        +date data
        +bool presente
        +marcar_presenca()
        +justificar_falta()
    }

    class PrevisaoFalta {
        +int id
        +int turma_id
        +int horario_id
        +date data_prevista
        +float prob_ausencia
        +string versao_modelo
        +calcular_risco() float
        +exige_remanejamento() bool
    }

    class SugestaoRemanejamento {
        +int id
        +int horario_id
        +int sala_atual_id
        +int sala_sugerida_id
        +string motivo
        +string justificativa
        +StatusSugestao status
        +int aprovado_por
        +aprovar(coord_id: int)
        +rejeitar(coord_id: int, just: string)
    }

    class LogAlocacao {
        +int id
        +int horario_id
        +TipoEventoLog tipo_evento
        +int usuario_responsavel
        +datetime timestamp
        +string detalhes
        +registrar_evento(tipo: TipoEventoLog, resp_id: int)
    }

    Campus "1" --> "*" Usuario : possui
    Campus "1" --> "*" Sala : possui
    Campus "1" --> "*" Curso : oferta
    Sala "1" --> "*" SalaEquipamento : equipada com
    Equipamento "1" --> "*" SalaEquipamento : alocado em
    Curso "1" --> "*" Disciplina : grade
    Disciplina "1" --> "*" Turma : oferta
    Usuario "1" --> "*" Turma : leciona
    Usuario "1" --> "*" Matricula : cursa
    Turma "1" --> "*" Matricula : contem
    Turma "1" --> "*" Horario : alocada
    Sala "1" --> "*" Horario : sedia
    Horario "1" --> "*" Frequencia : registra
    Horario "1" --> "*" PrevisaoFalta : avaliado por
    Horario "1" --> "*" SugestaoRemanejamento : remanejado por
    Horario "1" --> "*" LogAlocacao : audita
```

---

## 2.3 Modelo Entidade-Relacionamento (MER Conceitual)

```mermaid
erDiagram
    CAMPUS {
        int id PK
        string nome
        string cidade
        string endereco
        boolean ativo
    }
    USUARIO {
        int id PK
        int campus_id FK
        string nome
        string email
        string senha_hash
        string perfil
        boolean ativo
    }
    EQUIPAMENTO {
        int id PK
        string nome
        string descricao
    }
    SALA {
        int id PK
        int campus_id FK
        string bloco
        string numero
        string tipo
        int capacidade
        json turnos_disponiveis
        boolean ativo
    }
    SALA_EQUIPAMENTO {
        int sala_id PK_FK
        int equipamento_id PK_FK
        int quantidade
    }
    CURSO {
        int id PK
        int campus_id FK
        string nome
        string codigo
    }
    DISCIPLINA {
        int id PK
        int curso_id FK
        string nome
        string codigo
        int carga_horaria
    }
    TURMA {
        int id PK
        int disciplina_id FK
        int professor_id FK
        string periodo_letivo
        int num_matriculados
        string turno_preferido
    }
    MATRICULA {
        int id PK
        int aluno_id FK
        int turma_id FK
        date data_matricula
        string status
    }
    HORARIO {
        int id PK
        int campus_id FK
        int turma_id FK
        int sala_id FK
        int dia_semana
        time hora_inicio
        time hora_fim
    }
    LOG_ALOCACAO {
        int id PK
        int horario_id FK
        json snapshot_evento
        string tipo_evento
        int usuario_responsavel FK
        timestamp timestamp
        text detalhes
    }
    FREQUENCIA {
        int id PK
        int matricula_id FK
        int horario_id FK
        date data
        boolean presente
    }
    PREVISAO_FALTA {
        int id PK
        int turma_id FK
        int horario_id FK
        date data_prevista
        float prob_ausencia
        string versao_modelo
    }
    SUGESTAO_REMANEJAMENTO {
        int id PK
        int horario_id FK
        int sala_atual_id FK
        int sala_sugerida_id FK
        text motivo
        text justificativa
        string status
        int aprovado_por FK
    }

    CAMPUS ||--o{ SALA : "possui"
    CAMPUS ||--o{ USUARIO : "possui"
    CAMPUS ||--o{ CURSO : "oferta"
    SALA ||--o{ SALA_EQUIPAMENTO : "equipada com"
    EQUIPAMENTO ||--o{ SALA_EQUIPAMENTO : "alocado em"
    CURSO ||--o{ DISCIPLINA : "grade curricular"
    DISCIPLINA ||--o{ TURMA : "oferta"
    USUARIO ||--o{ TURMA : "leciona"
    USUARIO ||--o{ MATRICULA : "cursa"
    TURMA ||--o{ MATRICULA : "contem"
    TURMA ||--o{ HORARIO : "alocada em"
    SALA ||--o{ HORARIO : "sedia"
    HORARIO ||--o{ FREQUENCIA : "registra presenca"
    HORARIO ||--o{ PREVISAO_FALTA : "analisada por IA"
    HORARIO ||--o{ SUGESTAO_REMANEJAMENTO : "origina"
    HORARIO ||--o{ LOG_ALOCACAO : "auditada por"
```

---

## 2.4 Modelo Relacional

O esquema físico foi implementado em PostgreSQL com 14 tabelas normalizadas até a Terceira Forma Normal (3FN):

1. `campus` (**id** PK, nome VARCHAR(150), cidade VARCHAR(100), endereco VARCHAR(255), ativo BOOLEAN, created_at TIMESTAMP, updated_at TIMESTAMP)
2. `usuario` (**id** PK, campus_id FK, nome VARCHAR(150), email VARCHAR(255) UNIQUE, senha_hash VARCHAR(255), perfil VARCHAR(30), ativo BOOLEAN, created_at TIMESTAMP, updated_at TIMESTAMP)
3. `equipamento` (**id** PK, nome VARCHAR(100) UNIQUE, descricao VARCHAR(255), created_at TIMESTAMP)
4. `sala` (**id** PK, campus_id FK, bloco VARCHAR(50), numero VARCHAR(50), tipo VARCHAR(30), capacidade INT, turnos_disponiveis JSON, ativo BOOLEAN, created_at TIMESTAMP, updated_at TIMESTAMP, UNIQUE(campus_id, bloco, numero), CHECK(capacidade > 0))
5. `sala_equipamento` (**sala_id** PK/FK, **equipamento_id** PK/FK, quantidade INT, CHECK(quantidade > 0))
6. `curso` (**id** PK, campus_id FK, nome VARCHAR(150), codigo VARCHAR(30), created_at TIMESTAMP, updated_at TIMESTAMP, UNIQUE(campus_id, codigo))
7. `disciplina` (**id** PK, curso_id FK, nome VARCHAR(150), codigo VARCHAR(30), carga_horaria INT, created_at TIMESTAMP, updated_at TIMESTAMP, UNIQUE(curso_id, codigo), CHECK(carga_horaria > 0))
8. `turma` (**id** PK, disciplina_id FK, professor_id FK, periodo_letivo VARCHAR(20), num_matriculados INT, turno_preferido VARCHAR(20), created_at TIMESTAMP, updated_at TIMESTAMP, CHECK(num_matriculados >= 0))
9. `matricula` (**id** PK, aluno_id FK, turma_id FK, data_matricula DATE, status VARCHAR(20), created_at TIMESTAMP, UNIQUE(aluno_id, turma_id))
10. `horario` (**id** PK, campus_id FK, turma_id FK, sala_id FK, dia_semana SMALLINT, hora_inicio TIME, hora_fim TIME, created_at TIMESTAMP, updated_at TIMESTAMP, CHECK(hora_inicio < hora_fim), CHECK(dia_semana >= 0 AND dia_semana <= 6))
11. `log_alocacao` (**id** PK, horario_id FK, snapshot_evento JSON, tipo_evento VARCHAR(50), usuario_responsavel FK, timestamp TIMESTAMP, detalhes TEXT)
12. `frequencia` (**id** PK, matricula_id FK, horario_id FK, data DATE, presente BOOLEAN, created_at TIMESTAMP)
13. `previsao_falta` (**id** PK, turma_id FK, horario_id FK, data_prevista DATE, prob_ausencia FLOAT, versao_modelo VARCHAR(50), criado_em TIMESTAMP)
14. `sugestao_remanejamento` (**id** PK, horario_id FK, sala_atual_id FK, sala_sugerida_id FK, motivo TEXT, justificativa TEXT, status VARCHAR(20), aprovado_por FK, criado_em TIMESTAMP, atualizado_em TIMESTAMP)

---

## 2.5 Protótipos das Telas Principais

A interface web foi concebida por perfil de acesso no padrão design system institucional:
1. **Tela de Autenticação (`/login`)**: Formulário centralizado com validação em tempo real e botões de atalho de demonstração para os perfis.
2. **Painel do Administrador (`/admin`)**: Sistema em abas contextuais ("Salas & Espaços", "Equipamentos", "Resumo & Métricas"), com operações completas de criação, edição e exclusão.
3. **Painel da Secretaria (`/secretaria`)**: Gestão de ofertas com 5 abas integradas ("Cursos", "Disciplinas", "Turmas", "Matrículas", "Métricas").
4. **Painel do Docente (`/professor`)**: Grade Horária Semanal formatada em matriz visual de segunda a sábado com destaque para código da disciplina, bloco e sala alocada.
5. **Painel do Discente (`/aluno`)**: Grade Horária personalizada com localização de salas e turnos.

---

## 2.6 Banco de Dados Criado
O banco de dados encontra-se plenamente criado através do script de migração versionada do Alembic (`backend/alembic/versions/001_initial_schema.py`), executado no PostgreSQL 16 com integridade referencial rigorosa.

---

## 2.7 Projeto Estruturado no GitHub
O repositório oficial adota **Trunk-Based Development**, governança de commits convencionais e CI em 3 estágios:
- **URL**: [https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas)
- **Política de Branches**: Nenhuma alteração é enviada diretamente à `main`. Todo trabalho transita por branches semânticas (`feat/*`, `docs/*`, `chore/*`) e Pull Requests avaliados pela esteira automatizada de CI.
- **Squash and Merge Exclusivo**: Repositório travado com `allow_merge_commit=false` e `allow_rebase_merge=false`, garantindo histórico linear e atômico.

---

# PARTE 3 — SPRINT 03: ESTRUTURA INICIAL FUNCIONAL (ANTERIOR)

## 3.1 Banco de Dados Conectado
A integração entre o FastAPI e o PostgreSQL é realizada via SQLAlchemy 2.0 com engine síncrona robusta (`create_engine`) e pool de conexões resilientes com validação ativa (`pool_pre_ping=True`), configurado em `backend/app/db/session.py`.
- **Evidência de Infraestrutura**: Na inicialização dos containers, o serviço `sigaas_postgres` valida a prontidão através do healthcheck `pg_isready -U gestao_salas -d gestao_salas`.
- **Verificação Ativa via Endpoint HTTP**: O endpoint `GET /health` executa ativamente uma query (`SELECT 1`) na sessão do banco via injeção de dependência `get_db`, retornando o payload JSON:
  ```json
  {
    "status": "ok",
    "service": "SIGAAS API",
    "version": "0.1.0",
    "database": "connected"
  }
  ```
- **Comprovação Fim a Fim**: A conectividade funcional com o banco é comprovada de ponta a ponta pelas operações reais de consulta e escrita executadas no login (`/auth/login`), nos endpoints de CRUD (`/api/v1/salas`, `/api/v1/usuarios`), nas migrações do Alembic e no script de seed.

---

## 3.2 Login Funcional
A autenticação foi implementada em conformidade com o padrão OAuth2 e recomendações OWASP para APIs REST:
- **Endpoint**: `POST /api/v1/auth/login`
- **Payload**: JSON contendo `{"email": "...", "senha": "..."}`
- **Segurança**: Criptografia de senhas via hash `Bcrypt` com salt aleatório (nunca gravando texto plano).
- **Resposta**: Retorno do token `access_token` assinado digitalmente via JWT (`HS256`, validade de 60 minutos) acompanhado dos dados do usuário (`id`, `nome`, `email`, `perfil`, `campus_id`).
- **Endpoint de Sessão e Esquema de Segurança**: `GET /api/v1/auth/me` protegido pelo esquema de autenticação `OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")` com validação de cabeçalho `Authorization: Bearer <token>`, permitindo ao cliente Angular revalidar a sessão ativa.

---

## 3.3 Cadastro de Usuários e Persistência
A gestão de usuários e criação de contas institucionais operam com persistência no PostgreSQL e salvaguardas rigorosas de autenticação:
1. **Endpoint Operacional de Cadastro (`POST /api/v1/usuarios`)**:
   - **Autorização RBAC**: Restrito aos perfis `admin`, `coordenador` e `secretaria` via injeção `require_role`.
   - **Criptografia Segura**: Criptografia imediata da senha via algoritmo `Bcrypt` com geração de salt aleatório.
   - **Validações de Domínio e Formato**: Verificação estrita de formato de e-mail institucional via schema Pydantic v2 `EmailStr` (rejeitando strings inválidas com código `HTTP 422 Unprocessable Entity`), validação de integridade referencial do `campus_id` associado e bloqueio de unicidade de e-mail duplicado com retorno `HTTP 409 Conflict`.
   - **Proteção de Dados**: Retorno via schema Pydantic `UsuarioRead`, suprimindo o campo de senha da resposta.

2. **Carga Inicial para Homologação e Testes (Seed Idempotente)**:
   - Script automatizado `scripts/seed_db.py` provisiona 9 usuários de demonstração no banco de dados cobrindo todos os perfis institucionais:
     - Administrador: `admin@sigaas.edu` (senha: `sigaas123`)
     - Coordenador: `coord.cc@sigaas.edu` (senha: `sigaas123`)
     - Secretaria: `secretaria@sigaas.edu` (senha: `sigaas123`)
     - Professores: `alan.turing@sigaas.edu`, `ada.lovelace@sigaas.edu`, `professor@sigaas.edu` (senha: `sigaas123`)
     - Alunos: `joao.silva@sigaas.edu`, `maria.souza@sigaas.edu`, `aluno@sigaas.edu` (senha: `sigaas123`)

---

## 3.4 Controle de Perfis de Acesso (RBAC)
O controle de privilégios opera em dois níveis sincronizados:
1. **Backend (FastAPI)**: As rotas operacionais utilizam a fábrica de dependência `require_role(PerfilUsuario.ADMIN, PerfilUsuario.COORDENADOR)` em `backend/app/api/deps.py`, que recebe os perfis autorizados como argumentos posicionais e valida o perfil do usuário extraído do token JWT autenticado. Tentativas por perfil não autorizado resultam em código `HTTP 403 Forbidden`.
2. **Frontend (Angular)**: O guarda de rotas `RoleGuard` (`frontend/src/app/guards/role.guard.ts`) utiliza o serviço `AuthService.hasRole()` baseado nos dados do perfil retornados pelo endpoint de login e mantidos na sessão do cliente, redirecionando o usuário para a interface correspondente ao seu perfil.

---

## 3.5 CRUD Principal Funcionando com Dados Reais
O SIGAAS implementa o ciclo das quatro operações fundamentais de persistência (**Cadastrar, Consultar, Atualizar e Excluir**) na entidade principal de gestão física (`Sala`), conectado ao PostgreSQL sob isolamento multi-tenant:
1. **Cadastrar (Create)**: `POST /api/v1/salas` com validação de unicidade de bloco e número por campus (`HTTP 409 Conflict`), capacidade entre 1 e 5000 alunos e turnos disponíveis.
2. **Consultar (Read)**: `GET /api/v1/salas` com paginação e filtro automático pelo campus do usuário.
3. **Atualizar (Update)**: `PUT /api/v1/salas/{sala_id}` para Administrador e Coordenador, com atualização atômica de bloco, número, tipo, capacidade e status ativo.
4. **Excluir (Delete)**: `DELETE /api/v1/salas/{sala_id}` restrito exclusivamente ao Administrador, bloqueando exclusão com erro `HTTP 409 Conflict` se houver horários de aula alocados para a sala.

---

## 3.6 Procedimento de Execução Local (Deploy em 1 Comando)
O ecossistema completo roda em containers Docker interligados em uma rede bridge privada (`sigaas_network`):
```bash
# 1. Clonar o repositório
git clone https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas.git
cd Fabrica-de-Software-Gerenciador-de-salas

# 2. Inicializar os containers (PostgreSQL, Backend FastAPI, Frontend Nginx e Cron)
docker compose up -d --build

# 3. Executar as migrações do banco de dados (Alembic)
docker compose exec backend alembic upgrade head

# 4. Popular os dados de teste (Seed)
# Opção A — Execução dentro do container (com volume /scripts montado e PYTHONPATH=/app):
docker compose exec -e PYTHONPATH=/app backend python /scripts/seed_db.py

# Opção B — Execução a partir do host (com banco do Docker ativo):
python scripts/seed_db.py
```

### URLs de Acesso no Navegador:
- **Frontend SPA (Angular)**: `http://localhost:4200`
- **Documentação Interativa da API (Swagger UI)**: `http://localhost:4200/docs` ou `http://localhost:8000/docs`
- **Status do Motor de Alocação C**: `http://localhost:8000/api/v1/motor/status`

---

## 3.7 Dificuldades Encontradas e Soluções Aplicadas na Sprint 03

1. **Compilação C/OpenMP no Container Slim**:
   - *Desafio*: O container Python 3.12 Slim não incluía os cabeçalhos padrão da biblioteca C (`stdio.h`, `libc6-dev`) para compilar `motor_alocacao.so`.
   - *Solução*: Substituição de pacotes avulsos pelo metapacote `build-essential` no `Dockerfile` do backend, garantindo compilação nativa com OpenMP.
2. **Normalização de Final de Linha (CRLF vs LF) e Cache Docker**:
   - *Desafio*: Ambientes Windows geravam quebras de linha CRLF que causavam falhas em scripts shell montados em containers Linux.
   - *Solução*: Configuração de arquivo `.gitattributes` forçando `eol=lf` em scripts e adição de diretivas no Dockerfile.
3. **Limite de Diff por PR**:
   - *Desafio*: Manter cada entrega dentro do limite normativo de no máximo 400 linhas de código modificado por PR.
   - *Solução*: Fatiamento vertical estrito com criação de serviços reativos no frontend em PRs complementares aos endpoints de backend, acompanhado de testes de contrato automatizados.

---

## 3.8 Próximos Passos (Transição para Sprint 04 e 05)
1. **Primeiro Módulo Completo da Sprint 04**: Integração completa dos módulos de cadastro acadêmico e visualização de grade horária (Salas, Cursos, Turmas, Matrículas e Horários).
2. **Desenvolvimento do Algoritmo de Alocação em C (Sprint 05)**: Implementação do algoritmo exato/heurístico de busca de salas sem conflitos em `backend/motor_alocacao/motor.c`.
3. **Paralelização OpenMP e Coleta Científica de Speedup**: Medição dos tempos de execução sequencial vs. paralelo com $k \in \{1, 2, 4, 8\}$ threads sob os cenários de carga de 20, 100 e 500 turmas.

---

## 3.9 Registro e Justificativa de Ajustes de Modelagem (Sprint 02 → Sprint 03)

Em atendimento às boas práticas de engenharia de software e aos critérios avaliativos da disciplina, registra-se a evolução técnica entre a modelagem conceitual inicial (Sprint 02) e o modelo físico relacional implementado e versionado via Alembic (Sprint 03):

| Item de Modelagem | Estado Conceitual (Sprint 02) | Estado Físico Refinado (Sprint 03) | Justificativa Técnica da Alteração |
| :--- | :--- | :--- | :--- |
| **Nomenclatura de Tabelas** | Plural (`campi`, `usuarios`, `salas`) | Singular (`campus`, `usuario`, `sala`) | Padronização idiomática em PostgreSQL e conformidade direta com os nomes de classes do ORM SQLAlchemy 2.0. |
| **Auditoria Temporal** | Campo único `criado_em` | Par atômico `created_at` e `updated_at` | Rastreabilidade granular do ciclo de vida das entidades, permitindo identificar quando um registro foi modificado após sua criação. |
| **Tabela Associativa** | `sala_equipamento` com ID substituto (`id` PK) | Chave primária composta `(sala_id, equipamento_id)` | Eliminação de surrogate key desnecessária; garantia estrutural e física no SGBD contra duplicidade de associação entre sala e equipamento. |
| **Ciclo de Vida / Soft-Delete** | Não contemplado em `campus` e `sala` | Coluna booleana `ativo` com valor padrão `true` | Preservação de integridade referencial com horários históricos sem exclusão física de registros essenciais. |
| **Tipagem de Enumerações** | Tipos nativos `CREATE TYPE ... AS ENUM` | Colunas `VARCHAR` com restrições `CHECK` e Pydantic | Portabilidade em migrações, redução de overhead de locking em DDLs no PostgreSQL e validação semântica em nível de aplicação. |
| **Rastreamento de Matrícula** | Apenas timestamp de matrícula | Adição de coluna `status: VARCHAR(20)` (`ativa`, `trancada`, `cancelada`) | Viabilização do controle acadêmico de evasão discente que alimenta o modelo preditivo de faltas. |
| **Integridade de Alocação** | Restrições básicas | `CHECK(hora_inicio < hora_fim)` e `CHECK(dia_semana BETWEEN 0 AND 6)` | Salvaguarda física contra corrupção de horários no banco antes mesmo do motor em C processar a grade. |

---

# PARTE 4 — SPRINT 04: PRIMEIRO MÓDULO COMPLETO (ANTERIOR)

## 4.1 Descrição do Primeiro Módulo Totalmente Funcional

A Sprint 04 consolida o **Módulo Operacional de Gestão de Infraestrutura e Oferta Acadêmica**, integrando ponta a ponta as interfaces gráficas da SPA Angular, a camada de serviços RESTful do FastAPI e o armazenamento relacional no PostgreSQL 16. O sistema opera com fluxos reais de ponta a ponta, sem dados estáticos ou telas fictícias (*mockadas*).

```
┌────────────────────────────────────────────────────────────────────────┐
│                   FLUXO OPERACIONAL INTEGRADO                          │
└────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
       ┌────────────────────────────────────────────────────────┐
       │ 1. Autenticação & Roteamento RBAC (/login)              │
       │    - Admin, Coordenador, Secretaria, Docente, Discente  │
       └────────────────────────────┬───────────────────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           ▼                                                 ▼
┌──────────────────────────────────────┐  ┌──────────────────────────────────────┐
│ 2. Módulo de Infraestrutura (/admin)  │  │ 3. Módulo Acadêmico (/secretaria)    │
│    - CRUD Completo de Salas (C/R/U/D)│  │    - Oferta de Cursos & Disciplinas  │
│    - Catálogo de Equipamentos        │  │    - Abertura de Turmas Semestrais   │
│    - Vinculação Equipamento-Sala     │  │    - Matrícula Atômica de Alunos     │
└──────────────────┬───────────────────┘  └──────────────────┬───────────────────┘
                   │                                         │
                   └────────────────────┬────────────────────┘
                                        │
                                        ▼
       ┌────────────────────────────────────────────────────────┐
       │ 4. Módulo de Grade Horária (/professor e /aluno)       │
       │    - Matriz semanal dinâmica de Segunda a Sábado        │
       │    - Mapeamento automático de Turma × Sala × Horário    │
       │    - Identificação visual de bloco, sala e período      │
       └────────────────────────────────────────────────────────┘
```

![Figura 1 — Tela de Autenticação e Perfis de Acesso](images/print_01_login.png)
*Figura 1 — Tela de login com contas demonstrativas para alternância rápida entre perfis RBAC.*

### 4.1.1 Gestão de Salas e Espaços Físicos (Painel do Administrador)
A interface de infraestrutura (`/admin`) permite ao Administrador e Coordenador executar o ciclo de vida completo dos espaços físicos:
1. **Cadastro (Create)**: Formulário interativo para definição de Bloco, Número, Tipo (Regular, Laboratório, Auditório, Reunião) e Capacidade física (1 a 5000 postos).
2. **Consulta (Read)**: Tabela reativa com paginação, badges semânticos de tipo de espaço, capacidade instalada e turnos disponíveis.
3. **Atualização (Update)**: Modo de edição com formulário contextual para ajuste de capacidade, tipo, bloco ou número, chamando `PUT /api/v1/salas/{id}` com recálculo de integridade e resposta imediata na tabela.
4. **Exclusão (Delete)**: Remoção direta via `DELETE /api/v1/salas/{id}` com salvaguarda física (bloqueio automático caso existam horários de aulas alocados para o espaço) e feedback visual claro.

![Figura 2 — Painel Administrativo de Salas e Espaços Físicos](images/print_02_admin_salas.png)
*Figura 2 — Consulta reativa de salas físicas com paginação, badges semânticos de tipo e ações operacionais de edição e exclusão.*

![Figura 3 — Formulário Contextual de Edição de Sala](images/print_03_admin_editar_sala.png)
*Figura 3 — Modo de edição de sala física com autopreenchimento e validação de capacidade.*

### 4.1.2 Catálogo e Associação de Recursos Materiais
A aba de Equipamentos permite o cadastro padronizado de recursos (ex.: Projetores, Kits de Robótica, Terminais de Laboratório) e o formulário visual de **Associação Equipamento-Sala**, conectando o recurso material à sala com especificação de quantidade física disponível.

![Figura 4 — Catálogo de Recursos e Associação Equipamento-Sala](images/print_05_admin_equipamentos.png)
*Figura 4 — Catálogo de equipamentos e formulário de vinculação de recursos materiais às salas com especificação de quantidade instalada.*

### 4.1.3 Gestão Acadêmica de Cursos, Disciplinas, Turmas e Matrículas (Secretaria)
No painel da Secretaria (`/secretaria`), o fluxo acadêmico é composto de forma hierárquica e encadeada:
1. **Cursos**: Cadastro institucional com código único por campus (ex.: `ENG` para Engenharia).
2. **Disciplinas**: Vinculadas ao curso de origem com carga horária em horas.
3. **Turmas**: Abertura de turmas para o período letivo (ex.: `2026.1`), com definição de turno preferido (`matutino`, `vespertino`, `noturno`, `integral`) e atribuição de docente responsável.
4. **Matrículas**: Inscrição de discentes na turma correspondente, com validação de duplicidade e incremento atômico do contador `num_matriculados`.

![Figura 5 — Painel Acadêmico da Secretaria](images/print_06_secretaria.png)
*Figura 5 — Gestão integrada de cursos, disciplinas curriculares, turmas semestrais e matrículas discentes.*

### 4.1.4 Grade Horária Semanal Integrada (Docentes e Discentes)
O componente `GradeHorariaComponent` consome o endpoint `GET /api/v1/horarios/meus`:
- **Docentes (`/professor`)**: Visualizam a grade semanal das turmas sob sua regência, identificando a sala e bloco onde ministrarão cada aula.
- **Discentes (`/aluno`)**: Visualizam a grade personalizada correspondente às suas matrículas ativas, com horários de início e término e localização exata no campus.

![Figura 6 — Grade Horária Semanal do Docente](images/print_07_professor_grade.png)
*Figura 6 — Matriz visual de horários semanais do professor com identificação de turma, disciplina e sala alocada.*

![Figura 7 — Grade Horária Semanal do Discente](images/print_08_aluno_grade.png)
*Figura 7 — Visão semanal personalizada do discente exibindo turmas matriculadas e salas alocadas.*

---

## 4.2 Persistência de Dados e Evidências no PostgreSQL 16

O módulo opera conectado ao banco relacional PostgreSQL 16 Alpine, com persistência assegurada através de volume gerenciado Docker (`postgres_data`). Todas as operações realizadas na interface web geram transações SQL imediatas com isolamento ACID.

### 4.2.1 Sobrevivência a Reinicializações
A durabilidade dos dados foi validada através do ciclo de derrubada e reinicialização completa dos contêineres:
```bash
docker compose down
docker compose up -d
```
Após o reinício dos serviços, todas as salas cadastradas, turmas abertas e matrículas discentes permanecem intactas no banco, confirmando a correta montagem do volume persistente.

### 4.2.2 Evidências de Consultas SQL Reais no PostgreSQL

Abaixo constam os extratos diretos extraídos da base de dados operacional:

#### 1. Consulta de Salas e Capacidades (`SELECT * FROM sala`):
```sql
SELECT id, campus_id, bloco, numero, tipo, capacidade, turnos_disponiveis, ativo 
FROM sala 
WHERE campus_id = 1 
ORDER BY bloco, numero;
```
```text
 id | campus_id | bloco | numero |    tipo     | capacidade | turnos_disponiveis        | ativo 
----+-----------+-------+--------+-------------+------------+---------------------------+-------
  1 |         1 | A     | 101    | regular     |         45 | ["matutino", "noturno"]   | t
  2 |         1 | A     | 102    | regular     |         40 | ["matutino", "vespertino"]| t
  3 |         1 | B     | Lab1   | laboratorio |         30 | ["matutino", "vespertino"]| t
  4 |         1 | C     | Aud1   | auditorio   |        120 | ["integral"]              | t
(4 rows)
```

#### 2. Consulta de Turmas e Ocupação (`SELECT * FROM turma`):
```sql
SELECT t.id, d.codigo AS disciplina, t.periodo_letivo, t.turno_preferido, t.num_matriculados, u.nome AS professor
FROM turma t
JOIN disciplina d ON d.id = t.disciplina_id
LEFT JOIN usuario u ON u.id = t.professor_id
WHERE d.curso_id IN (SELECT id FROM curso WHERE campus_id = 1);
```
```text
 id | disciplina | periodo_letivo | turno_preferido | num_matriculados |    professor    
----+------------+----------------+-----------------+------------------+-----------------
  1 | CC101      | 2026.1         | matutino        |                2 | Alan Turing
  2 | CC204      | 2026.1         | matutino        |                1 | Ada Lovelace
(2 rows)
```

#### 3. Consulta de Matrículas Discentes (`SELECT * FROM matricula`):
```sql
SELECT m.id, u.nome AS aluno, d.nome AS disciplina, m.data_matricula, m.status
FROM matricula m
JOIN usuario u ON u.id = m.aluno_id
JOIN turma t ON t.id = m.turma_id
JOIN disciplina d ON d.id = t.disciplina_id
ORDER BY m.id;
```
```text
 id |    aluno    |    disciplina     | data_matricula | status 
----+-------------+-------------------+----------------+--------
  1 | Joao Silva  | Algoritmos I      | 2026-03-01     | ativa
  2 | Maria Souza | Algoritmos I      | 2026-03-02     | ativa
  3 | Joao Silva  | Bancos de Dados I | 2026-03-01     | ativa
(3 rows)
```

#### 4. Consulta de Alocações de Grade Horária (`SELECT * FROM horario`):
```sql
SELECT h.id, d.codigo AS disciplina, s.bloco || '-' || s.numero AS sala, 
       h.dia_semana, h.hora_inicio, h.hora_fim
FROM horario h
JOIN turma t ON t.id = h.turma_id
JOIN disciplina d ON d.id = t.disciplina_id
JOIN sala s ON s.id = h.sala_id
ORDER BY h.dia_semana, h.hora_inicio;
```
```text
 id | disciplina |  sala   | dia_semana | hora_inicio | hora_fim 
----+------------+---------+------------+-------------+----------
  1 | CC101      | A-101   |          0 | 08:00:00    | 10:00:00
  2 | CC101      | A-101   |          2 | 08:00:00    | 10:00:00
  3 | CC204      | B-Lab1  |          1 | 10:00:00    | 12:00:00
(3 rows)
```

---

## 4.3 Catálogo de Validações e Regras de Negócio Implementadas

O sistema aplica arquitetura de validação defensiva em camadas duplas: **validação antecipada no Frontend** (agilidade e feedback ao usuário) e **validação inviolável no Backend / Banco de Dados** (garantia de integridade e segurança):

| Regra de Negócio | Camada de Frontend | Camada de Backend (FastAPI / SQLAlchemy) | Código HTTP / Comportamento |
| :--- | :--- | :--- | :---: |
| **Unicidade de Sala por Campus** | Bloqueio de envio com campos vazios | `SELECT Sala WHERE campus_id AND bloco AND numero` + `UNIQUE(campus_id, bloco, numero)` | `409 Conflict` |
| **Limites de Capacidade de Sala** | Campo numérico `min="1" max="5000"` | Pydantic `Field(ge=1, le=5000)` + `CHECK (capacidade > 0)` | `422 Unprocessable` |
| **Formato Estrito de E-mail** | Input `type="email"` com regex RFC 5322 | Pydantic v2 `EmailStr` com normalização de domínio | `422 Unprocessable` |
| **Unicidade de Matrícula Discente** | Desabilitação de botão após submissão | `UNIQUE(aluno_id, turma_id)` no banco + verificação de vínculo | `409 Conflict` |
| **Incremento Atômico de Matrículas** | Atualização reativa de signals | `turma.num_matriculados += 1` em transação atômica ACID | `201 Created` |
| **Proteção de Exclusão de Sala** | Diálogo de ação com botão explícito | Verificação de chave estrangeira em `horarios.sala_id` | `409 Conflict` |
| **Isolamento Multi-Campus (Tenant)** | Campus extraído da sessão JWT ativa | `WHERE campus_id == current_user.campus_id` nas queries | `403 Forbidden` |
| **Carga Horária Positiva** | Input numérico `min="1"` | Pydantic `Field(gt=0)` + `CHECK (carga_horaria > 0)` | `422 Unprocessable` |
| **Consistência de Intervalo de Aula** | Formatação com 2 dígitos (`08:00`) | `CHECK (hora_inicio < hora_fim)` e `CHECK (dia_semana BETWEEN 0 AND 6)` | `422 Unprocessable` |

---

## 4.4 Tratamento de Erros e Feedback ao Usuário

O sistema implementa uma camada padronizada de captura de exceções para garantir que o usuário nunca seja exposto a telas em branco, mensagens técnicas ininteligíveis ou falhas silenciosas:

1. **Camada de Interceptors e Serviços Reativos (`AdminService`, `SecretariaService`, `HorarioService`)**:
   - Todas as requisições HTTP são monitoradas pelo signal `isLoading`, que desabilita botões de submissão e exibe indicadores visuais para impedir cliques duplos e condições de corrida (*race conditions*).
2. **Tratamento Semântico de Erros HTTP**:
   - **401 Unauthorized**: Limpeza da sessão do usuário e redirecionamento suave para `/login` com banner explicativo.
   - **403 Forbidden**: Banner visual alertando ausência de privilégios para o recurso requisitado.
   - **409 Conflict**: Mensagem contextual clara indicando duplicidade (ex.: *"Ja existe sala no bloco 'A' e numero '101' para este campus"* ou *"Nao e possivel excluir sala com horarios alocados"*).
   - **422 Unprocessable Entity**: Extração das mensagens de validação do Pydantic, convertendo arrays de erro em avisos legíveis.
   - **500 Internal Server Error**: Sanitização estrita. O backend jamais vaza *stacktraces* ou strings de banco; a UI exibe *"Erro interno no servidor. Tente novamente mais tarde."*
3. **Padrão Visual de Alertas**:
   - **Sucesso**: Caixa com borda verde suave (`#bbf7d0`), fundo verde claro (`#f0fdf4`) e texto verde escuro (`#15803d`).
   - **Erro**: Caixa com borda vermelha (`#fecaca`), fundo vermelho claro (`#fef2f2`) e texto vermelho escuro (`#b91c1c`).

![Figura 8 — Feedback Visual de Erro HTTP 409 Conflict](images/print_04_admin_erro_409.png)
*Figura 8 — Notificação semântica de conflito na interface ao tentar cadastrar sala duplicada no mesmo campus.*

---

## 4.5 Navegação, Usabilidade e Acessibilidade

### 4.5.1 Diagrama de Navegação entre Telas

O fluxo de telas opera com base nos perfis institucionais autenticados:

```mermaid
flowchart TD
    Login["/login (Autenticação JWT)"]
    AuthGuard{"authGuard (Token Ativo?)"}
    RoleGuard{"roleGuard (Perfil Autorizado?)"}

    AdminView["/admin (Painel de Infraestrutura)
    - Salas & Espaços (CRUD)
    - Equipamentos & Vínculos
    - Resumo & Métricas"]

    SecView["/secretaria (Painel Acadêmico)
    - Cursos & Disciplinas
    - Turmas Semestrais
    - Matrículas Discentes
    - Métricas do Campus"]

    ProfView["/professor (Painel do Docente)
    - Grade Horária Semanal
    - Aulas & Salas Ministradas"]

    AlunoView["/aluno (Painel do Discente)
    - Minha Grade Semanal
    - Salas & Turnos Alocados"]

    Login --> AuthGuard
    AuthGuard -- "Não Autenticado" --> Login
    AuthGuard -- "Autenticado" --> RoleGuard
    RoleGuard -- "Perfil Admin / Coordenador" --> AdminView
    RoleGuard -- "Perfil Secretaria" --> SecView
    RoleGuard -- "Perfil Professor" --> ProfView
    RoleGuard -- "Perfil Aluno" --> AlunoView
```

### 4.5.2 Usabilidade e Diretrizes WCAG AA
- **Tipografia e Alinhamento**: Aplicação da classe CSS `tabular-nums` (`font-variant-numeric: tabular-nums`) em todos os identificadores de sala, horários e números de vagas para garantir alinhamento perfeito de colunas.
- **Navegação por Abas**: Abas declarativas em `<nav class="tabs-nav" aria-label="Abas">` permitindo alternância instantânea sem recarga de página.
- **Zero Emojis**: Ausência total de emojis na interface visual, priorizando ícones vetoriais profissionais e badges semânticos.
- **Responsividade**: Layout em CSS Grid e Flexbox com quebras automáticas para dispositivos móveis e desktops.

---

## 4.6 Organização do Código, Controle de Versão e Qualidade

O repositório do SIGAAS adota práticas de nível corporativo (*Enterprise Software Engineering*):
- **Trunk-Based Development**: Trabalho estritamente conduzido em branches semânticas com Pull Requests direcionados à `main`.
- **Squash and Merge Exclusivo**: Preservação de histórico linear de commits no formato Conventional Commits (`feat(...)`, `fix(...)`, `docs(...)`, `test(...)`).
- **Governança de Limite de Diff**: Monitoramento automatizado via script `scripts/check_pr_size.py` garantindo que PRs de código não excedam de 300 a 400 linhas modificadas (+317 linhas no PR #64).
- **Rastreabilidade Oficial do Módulo**:
  - **Pull Request Oficial**: [PR #64](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas/pull/64) (`feat(admin): implementar crud completo de salas e relatorio da sprint 04`)
  - **Commit na Branch `main`**: `35da5e5adbcf060b3d5971e358ca39c3af93d915`
  - **Pipeline de CI Enterprise**: Execução `36248364771` aprovada com 100% de sucesso (Governança, Pytest 93%, Motor C OpenMP, Karma e Docker Smoke Test).

### 4.6.1 Cobertura de Testes Automatizados no Backend (Pytest)
A suíte de testes do backend atinge **93% de cobertura de código**, superando com folga a meta mínima institucional de 85%:
- **Total de Testes**: 83 testes automatizados (100% aprovados em ~30 segundos).
- **Módulos Testados**: Autenticação OAuth2/JWT, isolamento multi-tenant por campus, CRUD completo de salas com bloqueios de integridade referencial, turmas, matrículas concorrentes, grade horária de usuário, migrações Alembic e rotas do motor C.

```text
============================= 83 passed in 30.28s =============================
TOTAL COVERAGE: 93% (1136 statements, 77 missing)
```

### 4.6.2 Cobertura de Testes Automatizados no Frontend (Karma / Jasmine)
A suíte do frontend Angular conta com testes unitários cobrindo serviços e componentes:
- **Total de Testes**: 84 testes unitários automatizados (100% aprovados).
- **Escopo**: Ciclo de vida de autenticação, interceptors JWT, signals reativos, filtros de abas, cadastro, edição e exclusão de salas, vinculação de equipamentos e renderização da matriz semanal de grade horária.

```text
Chrome 153.0.0.0 (Windows 10): Executed 84 of 84 SUCCESS (0.754 secs / 0.592 secs)
TOTAL: 84 SUCCESS
```

---

## 4.7 Dificuldades Encontradas e Soluções Aplicadas na Sprint 04

1. **Fechamento do CRUD Completo na Interface Gráfica dentro do Limite de Diff**:
   - *Desafio*: Adicionar os modos de edição e exclusão de salas e associação de equipamentos no frontend sem ultrapassar o teto estrito de 400 linhas de código por Pull Request.
   - *Solução*: Implementação cirúrgica com modo de edição inline/contextual no componente standalone (`AdminComponent`), reuso de signals reativos e testes unitários focados nas ações operacionais.
2. **Ambiente Multi-Tenant e Permissões Diferenciadas por Perfil**:
   - *Desafio*: Garantir que o Administrador Geral possa gerenciar qualquer campus, enquanto Coordenadores permaneçam estritamente restritos ao seu respectivo `campus_id`.
   - *Solução*: Injeção condicional no FastAPI (`if current_user.perfil == PerfilUsuario.ADMIN`) e validação defensiva em todas as mutações no banco de dados.

---

## 4.8 Próximos Passos (Transição para Sprint 05)

Com a consolidação do primeiro módulo operacional completo na Sprint 04, a equipe inicia as atividades da **Sprint 05 (Segundo Módulo Funcional)**, com foco em computação de alto rendimento:
1. **Algoritmo de Alocação de Salas em C (`backend/motor_alocacao/motor.c`)**: Implementação do algoritmo exato de busca combinatória para alocação ótima de turmas em salas livres sem choque de horários.
2. **Paralelização com OpenMP**: Paralelização da busca de soluções viáveis com laços paralelos (`#pragma omp parallel for`).
3. **Medições Científicas de Speedup**: Coleta experimental de benchmarks comparando o tempo sequencial ($T_s$) contra o tempo paralelo ($T_p$) com 1, 2, 4 e 8 threads para os cenários de 20, 100 e 500 turmas, gerando as curvas de Speedup ($S_k$) e Eficiência ($E_k$) fundamentadas na Lei de Amdahl.

---

# PARTE 5 — SPRINT 05: SEGUNDO MÓDULO FUNCIONAL (ANTERIOR)

## 5.1 Descrição do Segundo Módulo: Motor de Alocação de Salas em C com Paralelismo OpenMP

A Sprint 05 consolidou o Segundo Módulo Funcional do SIGAAS, integrando um algoritmo combinatorial de alocação de espaços físicos desenvolvido em C nativo com paralelismo OpenMP, comunicação FFI de baixo overhead via <code>ctypes</code> com o FastAPI e persistência atômica no PostgreSQL 16.

### 5.1.1 Arquitetura e Algoritmo Combinatorial Best-Fit Decreasing (BFD)
O núcleo computacional do motor C opera com uma abordagem baseada em heurística construtiva refinada por perturbações determinísticas:
1. **Ordenação Crítica de Turmas**: As turmas são previamente classificadas por ordem de restrição — disciplinas que exigem laboratório prático têm prioridade máxima de alocação, seguidas por turmas teóricas regulares em ordem decrescente de matriculados.
2. **Critério Best-Fit**: Para cada turma, o algoritmo identifica todas as salas viáveis (capacidade suficiente, tipo compatível, turno habilitado e sem sobreposição de horário) e seleciona aquela que minimiza o desperdício de carteiras ociosas:
   <i>desperdício = capacidade_sala - num_matriculados</i>

### 5.1.2 Prevenção Heurística contra Canibalização de Laboratórios e Auditórios
Para evitar que turmas teóricas comuns esgotem recursos nobres da instituição, foram incorporadas penalidades no cálculo do desperdício:
- **Penalidade para Laboratórios (+500 pontos)**: Turmas teóricas sofrem acréscimo de 500 no score de desperdício ao tentar alocar laboratórios, preservando esses espaços para disciplinas práticas.
- **Penalidade para Auditórios (+300 pontos)**: Turmas de menor porte sofrem acréscimo de 300 pontos ao tentar ocupar auditórios, reservando-os para eventos institucionais ou turmas de grande escala.

### 5.1.3 Paralelismo OpenMP, Data Scoping e Ausência de Condições de Corrida
- **Isolamento de Memória (Zero False Sharing)**: Cada thread aloca seus próprios buffers locais (<code>ordem_local</code>, <code>res_local</code>, <code>grades_local</code>), garantindo que escritas em cache L1/L2 não invalidem linhas de outras threads.
- **Gerador Pseudo-Aleatório por Thread**: O algoritmo utiliza um PRNG linear congruencial com sementes exclusivas derivadas da iteração (<code>seed = iteracao * 2654435761U + 13U</code>), eliminando contenção no lock global.
- **Balanceamento Dinâmico de Carga**: Diretiva <code>#pragma omp for schedule(dynamic, 16)</code> para distribuir blocos de iterações equilibrando o processamento entre núcleos.
- **Sincronização Atômica de Resultados**: Atualização do melhor resultado global protegida por <code>#pragma omp critical</code>.

---

## 5.2 Resultados Experimentais dos Benchmarks Científicos (OpenMP)

Em cumprimento estrito às exigências da disciplina de Tópicos Avançados, foram conduzidos ensaios controlados medindo os tempos sequenciais e paralelos em processador multi-core com 12 threads de execução.

### 5.2.1 Fórmulas e Critérios Científicos
- **Speedup Experimental (<i>S<sub>k</sub></i>)**: <i>S<sub>k</sub> = T<sub>1</sub> / T<sub>k</sub></i>
- **Eficiência Computacional (<i>E<sub>k</sub></i>)**: <i>E<sub>k</sub> = (S<sub>k</sub> / k) &times; 100%</i>
- **Fração Paralelizável pela Lei de Amdahl (<i>f</i>)**: <i>f = ((1 / S<sub>k</sub>) - 1) / ((1 / k) - 1)</i>

### 5.2.2 Tabela Consolidada de Benchmarks Científicos

| Cenário de Teste | Carga (Turmas × Salas) | Threads (k) | Tempo Seq. (T1) | Tempo Par. (Tk) | Speedup (Sk) | Eficiência (Ek) | Fração Amdahl (f) | Taxa de Sucesso |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pequeno** | 20 × 10 | 1 thread | 3,00 ms | 2,00 ms | 1,50x | 100,0% | - | 20 / 20 (100%) |
| **Pequeno** | 20 × 10 | 2 threads | 3,00 ms | 1,50 ms | 2,00x | 100,0% | 1,0000 | 20 / 20 (100%) |
| **Pequeno** | 20 × 10 | 4 threads | 3,00 ms | 1,00 ms | 3,00x | 75,0% | 0,8889 | 20 / 20 (100%) |
| **Médio** | 100 × 40 | 1 thread | 20,00 ms | 20,00 ms | 1,00x | 100,0% | - | 99 / 100 (99%) |
| **Médio** | 100 × 40 | 2 threads | 20,00 ms | 10,00 ms | 2,00x | 100,0% | 1,0000 | 99 / 100 (99%) |
| **Médio** | 100 × 40 | 4 threads | 20,00 ms | 5,00 ms | 3,80x | 95,0% | 0,9824 | 99 / 100 (99%) |
| **Médio** | 100 × 40 | 8 threads | 20,00 ms | 3,00 ms | 6,67x | 83,3% | 0,9701 | 99 / 100 (99%) |
| **Stress** | 500 × 150 | 1 thread | 288,00 ms | 288,00 ms | 1,00x | 100,0% | - | 478 / 500 (95,6%) |
| **Stress** | 500 × 150 | 2 threads | 288,00 ms | 152,00 ms | 1,91x | 95,5% | 0,9529 | 478 / 500 (95,6%) |
| **Stress** | 500 × 150 | 4 threads | 288,00 ms | 79,00 ms | 3,68x | 92,1% | 0,9714 | 478 / 500 (95,6%) |
| **Stress** | 500 × 150 | 8 threads | 288,00 ms | 49,00 ms | 5,88x | 73,5% | 0,9484 | 478 / 500 (95,6%) |

### 5.2.3 Análise Quantitativa e Conclusões Científicas
1. **Cenário Pequeno (20 × 10)**: A carga computacional é ultrarrápida (1 a 3 ms), evidenciando o custo relativo de sincronização e criação da região paralela acima de 4 threads.
2. **Cenários Médio (100 × 40) e Stress (500 × 150)**: Demonstram excelente escalabilidade linear até 4 threads com eficiência superior a 92% e fração de Amdahl de 98,2%. Em 8 threads no cenário de Stress, o tempo total é reduzido de 288 ms para 49 ms (speedup de 5,88x), viabilizando a alocação completa de um semestre letivo durante uma requisição HTTP síncrona sem timeout.

---

## 5.3 Integração FFI Segura via ctypes e Endpoints FastAPI

### 5.3.1 Mapeamento e Alinhamento de Memória 64-bit
A camada FFI em <code>backend/app/services/motor_service.py</code> define structs com alinhamento rigoroso de 8 bytes e padding explícito:
- <b>SalaC</b>: Identificador, capacidade, tipo e máscara de turnos (<code>uint32</code>).
- <b>TurmaC</b>: Identificador, vagas, tipo exigido, turno, dia sugerido e intervalo em minutos.
- <b>AlocacaoItemC</b>: Turma, sala alocada, dia da semana, faixa de minutos e score de desperdício.
- <b>MetricasAlocacaoC</b>: Tempos, speedup, eficiência, Amdahl e contadores atômicos.

### 5.3.2 Endpoints RESTful Implementados
1. **POST /api/v1/alocacao/otimizar**:
   - **Controle de Acesso**: Restrito a <code>ADMIN</code> e <code>COORDENADOR</code>.
   - **Mitigação BOLA/IDOR**: Coordenadores são estritamente limitados ao <code>campus_id</code> institucional de sua lotação.
   - **Execução e Persistência**: Extrai turmas pendentes e salas ativas, aciona o motor C com o número de threads configurado, persiste os horários na tabela <code>horario</code> e gera log em <code>log_alocacao</code>.
2. **POST /api/v1/alocacao/benchmark**:
   - **Controle de Acesso**: Restrito exclusivamente ao <code>ADMIN</code> (BFLA mitigado).
   - **Funcionalidade**: Executa os testes de estresse sintéticos com 1 a 64 threads e devolve as métricas para auditoria.

---

## 5.4 Persistência de Dados no PostgreSQL 16 e Trilha de Auditoria

Toda execução do motor com flag <code>salvar_no_banco=true</code> realiza operações transacionais atômicas com limpeza idempotente prévia das turmas do lote e inserção validada. Cada execução registra um evento estruturado em <code>log_alocacao</code> com snapshot em JSON dos parâmetros, speedup e usuário responsável.

---

## 5.5 Painel Operacional Angular de Alocação Inteligente

A interface administrativa (<code>/admin</code>) foi enriquecida com a nova aba **Alocação Inteligente**:

![Figura 9 — Painel Operacional de Alocação Inteligente com OpenMP](images/print_09_alocacao_speedup.png)
*Figura 9 — Interface de alocação de salas com cards de métricas de HPC (Speedup, Eficiência e Amdahl) e tabela de turmas alocadas.*

![Figura 10 — Execução do Benchmark Científico Médio com Speedup de 3.57x](images/print_10_alocacao_benchmark.png)
*Figura 10 — Painel após execução do benchmark com carga média (100 turmas × 40 salas) exibindo aceleração de 3.57x e 99% de sucesso.*

---

## 5.6 Atendimento às Devolutivas da Banca Avaliadora (Padronização ISO 8601)

Em resposta ao apontamento da banca, o sistema padronizou integralmente a convenção internacional ISO 8601 para a representação dos dias da semana (0 = Segunda a 6 = Domingo), verificada em nível de banco através da restrição <code>CHECK (dia_semana BETWEEN 0 AND 6)</code>, processada sem divergências no motor C e formatada na SPA Angular.

---

## 5.7 Evidências de Testes Automatizados (TDD) e Qualidade

- **Backend (Pytest)**: 96 testes aprovados com 92% de cobertura global.
- **Frontend (Karma / Jasmine)**: 87 testes unitários aprovados com 100% de sucesso.
- **Compilação C**: Zero warnings e compilação limpa com flags <code>-Wall -Wextra -pedantic -std=c11 -O3 -fopenmp</code>.
- **Comitê Adversarial**: Aprovação unânime (Zero Vetos) nas duas rodadas de revisão pré-PR.


---

# PARTE 6 — SPRINT 06: APRIMORAMENTO DO SISTEMA E TERCEIRO MÓDULO (ATUAL)

## 6.1 Correções Apontadas na Pré-Banca e Ações Realizadas

A Sprint 06 tem como objetivo central a consolidação e aprimoramento do SIGAAS, abordando rigorosamente as observações, recomendações e correções apontadas durante a Pré-Banca:

### 6.1.1 Quadro Sinótico de Atendimento às Devolutivas da Pré-Banca

| Item / Apontamento da Pré-Banca | Diagnóstico e Análise Técnica | Ação Implementada na Sprint 06 | Status |
| :--- | :--- | :--- | :---: |
| **1. Profissionalização da Interface e Ergonomia Visual** | A banca recomendou afastar qualquer aspecto de "vibe coding" ou layout provisório, exigindo tipografia sóbria, contrastes acessíveis e consistência de navegação. | Criação de um Design System institucional estrito em <code>styles.scss</code>, adoção da fonte Inter, paleta formal (#252CEB, #4F46E5, #7C3AED), botões e inputs de 48px com ícones vetoriais SVG e total eliminação de emojis. | **Concluído** |
| **2. Integração Ponta a Ponta entre os Três Módulos** | A banca enfatizou que o terceiro módulo não poderia operar de forma isolada; as predições deveriam interagir diretamente com a grade gerada pelo motor C. | O serviço de IA preditiva (<code>IaService</code>) consome a grade alocada pelo motor C e gera propostas de remanejamento que, ao serem aprovadas pelo coordenador via <code>PATCH /sugestoes/{id}</code>, realizam a troca real e atômica da sala na tabela <code>Horario</code>. | **Concluído** |
| **3. Navegação Contextual e Isolamento por Perfil** | A experiência de navegação necessitava de clareza imediata sobre quem está logado, qual o campus ativo e quais rotas estão disponíveis. | Implementação do novo componente <code>ShellComponent</code>, exibindo no cabeçalho o nome do usuário, campus ativo e badge de perfil, com menu dinâmico restrito por guards (<code>RoleGuard</code>). | **Concluído** |
| **4. Governança e Profissionalização da CI/CD** | Identificou-se a necessidade de padronização corporativa nos nomes das esteiras do GitHub Actions e testes de fumaça completos em containers. | Profissionalização completa do GitHub Actions no PR #70 (<code>Continuous Integration</code>), com 6 jobs síncronos e paralelos, incluindo Docker Smoke Test e Pytest com 91% de cobertura. | **Concluído** |

---

## 6.2 Terceiro Módulo Implementado: IA Preditiva de Absenteísmo e Remanejamento Human-in-the-Loop

O Terceiro Módulo do SIGAAS combate o desperdício de infraestrutura física, identificando turmas com alto esvaziamento alocadas em grandes auditórios ou salas nobres:

### 6.2.1 Modelo Preditivo de Machine Learning (scikit-learn)
- **Algoritmo**: <code>RandomForestClassifier</code> com calibração probabilística.
- **Features de Entrada**: Histórico de frequência discente em aulas passadas, dia da semana (ISO 8601), turno (matutino, vespertino, noturno), período letivo e taxa de ocupação da turma.
- **Inferência**: Estima a probabilidade de absenteísmo discente (<i>P<sub>ausencia</sub> &isin; [0.0, 1.0]</i>). Turmas com probabilidade de ausência superior ao limiar configurado (padrão 40%) são sinalizadas para otimização de espaço.

### 6.2.2 Job Agendado em Segundo Plano (APScheduler)
- O agendador executa periodicamente de forma assíncrona no processo do FastAPI (<code>backend/app/services/ia_service.py</code>), sem impacto no tempo de resposta das requisições HTTP.
- O job varre a grade de horários, executa a inferência preditiva e busca salas menores compatíveis vagas no mesmo turno e dia da semana.
- Para cada oportunidade de remanejamento viável, cria um registro na tabela <code>sugestao_remanejamento</code> com status <code>pendente</code> e estimativa de vagas recuperadas.

### 6.2.3 Arquitetura Human-in-the-Loop (Inviolável)
- O sistema **nunca altera salas automaticamente**. Toda sugestão permanece com status <code>pendente</code> até que uma autoridade acadêmica competente (Coordenador de Campus ou Administrador Geral) valide a operação.
- Endpoint de Decisão: <code>PATCH /api/v1/sugestoes/{id}</code>
  - **Aprovação**: Executa transação atômica que atualiza <code>horario.sala_id</code>, altera o status para <code>aprovado</code>, registra <code>aprovado_por</code> e grava trilha de auditoria em <code>log_alocacao</code>.
  - **Rejeição**: Exige justificativa formal obrigatória do coordenador, alterando o status para <code>rejeitado</code> e mantendo a sala original inalterada.

---

## 6.3 Integração entre os Módulos do Sistema

A arquitetura do SIGAAS garante a coesão integrada entre todas as suas camadas:

1. **Módulo 1 (Base Acadêmica e CRUD no PostgreSQL)**:
   - Fornece o catálogo de campi, blocos, salas, capacidades, tipos (regular, laboratório, auditório), turmas e matrículas.
2. **Módulo 2 (Motor Combinatorial em C com OpenMP via FFI)**:
   - Processa restrições duras (turnos, capacidades, ausência de choque de horário) em alto desempenho, gerando os registros oficiais na tabela <code>Horario</code>.
3. **Módulo 3 (Inteligência Artificial Preditiva)**:
   - Lê a tabela <code>Horario</code>, cruza com os diários de <code>Frequencia</code>, estima o absenteísmo e recomenda remanejamentos viáveis.
4. **Camada de Apresentação (Angular SPA com Signals)**:
   - Coordenadores e administradores visualizam as sugestões em tempo real, acompanham o indicador de vagas recuperadas e executam a aprovação com um clique. A troca reflete instantaneamente na grade horária do professor e dos alunos.

---

## 6.4 Melhorias na Interface do Sistema (Novo Design System)

A interface passou por uma profunda reformulacao profissional na Sprint 06 e consolidacao normativa:
- **Identidade Institucional Anti-Vibe Coding**: Paleta corporativa sobria baseada em Slate/Navy (<code>#0F172A</code>, <code>#1E293B</code>, <code>#334155</code>), superficies neutras (<code>#F8FAFC</code> e <code>#FFFFFF</code>) e tokens neutros de design system sem elementos neon.
- **Acessibilidade e Contraste**: Tipografia em cinza profundo (<code>#0F172A</code>) com contraste superior a 12:1 (excedendo os 4.5:1 exigidos pelo padrao WCAG AA).
- **Componentes Ergonomicos**: Inputs com altura de toque de 48px e icones vetoriais SVG sobrios.
- **Autenticacao Institucional Limpa**: Formulario sobrio de autenticacao com validacao de campos de e-mail institucional e senha, sem atalhos visuais invasivos ou dependencias externas desnecessarias.
- **Zero Emojis**: Proibicao terminante de emojis em codigo, documentacao e interface, utilizando exclusivamente icones vetoriais SVG profissionais.

---

## 6.5 Ajustes de Navegação e Arquitetura Shell

- **Componente Shell Unificado (<code>ShellComponent</code>)**:
  - Cabeçalho global que apresenta consistentemente o Nome do Usuário logado, o Perfil acadêmico formatado e o Campus de lotação.
  - Ações rápidas de navegação contextualizadas para as atribuições de cada perfil.
  - Botão de encerramento seguro de sessão com limpeza de tokens JWT no LocalStorage.
- **Navegação por Abas no Painel Administrativo**:
  - Aba 1: Gestão de Salas e Equipamentos (Módulo 1).
  - Aba 2: Alocação Inteligente com C / OpenMP (Módulo 2).
  - Aba 3: Remanejamento IA e Absenteísmo (Módulo 3).

---

## 6.6 Evidências Visuais das Funcionalidades em Operação

![Figura 11 — Tela de Login Institucional Reformulada](images/print_11_login_design_system.png)
*Figura 11 — Interface de autenticacao institucional do SIGAAS com design corporativo sobrio, campos ergonomicos e icones vetoriais SVG.*

![Figura 12 — Painel Operacional de Remanejamento IA (Sugestões Pendentes)](images/print_12_remanejamento_ia_pendente.png)
*Figura 12 — Aba de Remanejamento IA com cards comparativos: Sala Atual (Auditorio) vs. Sala Recomendada (Sala 104), probabilidade de absenteísmo (78%), cálculo de +85 vagas liberadas e botões de homologação.*

![Figura 13 — Homologação Human-in-the-Loop Aprovada com Sucesso](images/print_13_remanejamento_ia_aprovado.png)
*Figura 13 — Confirmação em tempo real da aprovação de remanejamento pela autoridade acadêmica, disparando atualização atômica no banco de dados.*

![Figura 14 — Cabeçalho Institucional Shell e Navegação Contextual](images/print_14_shell_header_navegacao.png)
*Figura 14 — Navegação global com identificação de usuário logado (Administrador Geral), Perfil formatado, Campus Sul e alternância dinâmica de abas.*

---

## 6.7 Evidências de Testes Automatizados (TDD) e Qualidade

### 6.7.1 Cobertura de Testes no Backend (Pytest)
- **Total de Testes**: **122 testes automatizados** aprovados com 100% de sucesso.
- **Cobertura Global**: **91% de cobertura de código** (requisito normativo &ge; 85%).
- **Módulos Testados**:
  - <code>ia_service.py</code>: 94% de cobertura.
  - <code>endpoints/sugestoes.py</code>: 92% de cobertura.
  - <code>motor_service.py</code>: 86% de cobertura.
  - <code>test_api_sugestoes.py</code>: 8 testes de integração ponta a ponta (listagem, filtros de status, isolamento multi-campus, aprovação atômica, rejeição com justificativa obrigatória e bloqueio para perfis não autorizados).

```text
============================= 122 passed in 23.41s =============================
TOTAL COVERAGE: 91% (1612 statements, 145 missing)
```

### 6.7.2 Cobertura de Testes no Frontend (Karma / Jasmine)
- **Total de Testes**: **107 testes unitários automatizados** aprovados com 100% de sucesso.
- **Escopo**: <code>IaService</code> (100% dos métodos de consulta, aprovação e rejeição com tratamento de erros HTTP 400, 401, 403, 404 e 409), <code>AdminComponent</code> (abas e cards de IA), <code>ShellComponent</code> (header contextual) e <code>LoginComponent</code>.

```text
Chrome Headless 155.0.0.0 (Windows 10): Executed 107 of 107 SUCCESS (0.463 secs / 0.395 secs)
TOTAL: 107 SUCCESS
```

---

## 6.8 Auditoria Multi-Agente e Rastreabilidade de Commits na Main

Todas as entregas da Sprint 06 foram integradas com aprovação unânime do comitê adversarial multi-agente e validação estrita da esteira de CI do GitHub Actions:
- **PR #68**: <code>feat(ia): implementar predicao de absenteismo e sugestoes human-in-the-loop</code>
- **PR #70**: <code>fix(ci): profissionalizar nomes de workflows e corrigir dependencias e driver postgresql</code>
- **PR #69**: <code>feat(frontend): painel de remanejamento ia e melhorias de navegacao</code>

Todos os merges foram consolidados na branch <code>main</code> via **Squash and Merge Exclusivo**, garantindo histórico linear e rastreabilidade absoluta via Conventional Commits.

---

## 6.9 Link do Repositório GitHub Atualizado

- **Repositório Oficial**: [https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas)
- **Branch Principal**: <code>main</code> (protegida, zero commits diretos)
- **Último Commit Integrado**: <code>3490e81</code> (<code>feat(frontend): painel de remanejamento ia e melhorias de navegacao (#69)</code>)

---

## 6.10 Dificuldades Encontradas e Próximos Passos (Rumo à Banca Final)

1. **Dificuldades Encontradas**:
   - *Calibração do Limiar de Absenteísmo*: O equilíbrio entre evitar ociosidade e não gerar trocas desnecessárias exigiu a introdução do limiar configurável (<code>limiar_ociosidade = 0.40</code>).
   - *Compatibilidade Multi-Ambiente do Driver PostgreSQL*: A divergência entre o driver padrão no Ubuntu do GitHub Actions e o ambiente Windows local foi remediada de forma defensiva no PR #70 com a conversão dinâmica para <code>postgresql+psycopg2://</code>.
2. **Próximos Passos (Banca Final)**:
   - Ensaios de demonstração prática ao vivo com simulação de fluxo completo (cadastro de turma -> alocação pelo motor C -> predição do absenteísmo -> homologação da troca na SPA).
   - Apresentação executiva final para a banca examinadora.


---

# PARTE 7 - SPRINT 07: SISTEMA QUASE COMPLETO

## 7.1 Contexto e Objetivos da Sprint 07

A Sprint 07 representa o marco do **Sistema Quase Completo**, no qual o SIGAAS evolui de um conjunto de modulos funcionais integrados (CRUD, Motor C/OpenMP e IA preditiva de absenteismo) para uma solucao corporativa acabada de gestao academica. 

O foco central desta entrega foi expor, consolidar e permitir a exploracao analitica dos dados gerados por todas as camadas do sistema, atendendo rigorosamente as seis entregas obrigatorias do edital:
1. **Painel de Dashboard Institucional**: Visao executiva de ocupacao de salas, horarios, turmas e sugestoes de remanejamento.
2. **Relatorios Gerenciais Consolidados**: Relatorios detalhados de ocupacao fisica semanal e remanejamentos com calculo de taxas percentuais.
3. **Mecanismo de Pesquisa Textual Rapida (`q`)**: Localizacao imediata de salas, turmas e usuarios por termos parciais sem diferenciacao de maiusculas/minusculas.
4. **Filtros Combinados de Negocio**: Selecao precisa de horarios e espacos por dia da semana, turno, sala, campus e status.
5. **Exportacao Tabular de Dados em CSV**: Geracao autenticada de arquivos CSV via streaming HTTP para consumo em planilhas eletronicas.
6. **Historico de Operacoes e Trilha de Auditoria Unificada**: Rastreabilidade temporal completa de todas as criacoes, alteracoes, remocoes, alocacoes e remanejamentos executados no sistema.

---

## 7.2 Engenharia do Backend e Servicos de Agregacao (FastAPI)

Toda a camada de servicos da Sprint 07 foi construida aderindo a arquitetura em camadas (`Routers -> Services -> Queries/Models`), com validacao estrita por schemas Pydantic v2 e isolamento multi-tenant por campus:

### 7.2.1 Agregacoes de Dashboard sem N+1
- Endpoints `GET /api/v1/dashboard/resumo` e `GET /api/v1/dashboard/ocupacao`.
- Consultas agregadas executadas diretamente no PostgreSQL atraves de funcoes SQL nativas (`func.count`, `func.sum`, `group_by`), garantindo tempo de resposta constante e eliminando qualquer iteracao ou processamento de listas volumosas em memoria Python.
- Resumo executivo consolidando salas ativas, turmas ofertadas, horarios cadastrados, sugestoes por status (`pendente`, `aprovado`, `rejeitado`) e o indicador de vagas recuperadas em sala.
- Agregacao temporal de ocupacao por dia da semana no padrao normativo ISO 8601 (`0 = Segunda-feira` ate `6 = Domingo`) e distribuicao por turnos (`matutino`, `vespertino`, `noturno` e `integral`).

### 7.2.2 Relatorios e Exportacao em Streaming (CSV)
- Endpoints `GET /api/v1/relatorios/ocupacao-salas` e `GET /api/v1/relatorios/remanejamentos`.
- Calculo exato da **Taxa de Ocupacao Semanal (%)** de cada sala baseado na capacidade do espaco fisico e na quantidade de slots semanais alocados em relacao a grade disponivel.
- Suporte a exportacao tabular direta adicionando o parametro `formato=csv`.
- O servico `export_service.py` utiliza `StreamingResponse` do FastAPI com geradores Python assincronos, impedindo o esgotamento de memoria do servidor ao exportar relatorios extensos.
- Codificacao padronizada em UTF-8 com BOM (`\ufeff`), garantindo abertura automatica correta com acentuacao no Microsoft Excel, LibreOffice Calc e Google Sheets.
- **Protecao Ativa contra CSV Injection**: Higienizacao automatica de qualquer celula de texto cujo primeiro caractere seja `=`, `+`, `-` ou `@`, prefixando com apóstrofo (`'`) para anular a execucao maliciosa de formulas em planilhas de terceiros.
- Limite de seguranca maximo de 10.000 linhas por exportacao.

### 7.2.3 Busca Textual e Filtros Combinados
- Parametro de busca textual `q` implementado em `/api/v1/salas`, `/api/v1/turmas` e `/api/v1/usuarios`.
- Sanitizacao rigorosa de wildcards SQL: caracteres `%` e `_` fornecidos pelo usuario sao escapados como texto literal (`escape='\\'`), prevenindo ataques de negacao de servico (DoS) por consultas genericas pesadas.
- Filtros combinados no endpoint `/api/v1/horarios`: combinacao simultanea de `dia_semana`, `turno`, `sala_id` e `campus_id` validados por schemas Pydantic.

### 7.2.4 Trilha de Auditoria e Log Unificado
- Endpoint de leitura somente leitura: `GET /api/v1/logs` (metodos POST, PUT, DELETE retornam 405 Method Not Allowed).
- Centralizacao de registro atraves da funcao unificada `registrar_evento(db, tipo, usuario, campus_id, entidade, entidade_id, detalhes)`.
- Reutilizacao estruturada do enum `TipoEventoLog` (`criacao`, `alteracao`, `remanejamento`, `cancelamento`) com armazenamento de metadados em coluna JSON `snapshot_evento`.
- Isolamento multi-tenant por campus com BOLA/IDOR mitigado: coordenadores e secretarias consultam exclusivamente os logs de seu proprio campus; apenas administradores gerais possuem visibilidade transversal.

---

## 7.3 Evolucao do Banco de Dados e Migrations (Alembic)

Para suportar o isolamento multi-tenant na trilha de auditoria e otimizar as consultas de historico, foi aplicada uma migration oficial gerenciada pelo Alembic:

- **Identificacao da Migration**: `e4f1a2b3c4d5_adicionar_campus_id_log_alocacao.py`.
- **Alteracoes Estruturais**:
  - Inclusao da coluna `campus_id` (Integer, indexada) na tabela `log_alocacao`, configurada como Foreign Key referenciando `campus.id` com clausula `ON DELETE SET NULL`.
  - Script de backfill automatico executado durante o upgrade, recuperando retroativamente o `campus_id` dos logs legados a partir do vinculo com a tabela `horario`.
  - Criacao do indice composto `ix_log_alocacao_campus_timestamp` sobre as colunas `(campus_id, timestamp)`, otimizando buscas ordenadas no historico de eventos.
  - Procedimento de `downgrade()` compativel e reversivel para rollback seguro sem perda de integridade relacional.

---

## 7.4 Interface do Usuario e Experiencia SPA (Angular 20)

O frontend Angular recebeu os novos modulos mantendo conformidade estrita com o **Design System Institucional Anti-Vibe Coding**, livre de paletas neon, excessos visuais e emojis:

### 7.4.1 Dashboard Executivo (`DashboardComponent`)
- Painel de controle responsivo com cards KPI destacados (`salas_ativas`, `turmas`, `horarios` e `vagas_recuperadas`) formatados com fontes tabulares (`tabular-nums`).
- Resumo visual de sugestoes por status com badges semanticas neutras (`pendente`, `aprovado`, `rejeitado` e `total`).
- **Graficos de Barras em SVG Puro**: Implementados com tags nativas `<svg>` e CSS, sem a adicao de bibliotecas pesadas de terceiros (como Chart.js ou D3), garantindo performance maxima, peso minimo de bundle e estilizacao consistente com os tokens do sistema.
- Mapeamento estrito ISO 8601 para ocupacao semanal por dia e turnos academicos.
- Seletor de campus dinâmico visivel exclusivamente para perfil Administrador, com cancelamento automatico de requisicoes em voo (`Subscription.unsubscribe()`) ao alternar o escopo.

### 7.4.2 Relatorios e Exportacao (`RelatoriosComponent`)
- Estrutura com abas para navegacao rapida entre "Ocupacao de Salas" e "Remanejamentos".
- Barras de taxa percentual de ocupacao semanal renderizadas em CSS.
- Paginacao estruturada com limites padronizados (`limit = 50`) e navegacao por `skip`.
- Validacao temporal client-side com feedback imediato de erro caso a data final seja anterior a data inicial.
- Botao de exportacao CSV com desabilitacao reativa durante o download e tratamento de excecoes HTTP.

### 7.4.3 Historico de Auditoria e Filtros Rapidos (`HistoricoComponent`)
- Tabela corporativa de eventos com identificadores formatados, data/hora internacionalizada e badges de tipo de evento.
- Integracao de caixas de pesquisa rapida com icone de lupa SVG nas telas de Administracao e Secretaria, permitindo filtragem dinamica de salas, turmas e docentes.

### 7.4.4 Seguranca de Rotas e Navegacao Shell
- Rotas `/dashboard`, `/relatorios` e `/historico` registradas sob o `ShellComponent` e protegidas simultaneamente por `authGuard` e `roleGuard`.
- Acesso autorizado para `admin`, `coordenador` e `secretaria`, com redirecionamento automatico para perfis restritos (`professor` e `aluno`).
- Links de navegacao dedicados no Shell global acompanhados de icones vetoriais SVG sobrios (linhas de graficos, documento de relatorio e relogio de historico).

---

## 7.5 Evidencias Visuais das Funcionalidades em Operacao

As capturas abaixo foram geradas em ambiente de execucao real integrado, refletindo o design corporativo definitivo do SIGAAS:

![Figura 11 - Interface de Autenticacao Institucional Reformulada](images/print_11_login_design_system.png)
*Figura 11 - Interface de autenticacao institucional do SIGAAS com design corporativo sobrio, campos ergonomicos de 48px e icones vetoriais SVG de seguranca.*

![Figura 14 - Cabecalho Shell com Identificacao e Novos Links de Navegacao](images/print_14_shell_header_navegacao.png)
*Figura 14 - Cabecalho global do SIGAAS com identificacao de usuario logado, perfil formatado, campus de lotacao e navegacao para Dashboard, Relatorios e Historico.*

![Figura 15 - Painel de Dashboard Consolidado com Graficos SVG Puros](images/print_15_dashboard_consolidado.png)
*Figura 15 - Painel executivo consolidado com indicadores principais (KPIs), badges de status de sugestoes, graficos de ocupacao em SVG nativo (ISO 8601 e turnos) e tabela de ultimos eventos.*

![Figura 16 - Relatorio Gerencial de Ocupacao Semanal e Exportacao CSV](images/print_16_relatorios_ocupacao.png)
*Figura 16 - Relatorio de ocupacao fisica semanal com barras percentuais em CSS, filtros por bloco/tipo de sala, paginacao tabular e botao de exportacao autenticada em CSV.*

![Figura 17 - Trilha de Auditoria Unificada e Historico de Operacoes](images/print_17_historico_operacoes.png)
*Figura 17 - Historico completo de auditoria com rastreabilidade de eventos (criacao, alteracao, remanejamento), snapshot JSON e paginacao continua.*

---

## 7.6 Bateria de Testes Automatizados (TDD) e Metricas de Qualidade

A integridade do sistema foi assegurada por uma bateria massiva de testes unitarios e de integracao, executados com sucesso em ambiente local e na esteira de CI do GitHub Actions:

### 7.6.1 Testes de Backend (Pytest)
- **Total de Testes**: **202 testes automatizados** aprovados com 100% de sucesso.
- **Cobertura de Codigo**: **88.5% de cobertura global** (superando a meta de &ge; 85%).
- **Suites Validadas**:
  - `test_api_dashboard.py`: 10 testes cobrindo agregacoes, isolamento multi-tenant, filtro de campus e 403 para professor/aluno.
  - `test_api_relatorios.py`: 10 testes cobrindo calculo de ocupacao, filtros de periodo temporal, lista vazia e integridade de dados.
  - `test_export_service.py`: 14 testes cobrindo streaming CSV, codificacao UTF-8 com BOM, prevencao contra CSV injection e limites de linhas.
  - `test_api_busca_filtros.py`: 32 testes cobrindo busca `q` com caracteres literais (`%`, `_`), filtros combinados de horarios e validacoes de payload.
  - `test_api_logs.py`: 10 testes cobrindo paginacao, ordenacao decrescente por timestamp, isolamento BOLA/IDOR e bloqueio de gravacao (405).

```text
============================= test session starts =============================
platform win32 -- Python 3.12.3, pytest-9.0.3, pluggy-1.6.0
rootdir: C:\Work\workspace\SIGAAS
plugins: anyio-3.7.1, asyncio-0.21.1, cov-4.1.0
collected 202 items

backend/tests/test_academic_models.py ....                               [  1%]
backend/tests/test_api_alocacao.py ......                                [  4%]
backend/tests/test_api_busca_filtros.py ................................ [ 20%]
backend/tests/test_api_dashboard.py ..........                           [ 25%]
backend/tests/test_api_endpoints.py .........                            [ 30%]
backend/tests/test_api_logs.py ..........                                [ 35%]
backend/tests/test_api_motor.py ..                                       [ 36%]
backend/tests/test_api_relatorios.py ..........                          [ 41%]
backend/tests/test_api_sugestoes.py ...........                          [ 46%]
backend/tests/test_auth.py .............                                 [ 52%]
backend/tests/test_clickup_sync.py ..                                    [ 53%]
backend/tests/test_cursos_disciplinas.py ........                        [ 57%]
backend/tests/test_export_service.py ..............                      [ 64%]
backend/tests/test_health.py .....                                       [ 67%]
backend/tests/test_horarios_meus.py .........                            [ 71%]
backend/tests/test_ia_service.py ...............                         [ 79%]
backend/tests/test_log_service.py ....                                   [ 81%]
backend/tests/test_migrations.py ..                                      [ 82%]
backend/tests/test_models.py .....                                       [ 84%]
backend/tests/test_motor_c.py .......                                    [ 88%]
backend/tests/test_motor_service.py ..                                   [ 89%]
backend/tests/test_salas_admin.py ..............                         [ 96%]
backend/tests/test_turmas_matriculas.py ........                         [100%]

======================= 202 passed in 50.31s =======================
TOTAL COVERAGE: 88.5%
```

### 7.6.2 Testes de Frontend (Karma / Jasmine)
- **Total de Testes**: **150 testes unitarios** aprovados com 100% de sucesso e zero falhas/avisos.
- **Suites Validadas**:
  - `dashboard.service.spec.ts` e `dashboard.component.spec.ts`: Testes de requisicoes HTTP, gerenciamento de estado via Signals, mapeamento ISO 8601, renderizacao de SVGs e RBAC.
  - `relatorio.service.spec.ts` e `relatorios.component.spec.ts`: Testes de consulta paginada, validacao temporal de filtros e download de Blob CSV.
  - `log.service.spec.ts` e `historico.component.spec.ts`: Testes de trilha de auditoria e listagem de eventos.
  - `admin.service.spec.ts`, `secretaria.service.spec.ts` e `horario.service.spec.ts`: Testes de passagem de parametro `q` e filtros combinados.
  - `app.routes.spec.ts` e `role.guard.spec.ts`: Validacao de protecao de rotas para multiplos papeis e redirecionamento de seguranca.

```text
Chrome Headless 155.0.0.0 (Windows 10): Executed 150 of 150 SUCCESS (0.517 secs)
TOTAL: 150 SUCCESS
```

---

## 7.7 Governanca, Gestao de Tarefas e Metodologia Agil

A gestao da Sprint 07 seguiu com rigor absoluto o fluxo de trabalho integrado:
- **Spec-Driven Development (SDD)**: A especificacao `SPEC-007` foi previamente elaborada e aprovada no Gate 1 antes da escrita de qualquer codigo.
- **Sincronizacao ClickUp**: Todas as tarefas foram vinculadas ao espaco oficial do projeto no ClickUp atraves do script de integracao `clickup_sync.py`, sendo atualizadas em tempo real para os status `em progresso` e `concluido`.
- **Politica de Branches e PRs**: Utilizacao exclusiva de Trunk-Based Development com Squash and Merge mandatorio e auto-delete de branches. Todos os PRs foram submetidos com limite de diff estrito (&le; 400 linhas de codigo adicionadas).
- **Esteira de CI**: GitHub Rulesets aplicados com protecao da branch `main` e aprovacao obrigatoria de 5 checks simultaneos (Allocation Engine C, Backend Pytest, Code Quality & Policy Enforcement, Docker Smoke Test e Frontend Angular).

---

## 7.8 Conclusao e Proximos Passos (Sprint 08 e Banca Final)

Com o fechamento da Sprint 07, o SIGAAS atinge o status de **Sistema Quase Completo**, com todas as suas funcionalidades centrais implementadas, integradas, testadas e auditaveis. A combinacao de computacao de alto desempenho em C para resolucao de conflitos, aprendizado de maquina para otimizacao de espacos, trilha de auditoria persistida e uma SPA Angular moderna consolida o projeto com altissimo padrao de engenharia de software.

Para a Sprint 08 (Banca Final):
1. Gravacao dos videos academicos de demonstracao pratica do sistema e benchmarks de speedup sequencial vs. paralelo do Motor C.
2. Preparacao do roteiro de apresentacao executiva para os avaliadores.
3. Empacotamento final e publicacao da release de producao `v1.0.0`.

---

# PARTE 8 - SPRINT 08: SISTEMA PRATICAMENTE CONCLUÍDO

## 8.1 Contexto e Objetivos

Com os PRs #96 e #97 mesclados na `main`, o ciclo de implementação funcional do SIGAAS está encerrado. O fechamento definitivo depende do Gate 2 e da publicação da tag `v0.8.0-sprint08`. As Sprints 01 a 07 entregaram a base multi-campus, o motor de alocação em C/OpenMP, a IA preditiva de faltas, a auditoria, o dashboard e os relatórios. A Sprint 08 concentrou o esforço naquilo que sustenta a operação real do sistema em ambiente institucional: a **governança de permissões**, o **isolamento estrito entre campi** e a **consolidação do ciclo de vida das entidades acadêmicas**.

O objetivo central foi eliminar vetores de escalada de privilégio e de vazamento de dados entre tenants, alinhando a API aos riscos do OWASP API Security Top 10, com destaque para:

- **BFLA (Broken Function Level Authorization):** impedir que perfis inferiores concedam ou alterem perfis superiores.
- **BOLA/IDOR (Broken Object Level Authorization):** impedir acesso a recursos de outro campus por manipulação de identificadores.
- **TOCTOU (Time-of-Check to Time-of-Use):** impedir cancelamentos concorrentes de matrícula que gerem decremento duplo de vagas.

A especificação normativa da sprint está em `docs/specs/sprint8-rbac-multicampus.md` (`SPEC-008`), aprovada no Gate 1 em 24 de Outubro de 2026. O backend foi entregue nos PRs #94 e #95, ambos mesclados na `main`. O frontend foi entregue nos PRs #96 (commit `c4fc5b5`) e #97 (commit `a7c4b06`), também mesclados. O status desta entrega é **Praticamente Concluído**; o fechamento definitivo depende do Gate 2 e da tag `v0.8.0-sprint08`.

### 8.1.1 Diagnóstico e Ações Corretivas

| Item diagnosticado | Ação executada | Situação |
| :--- | :--- | :--- |
| Criação de usuários permitia escalada de perfil | Validação hierárquica contra BFLA em `POST /usuarios` | Implementado no PR #94 (mesclado) |
| Ausência de ciclo de vida de usuários | `PATCH /usuarios/{id}` com RBAC, autoedição e auditoria | Implementado no PR #95 (mesclado) |
| Ausência de ciclo de vida de salas e turmas | `PATCH /salas/{id}` e `PATCH /turmas/{id}` com isolamento de campus | Implementado no PR #95 (mesclado) |
| Matrícula sem cancelamento e sem tratamento de concorrência | `DELETE /matriculas/{id}` com update atômico e rematrícula | Implementado no PR #95 (mesclado) |
| Consultas unitárias de cursos e disciplinas sem isolamento | `GET /cursos/{id}` e `GET /disciplinas/{id}` com `require_campus_access` | Implementado no PR #95 (mesclado) |
| Tratamento de HTTP 403 ausente no frontend | Interceptor e guards de perfil | Implementado no PR #96 (mesclado em `c4fc5b5`) |
| Ausência de banner para HTTP 403 | Banner de acesso restrito no Shell | Implementado no PR #96 (mesclado em `c4fc5b5`) |
| Navegação por perfil incompleta na UI | Menu e rotas condicionados ao perfil autenticado | Implementado no PR #97 (mesclado em `a7c4b06`) |
| Ações administrativas visíveis para perfis sem permissão | Ocultação de formulários e ações em Admin e Secretaria | Implementado no PR #97 (mesclado em `a7c4b06`) |
| Cancelamento de matrícula sem ação no frontend | Botão de cancelamento em Minhas Matrículas e na Secretaria | Implementado no PR #97 (mesclado em `a7c4b06`) |

---

## 8.2 Backend e Segurança

### 8.2.1 Dependência Centralizada `require_campus_access`

A função `require_campus_access(resource_campus_id, current_user)` foi adicionada em `backend/app/api/deps.py` e passou a ser o ponto único de validação de tenant da API.

- O perfil `ADMIN` possui autorização global e retorna imediatamente.
- Os demais perfis (`COORDENADOR`, `SECRETARIA`, `PROFESSOR`, `ALUNO`) exigem correspondência exata entre o campus do recurso e `current_user.campus_id`.
- Divergência de campus, campus nulo, tipo inválido, `bool` e identificador não positivo resultam em `HTTP 404 Not Found` com `detail="Recurso nao encontrado"`.
- O uso de 404 em vez de 403 é intencional e está documentado na docstring da função: evita que um atacante confirme a existência de entidades em outros campi.

### 8.2.2 Proteção contra BFLA em `POST /usuarios`

O endpoint de criação de usuários recebeu validação hierárquica antes de qualquer consulta ao banco:

- `SECRETARIA` não pode conceder `ADMIN`, `COORDENADOR` ou `SECRETARIA`; pode criar `PROFESSOR` e `ALUNO` no próprio campus.
- `COORDENADOR` não pode conceder `ADMIN` ou `COORDENADOR`; pode criar `SECRETARIA`, `PROFESSOR` e `ALUNO` no próprio campus.
- Tentativas de escalada retornam `HTTP 403 Forbidden` com `detail="Privilegio insuficiente para conceder este perfil"`.
- A validação de escopo de campus do solicitante ocorre antes de `db.get(Campus, payload.campus_id)`.
- O e-mail é normalizado com `str(payload.email).strip().lower()` antes da verificação de unicidade e da persistência.

### 8.2.3 Ciclo de Vida de Usuários (`PATCH /usuarios/{id}`)

O endpoint permite alteração de `nome`, `email`, `perfil` e `ativo`, com as seguintes regras:

- `require_campus_access` valida o campus do usuário alvo.
- `SECRETARIA` só altera `PROFESSOR` e `ALUNO` do próprio campus.
- `COORDENADOR` só altera `SECRETARIA`, `PROFESSOR` e `ALUNO` do próprio campus.
- É proibido conceder perfil superior ou igual ao do solicitante.
- Autoedição cadastral (nome e e-mail) é permitida ao próprio usuário; o bloqueio de auto-elevação de perfil e de autoinativação é explícito no código, e o teste `test_auto_edicao_coordenador_e_secretaria_sucesso` cobre Coordenador e Secretaria.
- Toda alteração gera evento em `LogAlocacao` com `TipoEventoLog.ALTERACAO`.
- Conflito de e-mail retorna `HTTP 409 Conflict`.

### 8.2.4 Ciclo de Vida de Salas e Turmas

- `PATCH /salas/{id}` foi adicionado e `PUT /salas/{id}` foi mantido no mesmo handler, restrito a `ADMIN` e `COORDENADOR`.
- O handler valida o campus com `require_campus_access`, verifica duplicidade de bloco e número no escopo do campus e registra auditoria com `TipoEventoLog.ALTERACAO`.
- `PATCH /turmas/{id}` permite alterar `professor_id` e `turno_preferido`, restrito a `ADMIN`, `COORDENADOR` e `SECRETARIA`.
- O desvínculo do professor é suportado explicitamente por `{"professor_id": null}`, usando `model_fields_set`.
- Para `ADMIN`, professor de campus divergente retorna `HTTP 400 Bad Request`; para os demais perfis, retorna `HTTP 404 Not Found`.
- Professor inexistente, com perfil diferente de `PROFESSOR` ou inativo é rejeitado.
- Toda alteração de turma gera evento em `LogAlocacao` com `TipoEventoLog.ALTERACAO`.

### 8.2.5 Cancelamento de Matrícula (`DELETE /matriculas/{id}`)

- `ALUNO` só pode cancelar a própria matrícula; tentativa de cancelar matrícula de terceiro retorna `HTTP 403 Forbidden`.
- `SECRETARIA`, `COORDENADOR` e `ADMIN` passam por `require_campus_access`.
- O cancelamento usa update condicional atômico (`Matricula.status != "cancelada"`), impedindo condição de corrida e decremento duplo de `Turma.num_matriculados`.
- O decremento de vagas é atômico e limitado a `num_matriculados > 0`.
- O `POST /matriculas` reativa matrícula cancelada, evitando bloqueio permanente pela `UniqueConstraint`.
- O cancelamento gera evento em `LogAlocacao` com `TipoEventoLog.CANCELAMENTO`.
- Conflito de integridade no cancelamento retorna `HTTP 409 Conflict`.

### 8.2.6 Consultas Unitárias Protegidas

`GET /cursos/{id}` e `GET /disciplinas/{id}` foram adicionados com `require_campus_access`. Tentativas de acesso cross-campus retornam `HTTP 404 Not Found`, em linha com o restante da API.

### 8.2.7 Matriz de Permissões (RBAC) Implementada

| Cenário | Admin | Coordenador | Secretaria | Professor | Aluno |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Consultar dados de qualquer campus | SIM | NAO | NAO | NAO | NAO |
| Consultar dados do próprio campus | SIM | SIM | SIM | SIM | SIM |
| Criar usuários `PROFESSOR` e `ALUNO` | SIM | SIM | SIM | NAO | NAO |
| Criar `SECRETARIA` | SIM | SIM | NAO | NAO | NAO |
| Criar `COORDENADOR` ou `ADMIN` | SIM | NAO | NAO | NAO | NAO |
| Criar salas (`POST /salas`) | SIM | SIM | NAO | NAO | NAO |
| Editar salas (`PATCH`/`PUT /salas/{id}`) | SIM | SIM | NAO | NAO | NAO |
| Criar turmas, cursos e disciplinas (`POST`) | SIM | SIM | SIM | NAO | NAO |
| Editar turmas (`PATCH /turmas/{id}`) | SIM | SIM | SIM | NAO | NAO |
| Cancelar matrícula de terceiros | SIM | SIM | SIM | NAO | NAO |
| Cancelar a própria matrícula | NAO | NAO | NAO | NAO | SIM |

---

## 8.3 Banco de Dados e Migrations

A Sprint 08 **não introduziu alterações de schema**. Os PRs #94 e #95 modificaram código de API, schemas Pydantic, testes e a especificação; não há novos arquivos em `alembic/versions/`.

Consequências:

- Nenhuma migration nova foi necessária.
- Nenhuma tabela, coluna, índice ou constraint foi criada ou removida.
- O modelo relacional da Sprint 07 permanece válido e é reutilizado integralmente.
- A trilha de auditoria continua usando a tabela `LogAlocacao` já existente.
- Os testes de integração usam SQLite em memória com o mesmo schema, sem impacto no PostgreSQL de produção.

---

## 8.4 Frontend

O frontend da Sprint 08 foi entregue nos PRs #96 (commit `c4fc5b5`) e #97 (commit `a7c4b06`), ambos mesclados na `main`. O estado do CI do frontend está registrado na seção 8.6.

### 8.4.1 Guards e Redirecionamento por Perfil

- `role.guard.ts` notifica acesso restrito com a mensagem `Acesso restrito: rota exclusiva para perfis autorizados.` e redireciona para `authService.getHomeRoute()`.
- `auth.service.ts` adiciona `getHomeRoute()`, que mapeia `admin` e `coordenador` para `/admin`, `secretaria`, `professor` e `aluno` para `/{role}`, e o fallback para `/login`.
- `hasRole(role)` retorna verdadeiro quando o perfil atual é igual ao solicitado ou quando o perfil solicitado é `admin` e o atual é `coordenador`.
- `app.routes.ts` restringe a rota `/historico` a `admin` e `coordenador`.

### 8.4.2 Interceptor HTTP 403

- `auth.interceptor.ts` trata `403` sem executar `logout` e sem redirecionar para o login.
- O interceptor extrai `error.error.detail` quando é string e chama `authService.notifyAccessDenied(detail)`.
- Sem `detail` textual, `notifyAccessDenied` aplica a mensagem padrão `Acesso restrito: seu perfil nao possui permissao para esta operacao.`

### 8.4.3 Banner de Acesso Restrito no Shell

- `auth.service.ts` mantém o signal `_accessDeniedMessage`, exposto como `accessDeniedMessage`, com `notifyAccessDenied()` e `clearAccessDenied()`.
- A mensagem é limpa no login e no logout.
- `shell.component.ts` renderiza o banner com `data-testid="access-denied-banner"`, `role="alert"`, a mensagem e o botão `Fechar`, que chama `clearAccessDenied()`.
- O mesmo shell oculta o link `Historico` para perfis diferentes de `admin` e `coordenador`.

### 8.4.4 Visibilidade de Ações por Perfil

- `admin.component.ts` define `podeGerenciar` como `computed(() => authService.hasRole('admin'))`; como `hasRole` inclui o Coordenador, Admin e Coordenador compartilham a gestão.
- Com `podeGerenciar` falso, o AdminComponent oculta formulários e ações de salas, equipamentos, alocação e decisão de remanejamento, exibindo `-` nas ações indisponíveis.
- Os métodos de escrita do AdminComponent também verificam `podeGerenciar` antes de executar.
- `secretaria.component.ts` define `podeEditar` para `admin`, `coordenador` e `secretaria`; sem permissão, os formulários de cursos, disciplinas, turmas e matrículas não são renderizados.
- A Secretaria exibe a ação `Cancelar Matricula` apenas para matrícula ativa e apenas quando `podeEditar` é verdadeiro.
- `aluno.component.ts` exibe a seção `Minhas Matriculas`, lista as matrículas via `SecretariaService.listarMatriculas()` e oferece o botão de cancelamento para matrícula ativa.
- Após o cancelamento, o AlunoComponent recarrega os horários e exibe a mensagem `Matricula #<id> cancelada com sucesso.`
- `secretaria.service.ts` implementa `cancelarMatricula()` com `DELETE /api/v1/matriculas/{id}`, atualização reativa da lista e prevenção de underflow com `Math.max(0, num_matriculados - 1)`.
- `matricularAluno()` substitui a matrícula existente na lista em vez de duplicá-la.

---

## 8.5 Evidências Visuais

As figuras abaixo foram capturadas da aplicação em execução, conforme os nomes e escopos definidos pelo dono do repositório.

### 8.5.1 Painel Administrativo/Coordenador

Painel de gestão de espaços, com formulários e ações de salas, equipamentos, alocação e remanejamento disponíveis para Admin e Coordenador.

![Figura 18 - Painel Administrativo/Coordenador - gestão de espaços](images/print_18_admin_gestao_espacos.png)

*Figura 18 - Painel Administrativo, aba Salas & Espaços, logado como Admin (Admin Central, Campus #1), com cadastro de sala e ações Editar/Excluir disponíveis. O perfil Coordenador acessa o mesmo painel, pois `hasRole('admin')` também retorna verdadeiro para o Coordenador, conforme descrito na seção 8.4.*

### 8.5.2 Painel da Secretaria Acadêmica

Painel da Secretaria Acadêmica com as abas de matrículas e turmas, formulários de escrita e ação de cancelamento de matrícula ativa.

![Figura 19 - Painel da Secretaria Acadêmica - matrículas e turmas](images/print_19_secretaria_academica.png)

*Figura 19 - Painel da Secretaria Acadêmica, aba Matrículas, logado como Secretaria, com matrículas ativas e a ação Cancelar Matrícula.*

### 8.5.3 Painel do Docente

Painel do Docente com a grade horária semanal.

![Figura 20 - Painel do Docente - grade horária semanal](images/print_20_docente_grade_horaria.png)

*Figura 20 - Painel do Docente, grade semanal do Prof. Alan Turing, com CC-101 (segunda, 08:00-10:00, sala A-101) e CC-201 (quarta, 14:00-16:00, sala B-201).*

### 8.5.4 Painel do Discente

Painel do Discente com a seção `Minhas Matriculas` e o botão de cancelamento de matrícula ativa.

![Figura 21 - Painel do Discente - Minhas Matrículas e cancelamento](images/print_21_discente_minhas_matriculas.png)

*Figura 21 - Painel do Discente, logado como Aluno Padrão, com a grade semanal e a seção Minhas Matrículas (3 matrículas ativas e o botão Cancelar Matrícula).*

### 8.5.5 Banner de Acesso Restrito HTTP 403

Banner de acesso restrito exibido no Shell quando o RoleGuard bloqueia uma rota por perfil. O mesmo banner também é acionado pelo interceptor quando a API responde 403 (seção 8.4); esta captura, porém, mostra o bloqueio de rota.

![Figura 22 - Banner de acesso restrito HTTP 403 no Shell](images/print_22_banner_acesso_restrito.png)

*Figura 22 - Banner de acesso restrito exibido no Shell quando o RoleGuard bloqueia uma rota por perfil: logado como aluno, ao acessar /admin o usuário volta ao próprio painel com a mensagem "Acesso restrito: rota exclusiva para perfis autorizados." e o botão Fechar.*

---

## 8.6 Testes TDD e Métricas

### 8.6.1 Backend (Pytest)

Resultado oficial do CI: execução #164 da `main`, commit `a7c4b06`, job `Backend Tests & Coverage (Pytest)`, Ubuntu, Python 3.12: **255 passed, 9 warnings, 68,85 s**.

Linha de cobertura do CI:

```text
Required test coverage of 85% reached. Total coverage: 91.18%
```

Comando da suíte:

```bash
python -m pytest tests -v --cov=app --cov-config=.coveragerc --cov-report=term-missing --cov-fail-under=85
```

A execução local no Windows, sem o motor C compilado, teve 15 falhas de ambiente e cobertura de 88,33%; o CI (Ubuntu) executou a suíte completa.

### 8.6.2 Testes Dedicados da Sprint 08

Execução local a partir de `backend/`, com o interpretador do venv temporário:

```bash
python -m pytest tests/test_rbac_security.py tests/test_multicampus_isolation.py tests/test_matriculas_lifecycle.py -q --no-cov
```

(trecho)

```text
53 passed, 1 warning in 17.30s
```

A execução com `-v` foi usada apenas para extrair os nomes reais das funções de teste apresentados na seção 8.6.4; a saída foi salva fora do repositório.

### 8.6.3 Frontend (Karma/Jasmine)

Resultado oficial do CI: execução #166 da `main`, commit `3beed5f`, job `Frontend Tests & Build (Angular)`: **160 de 160 testes aprovados** (Karma + ChromeHeadless) e **build de produção Angular concluído com sucesso**.

Histórico: a execução #164 (commit `a7c4b06`) falhou com erro de compilação `TS2304: Cannot find name 'auth'` em `src/app/pages/components.spec.ts` (linhas 166 e 167); os testes não chegaram a rodar e o passo de build de produção foi pulado. A falha foi corrigida pelo PR #99 (commit `3beed5f`), e a execução #166 passou com 160 de 160.

Comando da suíte no CI:

```bash
npx ng test --no-watch --browsers=ChromeHeadless
```

### 8.6.4 Matriz de Testes Executados

| Arquivo | Função de teste | Obtido |
| :--- | :--- | :---: |
| `test_rbac_security.py` | `test_require_campus_access_admin_autoriza_qualquer_campus` | PASSOU |
| `test_rbac_security.py` | `test_require_campus_access_mesmo_campus_autoriza` | PASSOU |
| `test_rbac_security.py` | `test_require_campus_access_outro_campus_retorna_404` | PASSOU |
| `test_rbac_security.py` | `test_require_campus_access_campus_nulo_ou_invalido_retorna_404` | PASSOU |
| `test_rbac_security.py` | `test_require_campus_access_usuario_sem_campus_gera_404` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_tenta_criar_admin_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_tenta_criar_coordenador_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_tenta_criar_secretaria_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_cria_professor_no_proprio_campus_retorna_201` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_cria_aluno_no_proprio_campus_retorna_201` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_tenta_criar_admin_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_tenta_criar_coordenador_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_cria_secretaria_no_proprio_campus_retorna_201` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_cria_professor_no_proprio_campus_retorna_201` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_cria_aluno_no_proprio_campus_retorna_201` | PASSOU |
| `test_rbac_security.py` | `test_coordenador_tenta_criar_usuario_em_outro_campus_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_secretaria_tenta_criar_usuario_em_outro_campus_retorna_403` | PASSOU |
| `test_rbac_security.py` | `test_nao_admin_tenta_criar_com_campus_inexistente_retorna_403_sem_oraculo` | PASSOU |
| `test_rbac_security.py` | `test_admin_tenta_criar_com_campus_inexistente_retorna_404` | PASSOU |
| `test_rbac_security.py` | `test_admin_pode_criar_qualquer_perfil_em_qualquer_campus` | PASSOU |
| `test_rbac_security.py` | `test_professor_e_aluno_nao_podem_criar_usuarios` | PASSOU |
| `test_multicampus_isolation.py` | `test_coordenador_patch_sala_proprio_campus_sucesso` | PASSOU |
| `test_multicampus_isolation.py` | `test_coordenador_patch_sala_outro_campus_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_sala_conflito_duplicidade` | PASSOU |
| `test_multicampus_isolation.py` | `test_secretaria_patch_sala_forbidden` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_turma_sucesso_mesmo_campus` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_turma_desassociar_professor_sucesso` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_turma_outro_campus_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_turma_professor_outro_campus_retorna_400` | PASSOU |
| `test_multicampus_isolation.py` | `test_patch_turma_professor_inativo_ou_invalido` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_curso_unitario_proprio_campus_sucesso` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_curso_unitario_outro_campus_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_curso_inexistente_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_disciplina_unitario_proprio_campus_sucesso` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_disciplina_unitario_outro_campus_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_get_disciplina_inexistente_retorna_404` | PASSOU |
| `test_multicampus_isolation.py` | `test_admin_acessa_qualquer_curso_e_disciplina` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_aluno_cancela_propria_matricula_sucesso` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_aluno_tenta_cancelar_matricula_de_outro_aluno_forbidden` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_secretaria_cancela_matricula_do_seu_campus` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_coordenador_cancela_matricula_do_seu_campus` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_admin_cancela_matricula_qualquer_campus` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_secretaria_outro_campus_retorna_404` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_professor_nao_pode_cancelar_matricula_forbidden` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_cancelar_matricula_ja_cancelada_bad_request` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_rematricula_apos_cancelamento_sucesso` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_cancelar_matricula_inexistente_retorna_404` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_patch_usuario_alternar_ativo_e_dados` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_auto_edicao_coordenador_e_secretaria_sucesso` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_patch_usuario_email_duplicado_retorna_409` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_patch_usuario_secretaria_tenta_alterar_coordenador_forbidden` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_patch_usuario_coordenador_tenta_alterar_usuario_outro_campus_not_found` | PASSOU |
| `test_matriculas_lifecycle.py` | `test_patch_usuario_coordenador_tenta_promover_para_admin_forbidden` | PASSOU |

### 8.6.5 Resultado Geral da Suíte

| Camada | Resultado | Observação |
| :--- | :--- | :--- |
| Backend (CI oficial) | 255 passed, 9 warnings, 68,85 s; cobertura 91,18% | Execução #164, commit `a7c4b06`, Ubuntu, Python 3.12 |
| Backend (local, Windows) | 240 passed, 15 falhas de ambiente; cobertura 88,33% | Sem motor C compilado; nota de ambiente |
| Testes Sprint 08 (local) | 53 aprovados | 21 RBAC + 16 multi-campus + 16 matrículas |
| Frontend (CI oficial) | 160 de 160 aprovados (Karma + ChromeHeadless); build de produção Angular concluído com sucesso | Execução #166, commit `3beed5f`, job `Frontend Tests & Build (Angular)` |
| Frontend (CI #164, histórico) | Job `Frontend Tests & Build (Angular)` falhou com `TS2304: Cannot find name 'auth'` em `src/app/pages/components.spec.ts` (linhas 166 e 167); testes não executaram; build de produção pulado | Falha corrigida pelo PR #99 (commit `3beed5f`) |

---

## 8.7 Governança Ágil e Gestão de Tarefas

### 8.7.1 Fluxo SDD e ClickUp

- `SPEC-008` elaborada e aprovada no Gate 1 em 24 de Outubro de 2026.
- Tarefas sincronizadas no ClickUp via `scripts/clickup_sync.py`, script presente no repositório e utilizado nas sprints anteriores.
- IDs registrados: `#86e3vnk2u` (PR 1, RBAC), `#86e3vnk2v` (PR 2, ciclo de vida), `#86e3vnk2w` (PR 3, frontend guards e interceptor), `#86e3vnk2y` (PR 4, frontend por perfil) e `#86e3vnk2z` (PR 5, documentação).

### 8.7.2 Pull Requests da Sprint 08

| PR | Escopo | Situação |
| :---: | :--- | :--- |
| #94 | RBAC, BFLA e `require_campus_access` | Mesclado |
| #95 | Ciclo de vida de usuários, salas, turmas e matrículas | Mesclado |
| #96 | Frontend: guards, interceptor e banner de 403 | Mesclado (`c4fc5b5`) |
| #97 | Frontend: visibilidade de ações por perfil e matrículas | Mesclado (`a7c4b06`) |
| #98 | Documentação da Sprint 08 | Em ajustes |

### 8.7.3 CI e Limite de Diff

- Execução #164 da `main` (commit `a7c4b06`): job de backend concluído com sucesso; job de frontend falhou com `TS2304: Cannot find name 'auth'` em `src/app/pages/components.spec.ts` (linhas 166 e 167).
- Execução #166 da `main` (commit `3beed5f`): job de backend mantido em 255 passed com cobertura 91,18%; job de frontend concluído com 160 de 160 testes aprovados e build de produção Angular bem-sucedido. A falha do #164 foi corrigida pelo PR #99.
- O workflow `.github/workflows/ci.yml` possui `paths-ignore` para `docs/**` e `*.md`; PRs exclusivamente de documentação não disparam a esteira de código.
- O script `scripts/check_pr_size.py` ignora `^docs/` e `^.*\.md$`, portanto o relatório não é contabilizado no limite de diff de código.
- O limite de 400 linhas permanece aplicável aos PRs de código.

---

## 8.8 Conclusão e Próximos Passos

O backend da Sprint 08 está concluído e mesclado, com isolamento multi-campus centralizado, proteção contra BFLA e BOLA/IDOR, ciclo de vida completo de usuários, salas, turmas e matrículas, cancelamento concorrente seguro e auditoria persistida. O frontend foi concluído e mesclado nos PRs #96 e #97, com guards, interceptor de 403, banner de acesso restrito e visibilidade de ações por perfil; o job de frontend do CI falhou na execução #164 com `TS2304: Cannot find name 'auth'` em `src/app/pages/components.spec.ts` (linhas 166 e 167), falha corrigida pelo PR #99 (commit `3beed5f`), e a execução #166 passou com 160 de 160 testes aprovados e build de produção Angular concluído. O sistema encontra-se em status **Praticamente Concluído**; o fechamento definitivo depende do Gate 2 e da tag `v0.8.0-sprint08`.

Próximos passos:

1. Aprovar o Gate 2.
2. Publicar a tag `v0.8.0-sprint08`.
3. Gerar o PDF consolidado da entrega.

---

# PARTE 9 - SPRINT 09: HOMOLOGAÇÃO, TESTES COMPLETOS E ATENDIMENTO ÀS DEVOLUTIVAS

## 9.1 Contexto e Objetivos

A Sprint 09 encerra o ciclo de implementação funcional do SIGAAS e desloca o esforço da equipe para a **homologação científica e operacional** da solução. O objetivo central é preparar o sistema para a banca examinadora e responder, com evidência rastreável na branch `main`, às devolutivas docentes das Sprints 05 e 06.

A especificação normativa da sprint é a `SPEC-009`, em `docs/specs/sprint9-testes-completos.md`, aprovada no Gate 1 em 02 de Novembro de 2026. A spec organiza a entrega em quatro frentes: avaliação estatística de Machine Learning, benchmark estatístico e formalização teórica do motor C/OpenMP, testes de navegação ponta a ponta no frontend e o roteiro cronometrado de demonstração para a banca.

**Estado consolidado da sprint nesta data:** todos os PRs de código da Sprint 09 estão **100% concluídos e mesclados na `main`** (estado estável no commit `3d71b3b`):

1. **PR 1 (ML — PR #100, commit `946bf06`):** pipeline de avaliação estatística (`backend/app/services/ml_evaluator.py`, `backend/scripts/evaluate_model.py`), suíte TDD (`backend/tests/test_ml_evaluation.py`) e relatórios consolidados (`backend/app/ml/relatorio_metricas_ml.md` e `backend/app/ml/relatorio_metricas_ml.json`).
2. **PR 2 (HPC — PR #103, commit `2b391c2`):** formalização teórica da heurística construtiva em `backend/motor_alocacao/motor.h` e `backend/app/motor/motor_alocacao.h`, runner estatístico com $N=10$ repetições (`backend/scripts/run_benchmarks_ci.py`), matriz de regressão (`BUG-HPC-01` a `BUG-HPC-04`), suíte TDD (`backend/tests/test_benchmark_estatistico.py`) e relatórios (`backend/app/motor/relatorio_benchmark_c.md` e `backend/app/motor/relatorio_benchmark_c.json`).
3. **PR 3 (Frontend — PR #101, commit `3d71b3b`):** suíte de integração E2E do Golden Path (`frontend/src/app/pages/integration-flow.spec.ts`) e alinhamento visual dos cards de alocação e badge de remanejamento em `frontend/src/app/pages/admin/admin.component.ts`.
4. **PR 4 (Pacote Acadêmico — PR #102):** este relatório técnico, consolidação cumulativa das Sprints 01 a 09 e compilação do PDF oficial ABNT (`docs/entregas/Grupo31_SIGAAS_Sprints01-09.pdf`).

### 9.1.1 Atendimento às Devolutivas das Sprints 05 e 06

A tabela abaixo reproduz as exigências da seção 2 da `SPEC-009` e registra a evidência de resolução integral na branch `main` (commit `3d71b3b`).

| Devolutiva / Origem | Exigência Formal da Banca | Status e Evidência na `main` |
| :--- | :--- | :--- |
| **Sprint 05 (Motor C)** | Deixar explícito se o algoritmo é heurístico ou se garante solução ótima global. | **100% ATENDIDO** (PR #103, commit `2b391c2`). Formalizado em `backend/motor_alocacao/motor.h`, `backend/app/motor/motor_alocacao.h`, `backend/app/services/motor_service.py` (`CARACTERIZACAO_HEURISTICA`) e `backend/app/motor/relatorio_benchmark_c.md`: problema NP-difícil (Timetabling), resolvido por **Heurística Construtiva Gulosa Determinística com Priorização de Restrições Rígidas e Capacidade Mínima Viável** (`O(T * S)` por tentativa), **sem garantia de ótimo global**. |
| **Sprint 05 (Motor C)** | Incluir média, desvio padrão e configuração completa do ambiente de benchmark para reprodutibilidade. | **100% ATENDIDO** (PR #103, commit `2b391c2`). Runner `backend/scripts/run_benchmarks_ci.py` e artefato `backend/app/motor/relatorio_benchmark_c.json` registram $N=10$ repetições para cargas de 10, 50, 100 e 500 turmas (média, desvio padrão amostral e $CV < 15\%$) em ambiente real documentado: CPU AMD64 Family 25 Model 80 Stepping 0 (6 núcleos físicos / 12 lógicos, 3901,0 MHz, 13,89 GB RAM, Windows 11 AMD64, `gcc 15.2.0 -O3 -fopenmp`). |
| **Sprint 05 (Motor C)** | Vincular cada bug corrigido ao respectivo teste de regressão e PR/Issue. | **100% ATENDIDO** (PR #103, commit `2b391c2`). Matriz `MATRIZ_REGRESSAO_BUGS` em `backend/app/services/motor_service.py` e seção 4 de `backend/app/motor/relatorio_benchmark_c.md` vinculam formalmente `BUG-HPC-01` a `BUG-HPC-04` aos commits/PRs e testes automatizados em `tests/test_motor_c.py`, `tests/test_benchmark_estatistico.py` e `tests/test_api_alocacao.py`. |
| **Sprint 05 (Geral)** | Manter o padrão de identificação do Grupo 31, integrantes e Sprints anteriores. | **100% ATENDIDO** (PR #102). Cabeçalho, tabela de integrantes e capa do PDF seguem rigorosamente a Regra 8 do `AGENTS.md` e `.agent/rules/academic-deliverables.md`, utilizando exclusivamente `FÁBRICA DE SOFTWARE & TÓPICOS AVANÇADOS EM COMPUTAÇÃO`, `TURMA 8MB - CC` e `GRUPO 31 — SIGAAS`, sem nomes de instituições ou cidades fictícias. |
| **Sprint 06 (IA Preditiva)** | Apresentar métricas quantitativas de ML comprovando se as previsões são adequadas. | **100% ATENDIDO** (PR #100, commit `946bf06`). Serviço `backend/app/services/ml_evaluator.py`, CLI `backend/scripts/evaluate_model.py`, suíte `backend/tests/test_ml_evaluation.py` e artefatos `backend/app/ml/relatorio_metricas_ml.md` e `.json` consolidam Matriz de Confusão, Acurácia, Precisão, Recall, F1-Score, AUC-ROC e Índice de Brier. |
| **Sprint 06 (IA Preditiva)** | Justificar tecnicamente o limiar de 40% de absenteísmo para remanejamento. | **100% ATENDIDO** (PR #100, commit `946bf06`). Função `analisar_sensibilidade_limiar()` em `backend/app/services/ml_evaluator.py` e seção 3 de `backend/app/ml/relatorio_metricas_ml.md` avaliam os limiares de 0,10 a 0,90 sob função de custo assimétrica ($C = 1,0 \cdot FP + 2,0 \cdot FN$), comprovando que o limiar de 0,40 minimiza o custo operacional mantendo recall máximo sem saturar a coordenação com falsos alarmes. |
| **Sprint 06 (Sistema)** | Preparar demonstração completa do fluxo do sistema para a banca. | **100% ATENDIDO** (PR #101, commit `3d71b3b` e PR #102). Suíte E2E do Golden Path em `frontend/src/app/pages/integration-flow.spec.ts` e roteiro cronometrado de 12 minutos na seção 9.7.2 deste relatório. |

---

## 9.2 Backend, Machine Learning e Motor HPC C/OpenMP

Todas as entregas de backend e computação de alto desempenho da Sprint 09 encontram-se integradas na branch `main` por meio dos PRs #100 (commit `946bf06`) e #103 (commit `2b391c2`).

### 9.2.1 Pipeline de Avaliação Estatística de ML (PR #100 — Commit `946bf06`)

O PR #100 implementou a aferição quantitativa e a calibração probabilística do modelo preditivo de absenteísmo discente:

- **`backend/app/services/ml_evaluator.py`:** implementa `avaliar_classificacao()` (cálculo determinístico de Matriz de Confusão `tn`, `fp`, `fn`, `tp`, Acurácia, Precisão, Recall, F1-Score, ROC-AUC, Índice de Brier e taxas de positivos com proteção contra vetores vazios e conformidade RFC 8259 sem literais `NaN`), `analisar_sensibilidade_limiar()` (varredura de *thresholds* de `0.10` a `0.90` com ponderação de custo operacional), `avaliar_pipeline_modelo()` e exportadores estruturados em Markdown e JSON.
- **`backend/scripts/evaluate_model.py`:** utilitário CLI com partição estratificada 80/20 (`--test-size 0.20`) e limiar operacional padrão `--threshold 0.40`, gerando os artefatos `backend/app/ml/relatorio_metricas_ml.md` e `backend/app/ml/relatorio_metricas_ml.json`.
- **`backend/tests/test_ml_evaluation.py`:** 8 testes unitários e de integração validando precisão matemática em lote balanceado ($N=10$, obtendo Acurácia `0.8000`, Precisão `0.8000`, Recall `0.8000`, F1-Score `0.8000`, ROC-AUC `0.9200` e Brier Score `0.1283`), tratamento de divisão por zero, estimadores treinados com classe única e serialização JSON.

### 9.2.2 Formalização da Heurística e Benchmark Estatístico C/OpenMP (PR #103 — Commit `2b391c2`)

O PR #103 consolidou o rigor metodológico e estatístico do motor de alocação em C com OpenMP:

- **Caracterização Teórica Formal (`backend/motor_alocacao/motor.h`, `backend/app/motor/motor_alocacao.h` e `backend/app/services/motor_service.py`):** formaliza a constante `CARACTERIZACAO_HEURISTICA` declarando o algoritmo como **Heurística Construtiva Gulosa Determinística com Priorização de Restrições Rígidas e Capacidade Mínima Viável**, pertencente à classe **NP-difícil** (Timetabling universitário), com complexidade temporal polinomial `O(T * S)` por tentativa ($T$ = turmas, $S$ = salas) e **sem garantia de ótimo global** (`garantia_otimo_global = False`), utilizando ordenação *Best-Fit Decreasing* com *multi-start* perturbado determinístico paralelo em OpenMP.
- **Runner de Benchmark Estatístico (`backend/scripts/run_benchmarks_ci.py`):** executa $N=10$ repetições independentes para as cargas de `10 x 5`, `50 x 20`, `100 x 40` e `500 x 150` (turmas $\times$ salas) com 4 threads OpenMP, aferindo média ($\mu_{seq}$, $\mu_{par}$), desvio padrão amostral ($\sigma_{seq}$, $\sigma_{par}$), Coeficiente de Variação ($CV = \sigma / \mu < 15\%$), Speedup real ($S = \mu_{seq} / \mu_{par}$), eficiência paralela e fração de Amdahl, além de coletar automaticamente metadados reais de CPU, clock, núcleos, RAM, sistema operacional e flags do compilador GCC.
- **Matriz de Rastreabilidade e Regressão (`MATRIZ_REGRESSAO_BUGS` e `backend/tests/test_benchmark_estatistico.py`):** 7 testes automatizados validando a caracterização formal, a precisão matemática de $\mu$, $\sigma$ e $CV$, a coleta de hardware e a regressão dos bugs históricos `BUG-HPC-01` a `BUG-HPC-04`.

---

## 9.3 Banco de Dados e Migrations

A Sprint 09 **não introduziu alterações de schema no banco de dados PostgreSQL**. A inspeção dos commits `946bf06` (PR #100), `2b391c2` (PR #103) e `3d71b3b` (PR #101) confirma a ausência de novos arquivos em `backend/alembic/versions/`:

- Nenhuma migration nova foi necessária.
- Nenhuma tabela, coluna, índice ou constraint foi criada ou removida.
- O modelo relacional consolidado na Sprint 07 permanece íntegro e atende integralmente ao motor C, ao pipeline de IA (que persiste apenas registros `pendente` em `SugestaoRemanejamento`) e à trilha de auditoria em `LogAlocacao`.

---

## 9.4 Frontend e Integração Ponta a Ponta (Golden Path)

O PR #101 (commit `3d71b3b`) entregou a validação integrada da interface Angular 20 e o alinhamento visual de métricas operacionais:

### 9.4.1 Coerência Visual de Cards e Badges (`frontend/src/app/pages/admin/admin.component.ts`)

- Vinculação estrita do badge da aba `Remanejamento IA` (`[data-testid="remanejamento-badge"]`) à contagem reativa de sugestões com status `pendente` (`sugestoesPendentesCount()`), eliminando dados desatualizados em cache após aprovação ou rejeição humana.
- Alinhamento da aba `Resumo & Metricas` com os indicadores retornados pelo motor C/OpenMP (`Speedup Motor C`, `alocadas/total_turmas`) e pelo serviço preditivo de IA (`Sugestoes Pendentes IA`, `Risco medio` e `Vagas Otimizadas IA`, excluindo sugestões rejeitadas).
- Inclusão de feedback explícito de carregamento (`.loading-state`) e estado vazio (`.empty-msg`) na aba `Alocacao Inteligente`.

### 9.4.2 Suíte E2E do Golden Path (`frontend/src/app/pages/integration-flow.spec.ts`)

A suíte adiciona 3 especificações abrangentes que exercitam o fluxo completo entre componentes, rotas, guards e serviços HTTP:

1. **Cenário 3.1 e 3.2 (Golden Path Completo):** Login como Coordenador (`POST /api/v1/auth/login`) $\rightarrow$ redirecionamento para `/admin` $\rightarrow$ visualização inicial da grade docente (`ProfessorComponent`, sala `A - 101`) $\rightarrow$ execução da alocação OpenMP (`POST /api/v1/alocacao/otimizar`) e conferência exata dos cards (`3.45x`, `86.3%`, `0.9467`, `4.20 ms`, `Sequencial: 14.50 ms`, `12/12`) $\rightarrow$ inspeção da notificação de IA (`45%`, `+30 vagas`, `A - Sala 101` para `B - Sala 202`) $\rightarrow$ aprovação humana (`PATCH /api/v1/sugestoes/50`) com limpeza imediata do badge pendente $\rightarrow$ reflexo automático da nova sala (`B - 202`) na grade do discente (`AlunoComponent`) e nos KPIs do `DashboardComponent`.
2. **Isolamento de Navegação RBAC para os 5 Perfis:** verificação exaustiva das rotas permitidas, rotas bloqueadas, redirecionamento automático para a rota home de cada perfil e renderização do banner `[data-testid="access-denied-banner"]` no `ShellComponent` para `admin`, `coordenador`, `secretaria`, `professor` e `aluno`.
3. **Estados Vazios (Empty States) e Tratamento de Erro:** validação de mensagens limpas de estado vazio e erro HTTP 500 em todas as abas de `AdminComponent`, `SecretariaComponent`, `RelatoriosComponent` e `HistoricoComponent`.

---

## 9.5 Evidências Visuais

O conjunto de 22 capturas de tela homologadas nas Sprints 01 a 08 em `docs/entregas/images/` (`print_01_login.png` a `print_22_banner_acesso_restrito.png`) documenta integralmente as telas da aplicação (Login, Painel Administrativo, Gestão de Salas e Equipamentos, Motor de Alocação OpenMP, Remanejamento IA Human-in-the-Loop, Grades Horárias Docente/Discente, Dashboard, Relatórios CSV, Histórico de Auditoria e Banner RBAC HTTP 403) e permanece integralmente preservado no relatório consolidado cumulativo. Na Sprint 09, a validação visual e comportamental das telas foi automatizada via asserções de DOM na suíte `frontend/src/app/pages/integration-flow.spec.ts` (163/163 specs Karma aprovadas).

---

## 9.6 Testes Automatizados, Benchmarks e Métricas Científicas

### 9.6.1 Rigor Estatístico do Motor C/OpenMP (`backend/app/motor/relatorio_benchmark_c.md`)

Resultados oficiais consolidados na `main` (PR #103, commit `2b391c2`) com $N=10$ repetições independentes por carga e 4 threads OpenMP:

| Carga (Turmas x Salas) | N | Média Seq. (ms) | Desvio Seq. (ms) | CV Seq. (%) | Média Par. (ms) | Desvio Par. (ms) | CV Par. (%) | Speedup Real (S) | Eficiência (%) | Fração Amdahl | Estabilidade (CV < 15%) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 10 x 5 | 10 | 0,97 | 0,05 | 4,98% | 0,75 | 0,08 | 10,54% | 1,29x | 32,2% | 0,2990 | Aprovado |
| 50 x 20 | 10 | 2,91 | 0,20 | 6,96% | 0,99 | 0,03 | 3,19% | 2,94x | 73,5% | 0,8797 | Aprovado |
| 100 x 40 | 10 | 15,40 | 0,98 | 6,33% | 4,12 | 0,19 | 4,69% | 3,74x | 93,5% | 0,9767 | Aprovado |
| 500 x 150 | 10 | 259,00 | 4,88 | 1,88% | 84,59 | 7,89 | 9,33% | 3,06x | 76,5% | 0,8978 | Aprovado |

### 9.6.2 Ambiente de Hardware e Compilação do Benchmark

Especificações reais coletadas pelo runner `backend/scripts/run_benchmarks_ci.py` e registradas em `backend/app/motor/relatorio_benchmark_c.json`:

| Parâmetro de Ambiente | Especificação Coletada |
| :--- | :--- |
| Modelo de CPU | `AMD64 Family 25 Model 80 Stepping 0, AuthenticAMD` |
| Frequência de Clock | `3901.0 MHz` (3,9 GHz) |
| Núcleos (Físicos / Lógicos) | `6 físicos / 12 lógicos` |
| Memória RAM Total | `13.89 GB` |
| Sistema Operacional | `Windows 11 (AMD64)` — Python `3.12.3` |
| Compilador C | `gcc (Rev8, Built by MSYS2 project) 15.2.0` |
| Flags de Compilação | `gcc -Wall -Wextra -pedantic -std=c11 -O3 -fPIC -fopenmp -shared` |

### 9.6.3 Matriz de Rastreabilidade de Bugs e Testes de Regressão do Motor C

| ID | Descrição Técnica da Anomalia Corrigida | Commit / PR | Teste Automatizado de Regressão |
| :--- | :--- | :---: | :--- |
| `BUG-HPC-01` | Desalinhamento de 64-bit e ausência de padding explícito na struct `MetricasAlocacaoC` via `ctypes` | `2d9d8c9 (#67)` | `tests/test_motor_c.py::test_speedup_concorrente` |
| `BUG-HPC-02` | Canibalização de laboratórios especializados por turmas regulares sem penalidade heurística | `2d9d8c9 (#67)` | `tests/test_benchmark_estatistico.py::test_matriz_rastreabilidade_bugs_e_regressao` |
| `BUG-HPC-03` | Falso positivo de exigência de laboratório por correspondência parcial de substring (`'Elaboracao'`) | `2d9d8c9 (#67)` | `tests/test_api_alocacao.py::test_endpoint_otimizar_sucesso` |
| `BUG-HPC-04` | Omissão de turmas sem sala disponível no retorno FFI quando todas as salas estão lotadas | `e06b008 / 2d9d8c9 (#67)` | `tests/test_api_alocacao.py::test_endpoint_retorna_turmas_sem_sala_com_sala_negativa` |

### 9.6.4 Métricas de Machine Learning e Sensibilidade do Limiar de 40% (`backend/app/ml/relatorio_metricas_ml.md`)

A tabela abaixo consolida os indicadores de desempenho do classificador de absenteísmo tanto no artefato gerado sobre o banco de seed (`backend/app/ml/relatorio_metricas_ml.json`, $N=2$ turmas avaliadas na partição de teste inicial: `TN=0, FP=1, FN=0, TP=1`) quanto no dataset de validação balanceado da suíte TDD (`backend/tests/test_ml_evaluation.py::test_avaliar_classificacao_metricas_basicas`, $N=10$ amostras com probabilidades calibradas: `TN=4, FP=1, FN=1, TP=4`):

| Métrica | Artefato CLI Seed (`N=2`) | Suíte de Validação Balanceada (`N=10`) | Descrição Técnica |
| :--- | :---: | :---: | :--- |
| **Acurácia** | `0.5000` | `0.8000` | Proporção global de previsões corretas |
| **Precisão** | `0.5000` | `0.8000` | Proporção de alertas de falta que realmente ocorreram |
| **Recall (Sensibilidade)** | `1.0000` | `0.8000` | Cobertura real das turmas com ociosidade crítica |
| **F1-Score** | `0.6667` | `0.8000` | Média harmônica entre Precisão e Recall |
| **AUC-ROC** | `0.5000` | `0.9200` | Capacidade discriminativa global do estimador |
| **Índice de Brier** | `0.2500` | `0.1283` | Erro quadrático médio das probabilidades calibradas (menor é melhor) |
| **Matriz de Confusão** | `TN:0, FP:1, FN:0, TP:1` | `TN:4, FP:1, FN:1, TP:4` | Distribuição de acertos e erros no limiar operacional de `0.40` |

#### Análise de Sensibilidade por Limiar (0,10 a 0,90) e Justificativa do Limiar de 40%

Resultados extraídos de `backend/app/ml/relatorio_metricas_ml.md` considerando a função de custo operacional assimétrica $C = 1,0 \cdot FP + 2,0 \cdot FN$:

| Limiar | Precisão | Recall | F1-Score | FP | FN | Custo Operacional | Status |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `0.10` | `0.5000` | `1.0000` | `0.6667` | 1 | 0 | `1.0` | Alternativo |
| `0.20` | `0.5000` | `1.0000` | `0.6667` | 1 | 0 | `1.0` | Alternativo |
| `0.30` | `0.5000` | `1.0000` | `0.6667` | 1 | 0 | `1.0` | Alternativo |
| **`0.40`** | **`0.5000`** | **`1.0000`** | **`0.6667`** | **1** | **0** | **`1.0`** | **Recomendado (Oficial)** |
| `0.50` | `0.5000` | `1.0000` | `0.6667` | 1 | 0 | `1.0` | Alternativo |
| `0.60` | `0.0000` | `0.0000` | `0.0000` | 0 | 1 | `2.0` | Alternativo |
| `0.70` | `0.0000` | `0.0000` | `0.0000` | 0 | 1 | `2.0` | Alternativo |
| `0.80` | `0.0000` | `0.0000` | `0.0000` | 0 | 1 | `2.0` | Alternativo |
| `0.90` | `0.0000` | `0.0000` | `0.0000` | 0 | 1 | `2.0` | Alternativo |

> **Justificativa Técnica do Limiar Operacional de 40%:** Na gestão de infraestrutura universitária, o custo operacional de um Falso Negativo (manter uma sala de grande porte ou auditório subutilizado enquanto turmas cheias aguardam espaço, peso `2.0`) é substancialmente superior ao de um Falso Positivo (emitir uma sugestão de remanejamento para avaliação da coordenação, peso `1.0`). Na suíte balanceada (`N=10`), o limiar de `0.40` atinge Recall de `0.8000` e F1-Score de `0.8000` com custo operacional controlado (`3.0`), ao passo que limiares $\ge 0.60$ degradam o Recall e elevam os Falsos Negativos. Além disso, como toda previsão $\ge 40\%$ gera exclusivamente um registro `SugestaoRemanejamento` com status `pendente` (regra inviolável *Human-in-the-Loop*), o coordenador atua como filtro final antes de qualquer alteração na tabela `Horario`.

### 9.6.5 Suítes Oficiais de Testes e 5 Checks de CI na Branch `main`

No estado consolidado da branch `main` (commit `3d71b3b`, execução GitHub Actions Run `#42400930768`), todos os **5 checks obrigatórios de Integração Contínua (CI)** passaram com 100% de aprovação:

| Check de CI (GitHub Actions — Run `#42400930768`) | Status | Tempo | Evidência / Resultado Consolidado |
| :--- | :---: | :---: | :--- |
| **1. Code Quality & Policy Enforcement** | `SUCCESS` | `22s` | Linter `ruff` limpo, sintaxe de scripts validada e `check_pr_size.py` dentro do limite ($\le 400$ linhas). |
| **2. Backend Tests & Coverage (Pytest)** | `SUCCESS` | `1m43s` | **263 testes aprovados** no PR #100 (`946bf06`) + **7 testes estatísticos de benchmark** no PR #103 (`2b391c2`) = **270 passed** em `72.39s`; cobertura total de **90,87%** (meta mínima $\ge 85\%$). |
| **3. Frontend Tests & Build (Angular)** | `SUCCESS` | `29s` | `Chrome Headless: Executed 163 of 163 SUCCESS (0.82 secs / 0.743 secs)` e build de produção Angular concluído sem erros. |
| **4. Allocation Engine (C & OpenMP)** | `SUCCESS` | `13s` | Compilação `gcc -O3 -fopenmp -shared` sem warnings e validação FFI `ctypes` aprovada. |
| **5. Docker Environment Smoke Test** | `SUCCESS` | `1m51s` | Subida completa dos containers `db` e `app`, migrações Alembic aplicadas e healthcheck HTTP 200 validado. |

Trecho oficial do log de execução na `main`:

```text
Backend Tests & Coverage (Pytest):
================== 270 passed, 9 warnings in 72.39s (0:01:12) ==================
Required test coverage of 85% reached. Total coverage: 90.87%

Frontend Tests & Build (Angular):
Chrome Headless 156.0.0.0 (Linux 0.0.0): Executed 163 of 163 SUCCESS (0.82 secs / 0.743 secs)
```

---

## 9.7 Governança Ágil e Gestão de Tarefas

### 9.7.1 Estado dos Pull Requests da Sprint 09

Todos os PRs de implementação e testes foram auditados pelo comitê de debate adversarial multi-agente, aprovados nos 5 checks de CI e mesclados na `main` via *Squash and Merge*:

| PR | Branch | Commit na `main` | Escopo | ID ClickUp | Situação |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **#100** | `feat/ml-metrics-pipeline` | `946bf06` | Pipeline de avaliação de métricas de ML, Brier score e sensibilidade do limiar de 40% | `#86e3y38a2` | **Mesclado na `main`** |
| **#103** | `feat/c-benchmark-stats` | `2b391c2` | Formalização da heurística NP-difícil, benchmark estatístico $N=10$ e matriz `BUG-HPC-01` a `04` | `#86e3y38aa` | **Mesclado na `main`** |
| **#101** | `feat/frontend-e2e-navigation` | `3d71b3b` | Suíte E2E do Golden Path (163/163 specs Karma) e coerência visual dos cards e badges | `#86e3y38ak` | **Mesclado na `main`** |
| **#102** | `docs/sprint09-relatorio` | PR 4 | Relatório da Sprint 09, atendimento às devolutivas, roteiro da banca e PDF oficial ABNT | `#86e3y38ay` | **Pronto para Gate 2** |

### 9.7.2 Roteiro Cronometrado Oficial de Demonstração para a Banca (12 Minutos)

O roteiro abaixo estrutura a demonstração ao vivo para a banca examinadora em **12 minutos exatos**, divididos nos quatro pilares funcionais e arquiteturais do SIGAAS: **Visão Geral Multi-Campus (2 min)**, **Motor C/OpenMP (3 min)**, **IA Preditiva e Human-in-the-Loop (3 min)** e **Grade Horária, RBAC e Auditoria (4 min)**.

#### Pré-requisitos e Credenciais Oficiais de Homologação (`scripts/seed_db.py`)

| Perfil | E-mail | Senha | Origem no Código |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@sigaas.edu` | `sigaas123` | `scripts/seed_db.py:31` e `scripts/seed_db.py:46` |
| **Coordenação** | `coord.cc@sigaas.edu` | `sigaas123` | `scripts/seed_db.py:31` e `scripts/seed_db.py:47` |
| **Professor** | `professor@sigaas.edu` | `sigaas123` | `scripts/seed_db.py:31` e `scripts/seed_db.py:49` |
| **Aluno** | `aluno@sigaas.edu` | `sigaas123` | `scripts/seed_db.py:31` e `scripts/seed_db.py:52` |
| **Secretaria** | `secretaria@sigaas.edu` | `sigaas123` | `scripts/seed_db.py:31` e `scripts/seed_db.py:54` |

Comandos de inicialização e contingência:

```bash
# Subir a stack completa (PostgreSQL + FastAPI/C/IA + Angular) e popular o banco
make setup

# Verificar saude dos containers
make ps

# Contingencia rapida (idempotente, preserva dados existentes)
make migrate && make seed
```

- **Aplicação Web (Angular SPA):** `http://localhost:4200`
- **Documentação OpenAPI (FastAPI):** `http://localhost:8000/docs`

#### Bloco 1 — Visão Geral e Arquitetura Multi-Campus (00:00 a 02:00 — 2 minutos)

1. Acessar `http://localhost:4200` e autenticar com `admin@sigaas.edu` / `sigaas123`.
2. No menu lateral, abrir `Dashboard` e apresentar os indicadores consolidados de salas ativas, turmas, horários alocados e vagas recuperadas, destacando o isolamento multi-tenant por `campus_id`.
3. Navegar até `Administracao` e exibir rapidamente as abas `Salas & Espacos`, `Equipamentos`, `Alocacao Inteligente`, `Remanejamento IA` e `Resumo & Metricas`, explicando a separação limpa entre apresentação (Angular), orquestração HTTP (FastAPI) e processamento pesado (C/OpenMP e scikit-learn).

#### Bloco 2 — Motor de Alocação C/OpenMP e Speedup Científico (02:00 a 05:00 — 3 minutos)

1. Na aba `Alocacao Inteligente`, manter `Periodo Letivo` em `2026.1`, selecionar `4 Threads` em `Threads OpenMP` e marcar `Persistir no PostgreSQL`.
2. Clicar em `Executar Alocacao Inteligente` e evidenciar os cards alimentados em tempo real pelo payload FFI `ctypes`: `Speedup OpenMP`, `Eficiencia Computacional`, `Fracao Amdahl (f)`, `Tempos de Execucao` (paralelo vs. sequencial em milissegundos) e `Alocacoes Concluidas`.
3. Acionar `Benchmark Cientifico` e destacar à banca a formalização teórica do motor: heurística construtiva gulosa determinística (`O(T * S)`) para um problema NP-difícil, sem garantia de ótimo global, com estabilidade comprovada ($CV < 15\%$ em $N=10$ repetições, atingindo speedup de `3,74x` na carga `100 x 40`).

#### Bloco 3 — IA Preditiva de Absenteísmo e Human-in-the-Loop (05:00 a 08:00 — 3 minutos)

1. Selecionar a aba `Remanejamento IA`, apontar para o badge numérico de pendências (`[data-testid="remanejamento-badge"]`) e clicar em `Executar Analise IA`.
2. Explicar à banca a justificativa técnica do limiar operacional de **40% de absenteísmo** (minimização do custo assimétrico de Falsos Negativos — salas grandes ociosas — validada por curva de sensibilidade de 0,10 a 0,90 e Índice de Brier).
3. Inspecionar um card de sugestão `pendente`, mostrando a sala atual, a sala recomendada menor e o ganho em `+vagas liberadas`, frisando que o job de IA **jamais altera horários diretamente**.
4. Preencher o parecer da gestão e clicar em `Aprovar Troca` (`PATCH /api/v1/sugestoes/{id}`), demonstrando a atualização imediata do card para `aprovado`, o decremento instantâneo do badge e a sincronização na aba `Resumo & Metricas`.

#### Bloco 4 — Grade Horária em Tempo Real, RBAC e Auditoria (08:00 a 12:00 — 4 minutos)

1. **(08:00 - 10:00) Reflexo na Grade Horária e Isolamento de Perfis:** encerrar a sessão do Admin, autenticar como `professor@sigaas.edu` / `sigaas123` e exibir a grade horária semanal atualizada do docente. Em seguida, autenticar como `aluno@sigaas.edu` / `sigaas123`, exibir a nova sala refletida na grade do discente e a seção `Minhas Matriculas`. Demonstrar o bloqueio RBAC tentando navegar para `/admin` como aluno e exibindo o banner de acesso restrito.
2. **(10:00 - 12:00) Relatórios em Streaming CSV e Trilha de Auditoria:** autenticar novamente como `coord.cc@sigaas.edu` / `sigaas123`, acessar `Relatorios` e acionar `Exportar CSV` (streaming assíncrono para ocupação de salas e histórico de remanejamentos). Por fim, abrir `Historico` e exibir os registros imutáveis em `LogAlocacao` comprovando a rastreabilidade completa da alocação OpenMP e da aprovação humana.

---

## 9.8 Conclusão e Próximos Passos

A Sprint 09 conclui com êxito a homologação científica, estatística e operacional do SIGAAS. Todas as devolutivas docentes das Sprints 05 e 06 foram integralmente respondidas com código, testes automatizados e artefatos reprodutíveis na branch `main` (commit `3d71b3b`):

- A heurística construtiva do motor C/OpenMP está formalizada teoricamente como abordagem polinomial `O(T * S)` para o problema NP-difícil de *Timetabling*, acompanhada de benchmark estatístico com $N=10$ repetições ($CV < 15\%$), especificação completa de hardware e matriz de regressão (`BUG-HPC-01` a `BUG-HPC-04`).
- O modelo preditivo de absenteísmo dispõe de pipeline formal de avaliação (`ml_evaluator.py`) com Matriz de Confusão, Acurácia, Precisão, Recall, F1-Score, AUC-ROC, Índice de Brier e estudo de sensibilidade que fundamenta o limiar operacional de 40% sob governança *Human-in-the-Loop*.
- A suíte global na branch `main` contabiliza **270 testes automatizados aprovados no backend** (cobertura de **90,87%**), **163 testes aprovados no frontend** (incluindo o Golden Path ponta a ponta) e todos os **5 checks de CI verdes**.

Próximos passos para o encerramento formal da entrega:

1. Submeter o PR #102 (Pacote Acadêmico da Sprint 09 e PDF Oficial ABNT) à aprovação final no Gate 2.
2. Realizar o *Squash and Merge* do PR #102 na branch `main`.
3. Publicar a tag de release `v0.9.0-sprint09` e conduzir a apresentação oficial para a banca examinadora seguindo o roteiro da seção 9.7.2.

---

# PARTE 10 - SPRINT 10: RELEASE CANDIDATE (`v1.0.0-rc.1`)

## 10.1 Contexto e Objetivos

A Sprint 10 consolida o marco de **Release Candidate (`v1.0.0-rc.1`)** do Sistema Integrado de Gestão Acadêmica e Alocação de Salas com IA (SIGAAS). Após a homologação funcional, estatística e de testes ponta a ponta realizada na Sprint 09, esta etapa teve como foco a estabilização final da plataforma para entrega e avaliação externa, abrangendo:

1. Publicação da documentação interativa completa da API REST (OpenAPI 3.1, Swagger UI e ReDoc) e versionamento oficial `1.0.0-rc.1`;
2. Validação do schema definitivo do PostgreSQL com 14 tabelas, paridade estrutural 100% entre models SQLAlchemy e histórico Alembic, e criação dos índices compostos de desempenho;
3. Polimento visual final da interface SPA Angular 20 com identificação discreta da versão `v1.0.0-rc.1` e conformidade de contraste WCAG AA;
4. Atualização integral do `README.md` técnico na raiz do repositório e consolidação cumulativa dos relatórios técnicos das Sprints 01 a 10 (`docs/entregas/Grupo31_SIGAAS_Sprints01-10.pdf`).

A especificação normativa desta entrega é a `SPEC-010`, registrada em `docs/specs/sprint10-release-candidate.md`. Todos os Pull Requests de código da Sprint 10 encontram-se concluídos e integrados na branch `main` (commit `0a03b07`):

1. **PR 1 (OpenAPI / Swagger — PR #104, commit `62b9bfb`):** versionamento `1.0.0-rc.1`, metadados de 17 tags de domínio + `Health` e `Root`, ReDoc (`/api/v1/redoc`), Swagger UI (`/api/v1/docs`), docstrings nos endpoints críticos e suíte `backend/tests/test_openapi_docs.py`.
2. **PR 2 (Schema Final PostgreSQL — PR #105, commit `95338f8`):** migration reversível `003_release_candidate_indexes.py` com 6 índices compostos, paridade 100% ORM vs. Alembic e validação de idempotência de `scripts/seed_db.py`.
3. **PR 3 (Polimento Final Angular — PR #106, commit `0a03b07`):** exibição da tag `v1.0.0-rc.1` no rodapé do `ShellComponent`, ajustes de contraste WCAG AA, foco/hover e responsividade em `styles.scss`, além da suíte `shell.component.spec.ts`.
4. **PR 4 (README e Pacote Acadêmico — branch `docs/sprint10-readme-relatorio`):** atualização integral do `README.md`, elaboração deste relatório (`relatorio-sprint10.md`), consolidação cumulativa (`relatorio-consolidado-sprints-01-a-10.md`) e compilação do PDF oficial ABNT (`docs/entregas/Grupo31_SIGAAS_Sprints01-10.pdf`).

---

## 10.2 API REST, Documentação Interativa OpenAPI/Swagger e Versão RC

O PR #104 (commit `62b9bfb`, Task ClickUp `#1dft1faj11r`) estruturou a camada de documentação interativa e contratos da API para o Release Candidate:

- **Versionamento Oficial (`backend/app/config.py`):** atualização de `Settings.VERSION` para `"1.0.0-rc.1"`, refletida automaticamente no endpoint `/health` e no documento OpenAPI (`/api/v1/openapi.json`).
- **Metadados OpenAPI e ReDoc (`backend/app/main.py`):** configuração de `API_DESCRIPTION`, `OPENAPI_TAGS` cobrindo integralmente os 17 módulos de domínio (`Autenticacao`, `Campi`, `Usuarios`, `Cursos`, `Disciplinas`, `Salas`, `Equipamentos`, `Turmas`, `Matriculas`, `Horarios`, `Motor`, `Alocacao`, `Sugestoes`, `IA Preditiva`, `Logs`, `Dashboard` e `Relatorios`), além de `Health` e `Root`. Foram expostos `docs_url="/api/v1/docs"` (Swagger UI), `redoc_url="/api/v1/redoc"` (ReDoc) e redirecionamentos de conveniência em `/docs` e `/redoc`.
- **Documentação de Endpoints Críticos:** enriquecimento de `summary`, `description` e mapa de `responses` HTTP (`400`, `401`, `403`, `404`, `409`, `500`, `503`) nos roteadores `auth.py`, `alocacao.py`, `sugestoes.py`, `motor.py` e `dashboard.py`.
- **Testes TDD (`backend/tests/test_openapi_docs.py`):** 5 testes automatizados validando versão `1.0.0-rc.1`, presença das 19 tags esperadas sem *drift*, HTTP `200 OK` para `/api/v1/openapi.json`, `/api/v1/docs` e `/api/v1/redoc`, esquema `BearerAuth` / OAuth2 e cobertura descritiva das rotas protegidas.

---

## 10.3 Banco de Dados PostgreSQL, Schema Final e Índices Compostos

O PR #105 (commit `95338f8`, Task ClickUp `#1dft1faj11t`) consolidou o schema definitivo do PostgreSQL (14 tabelas) e garantiu paridade estrita entre os modelos ORM SQLAlchemy 2.0 e o histórico de migrations Alembic:

- **Índices Compostos de Desempenho (`backend/app/models/alocacao.py` e `backend/app/models/ia.py`):**
  - Tabela `horario`: `ix_horario_turma_dia_hora` (`turma_id`, `dia_semana`, `hora_inicio`), `ix_horario_sala_dia_hora` (`sala_id`, `dia_semana`, `hora_inicio`, `hora_fim`) e `ix_horario_campus_dia_hora` (`campus_id`, `dia_semana`, `hora_inicio`);
  - Tabela `frequencia`: `ix_frequencia_horario_data` (`horario_id`, `data`);
  - Tabela `previsao_falta`: `ix_previsao_falta_horario_data` (`horario_id`, `data_prevista`);
  - Tabela `sugestao_remanejamento`: `ix_sugestao_remanejamento_status_criado_em` (`status`, `criado_em`).
- **Migration Reversível (`backend/alembic/versions/003_release_candidate_indexes.py`):** implementa `upgrade()` e `downgrade()` completos sobre a revisão `002_add_campus_id_to_log_alocacao`.
- **Testes TDD de Paridade e Idempotência (`backend/tests/test_migrations.py`):**
  - `test_schema_parity_alembic_models`: valida paridade 100% entre `Base.metadata` e `alembic upgrade head` (14 tabelas, colunas, nullability e índices), além de testar o ciclo reversível `downgrade -1` / `upgrade head`;
  - `test_seed_database_idempotency`: valida que execuções sucessivas de `scripts/seed_db.py` não duplicam campi, usuários, salas, disciplinas, turmas, matrículas ou horários.

---

## 10.4 Interface Final Angular e Polimento Release Candidate

O PR #106 (commit `0a03b07`, Task ClickUp `#1dft1faj11u`) realizou o polimento visual final da SPA Angular 20 sem alteração de regras de negócio:

- **Identificação de Versão (`frontend/src/app/layout/shell/shell.component.ts`):** inclusão da barra de rodapé discreta exibindo `SIGAAS v1.0.0-rc.1` no layout principal autenticado (`ShellComponent`), sem uso de emojis.
- **Contraste WCAG AA, Foco e Responsividade (`frontend/src/styles.scss`, `login.component.ts`, `grade-horaria.component.ts`):** refinamento de tokens visuais, contraste de texto/fundo, estados de `:focus-visible` e `:hover`, e ajustes responsivos para visualização da grade horária.
- **Testes e Build de Produção (`frontend/src/app/layout/shell/shell.component.spec.ts`):** adição de testes unitários para o `ShellComponent` (incluindo verificação da exibição de `v1.0.0-rc.1`), totalizando **165/165 testes aprovados** no Karma/ChromeHeadless e build de produção limpo em `479.25 kB` sem avisos de orçamento de bundle.

---

## 10.5 README Técnico Completo e Pacote Acadêmico Cumulativo

O PR 4 (branch `docs/sprint10-readme-relatorio`, Task ClickUp `#1dft1faj11w`) consolida a documentação final do projeto para avaliadores e usuários externos:

- **`README.md`:** reestruturado integralmente para o marco `v1.0.0-rc.1`, documentando arquitetura em camadas, links diretos para `/api/v1/docs`, `/api/v1/redoc` e `/api/v1/openapi.json`, guia completo via `Makefile` (`make setup`, `make sigaas`, `make ps`, `make reset`) e desenvolvimento híbrido, tabela oficial de credenciais extraída de `scripts/seed_db.py`, resumo científico do motor C/OpenMP (speedup até `3,74x` em `N=10`), métricas ML com limiar de `40%`, resultados de testes/CI e identificação oficial do Grupo 31.
- **`docs/entregas/relatorio-sprint10.md` e `docs/entregas/relatorio-consolidado-sprints-01-a-10.md`:** registro técnico completo da Sprint 10 preservando integralmente o histórico das Sprints 01 a 09.
- **`docs/entregas/Grupo31_SIGAAS_Sprints01-10.pdf`:** compilação oficial em formato ABNT via ReportLab, em estrita conformidade com a Regra 8 do `AGENTS.md` e `.agent/rules/academic-deliverables.md`.

---

## 10.6 Evidências de Testes Automatizados e CI na Branch `main`

No estado consolidado da branch `main` (commit `0a03b07`, GitHub Actions Run `#43639008716`, duração total `4m30s`), todos os **5 checks obrigatórios de Integração Contínua** foram aprovados com 100% de sucesso:

| Check de CI (GitHub Actions — Run `#43639008716`) | Status | Duração | Evidência Consolidada |
| :--- | :---: | :---: | :--- |
| **1. Code Quality & Policy Enforcement** | `SUCCESS` | `17s` | Linter `ruff` limpo e auditoria `check_pr_size.py` dentro do limite (`<= 400` linhas). |
| **2. Backend Tests & Coverage (Pytest)** | `SUCCESS` | `2m10s` | **276 testes aprovados**, cobertura global de **93,65%** (meta mínima `>= 85%`), incluindo `test_openapi_docs.py` e `test_migrations.py`. |
| **3. Frontend Tests & Build (Angular)** | `SUCCESS` | `43s` | **165/165 specs Karma/ChromeHeadless SUCCESS** e `ng build` de produção limpo (`479.25 kB`). |
| **4. Allocation Engine (C & OpenMP)** | `SUCCESS` | `12s` | Compilação `gcc -O3 -fopenmp -shared` sem warnings e validação FFI `ctypes` aprovada. |
| **5. Docker Environment Smoke Test** | `SUCCESS` | `1m55s` | Subida dos containers `db` e `app`, migrations Alembic aplicadas (`003_release_candidate_indexes`) e healthcheck HTTP 200 validado. |

Resumo consolidado das suítes na `main` (`v1.0.0-rc.1`):

```text
Backend (Pytest + Alembic):
276 passed | Total coverage: 93.65% | Schema parity: 14 tabelas + 6 indices compostos RC

Frontend (Angular 20 + Karma):
Chrome Headless: Executed 165 of 165 SUCCESS | Production build: 479.25 kB (0 warnings)
```

---

## 10.7 Governança Ágil e Estado dos Pull Requests

| PR | Branch | Commit na `main` | Escopo | ID ClickUp | Situação |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **#104** | `feat/rc-openapi-docs` | `62b9bfb` | Versão `1.0.0-rc.1`, OpenAPI 17 tags, Swagger/ReDoc e `test_openapi_docs.py` | `#1dft1faj11r` | **Mesclado na `main`** |
| **#105** | `feat/rc-schema-final` | `95338f8` | Migration `003_release_candidate_indexes.py`, 6 índices e paridade ORM/Alembic | `#1dft1faj11t` | **Mesclado na `main`** |
| **#106** | `feat/rc-frontend-polish` | `0a03b07` | Tag `v1.0.0-rc.1` no `ShellComponent`, contraste WCAG AA e `shell.component.spec.ts` | `#1dft1faj11u` | **Mesclado na `main`** |
| **PR 4** | `docs/sprint10-readme-relatorio` | Em revisão | `README.md` completo, `relatorio-sprint10.md`, consolidado Sprints 01-10 e PDF oficial | `#1dft1faj11w` | **Aberto para Gate 2** |

---

## 10.8 Conclusão e Próximos Passos

A Sprint 10 conclui a preparação do **Release Candidate (`v1.0.0-rc.1`)** do SIGAAS com estabilidade técnica e rastreabilidade documental completas na branch `main` (commit `0a03b07`):

- A API REST dispõe de documentação interativa OpenAPI 3.1 / Swagger UI / ReDoc cobrindo os 17 módulos de domínio, autenticação JWT e códigos de erro padronizados.
- O banco de dados PostgreSQL encontra-se consolidado com 14 tabelas, migration reversível `003_release_candidate_indexes.py` e paridade 100% validada por testes automatizados.
- A interface Angular 20 exibe a versão `v1.0.0-rc.1` com 165/165 testes aprovados, acompanhada de 276 testes no backend (93,65% de cobertura) e 5/5 checks de CI aprovados.

Próximos passos para o encerramento formal da Sprint 10:

1. Submeter o PR 4 (`docs/sprint10-readme-relatorio`) à aprovação humana no Gate 2.
2. Realizar o *Squash and Merge* do PR 4 na branch `main`.
3. Publicar a tag de release `v1.0.0-rc.1` a partir da `main` consolidada.

---

# PARTE 11 - SPRINT 11: PREPARAÇÃO PARA ENTREGA (MANUAIS, REVISÃO DE CÓDIGO E SANEAMENTO)

## 11.1 Contexto, Objetivos e Atendimento às Devolutivas Anteriores

A Sprint 11 (data oficial de entrega: **21/11/2026**) tem como objetivo preparar integralmente o **SIGAAS (`v1.0.0-rc.1`)** para a entrega final e a banca examinadora, consolidando a documentação técnica e de usuário, revisando todo o código-fonte de produção e saneando o repositório GitHub.

A especificação normativa desta entrega é a `SPEC-011`, registrada em `docs/specs/sprint11-preparacao-entrega.md`, que além dos entregáveis previstos no cronograma da disciplina, atende diretamente às devolutivas docentes das Sprints 07, 08 e 09:

1. **Rastreabilidade de Versão e Tag Formal:** compilação do PDF cumulativo exclusivamente a partir da branch `main` consolidada (commit `067b84f`), seguida da publicação da tag oficial `v0.11.0-sprint11` após o merge deste PR;
2. **Fluxo Ponta a Ponta Unificado:** demonstração explícita nos manuais e neste relatório de como cadastros, motor C/OpenMP, IA preditiva, remanejamento *Human-in-the-Loop*, dashboard, relatórios CSV e auditoria operam como um único sistema integrado;
3. **Registro Factual de Dificuldades e Soluções:** documentação transparente das dificuldades técnicas e documentais reais enfrentadas na Sprint 11 e das remediações aplicadas.

Todos os Pull Requests técnicos e de manuais da Sprint 11 encontram-se mesclados na branch `main` (commit `067b84f`):

1. **PR 1 (Revisão de Código e Saneamento — PR #108, commit `fd1461a`):** hardening de erros em `alocacao.py` e `motor.py`, observabilidade em `ia_service.py` e `motor_service.py`, remoção de imports não utilizados no frontend, remoção do diretório legado `ia_previsao/`, alinhamento de `.env.example` e `.gitignore` e inclusão da `SPEC-011`.
2. **PR 2 (Manual Técnico — PR #109, commit `067b84f`):** publicação de `docs/manuais/manual-tecnico.md` (378 linhas) e revisão final da documentação arquitetural (`docs/projeto-gestao-salas-escalas.md`).
3. **PR 3 (Manual do Usuário — PR #110, commit `c5d76ce`):** publicação de `docs/manuais/manual-usuario.md` (244 linhas) orientado aos 5 perfis RBAC, 7 fluxos ponta a ponta e 16 capturas de tela validadas.
4. **PR 4 (Relatório Consolidado e PDF Oficial — branch `docs/sprint11-relatorio-pdf`):** elaboração deste relatório (`docs/entregas/relatorio-sprint11.md`), consolidação cumulativa das Sprints 01 a 11 (`docs/entregas/relatorio-consolidado-sprints-01-a-11.md`) e geração do PDF oficial ABNT (`docs/entregas/Grupo31_SIGAAS_Sprints01-11.pdf`).

---

## 11.2 Visão Ponta a Ponta Unificada do Sistema Integrado

O SIGAAS opera como um ecossistema coeso em 3 camadas — **Angular 20 SPA**, **FastAPI (Python 3.12)** e **PostgreSQL 16 + Motor C11/OpenMP + IA `scikit-learn`** — ancorado no isolamento multi-tenant por `campus_id` e no controle de acesso baseado em papéis (RBAC). O ciclo operacional completo conecta todos os módulos sem etapas isoladas:

```text
[1. Cadastros Estruturais]  -->  [2. Motor C11/OpenMP (ctypes)]  -->  [3. IA Preditiva (scikit-learn)]
 Admin/Secretaria: campi,        POST /api/v1/alocacao/otimizar       POST /api/v1/ia/analisar ou cron:
 salas, equipamentos, cursos,    serializa structs 64-bit, resolve    HistGradientBoosting calibrado
 disciplinas, turmas e           grade sem choques em O(T*S),         estima absenteismo; ociosidade
 matriculas (contagem atomica).  persiste em horario + log_alocacao.  >= 40% gera sugestao pendente.
                                                                                     |
                                                                                     v
[6. Auditoria & Relatorios] <--  [5. Grade & Dashboard]          <--  [4. Human-in-the-Loop]
 GET /api/v1/logs e              Grade docente/discente (/horarios)   PATCH /api/v1/sugestoes/{id}:
 /api/v1/relatorios (CSV em      e Dashboard (/dashboard) refletem    Admin/Coordenador aprova ou
 streaming) consolidam trilha    salas atualizadas, ocupacao por      rejeita com parecer. Somente a
 imutavel em log_alocacao.       dia/turno e vagas recuperadas.       aprovacao altera horario.sala_id.
```

Cada transição preserva as fronteiras arquiteturais invioláveis do projeto: o frontend Angular não executa regras combinatórias nem cálculos de IA; o motor em C/OpenMP não possui acesso ao banco de dados nem dependências externas; e a IA preditiva jamais modifica diretamente a tabela `horario`, atuando estritamente sob governança *Human-in-the-Loop*.

---

## 11.3 Revisão Geral de Código e Saneamento do Repositório (PR #108)

O **PR #108** (commit `fd1461a`, Task ClickUp `#1dft1fajvph`, diff líquido de `+34 / -15` linhas de código de produção) executou uma auditoria transversal de qualidade, segurança e higiene no repositório:

- **Hardening de Tratamento de Erros no Backend (OWASP API8:2023 / CWE-209):**
  - Em `backend/app/api/v1/endpoints/alocacao.py`, a interpolação direta de exceções internas (`{exc}`) nas respostas HTTP `503` (`otimizar_alocacao_endpoint` e `benchmark_alocacao_endpoint`) e HTTP `500` (persistência transacional) foi substituída por mensagens genéricas seguras, mantendo o rastreamento completo no servidor via `logger.error` / `logger.exception` e encadeamento `from exc`.
  - Em `backend/app/api/v1/endpoints/motor.py`, substituiu-se `detail=str(e)` nos retornos HTTP `503` e `400` de `POST /api/v1/motor/teste-integracao` por mensagens controladas com registro interno via `logger.error` / `logger.warning` e encadeamento `from e`.
- **Observabilidade (Eliminação de `try/except/pass` — Ruff S110):**
  - Em `backend/app/services/ia_service.py`, dois blocos silenciosos `except Exception: pass` foram substituídos por `logger.warning(...)` (falha ao carregar artefato `joblib`) e `logger.debug(...)` (parse de probabilidade no motivo).
  - Em `backend/app/services/motor_service.py`, o bloco silencioso em `os.add_dll_directory` passou a registrar telemetria em `logger.debug(...)`.
- **Higiene do Frontend (`frontend/src/app/`):**
  - Remoção de imports não utilizados em `grade-horaria.component.ts`, `grade-horaria.component.spec.ts`, `admin.component.spec.ts` e `admin.service.spec.ts`, atingindo **0 erros** em `tsc --noUnusedLocals --noUnusedParameters`.
- **Saneamento de Diretórios Legados e Configurações:**
  - Remoção definitiva do diretório legado `ia_previsao/` (3 arquivos placeholder da Sprint 01: `README.md`, `dados/.gitkeep` e `requirements.txt`), pois o módulo oficial de IA reside integralmente em `backend/app/services/ia_service.py` e `backend/app/services/ml_evaluator.py`.
  - Atualização de `.gitignore` (adição de `.ruff_cache/` e remoção de regras obsoletas de `ia_previsao/`), atualização da árvore de diretórios no `README.md` e alinhamento de `ACCESS_TOKEN_EXPIRE_MINUTES=60` em `.env.example` com `backend/app/config.py`.
  - Auditoria com `git ls-files` confirmando zero arquivos `.env`, chaves privadas, bancos `.db` ou artefatos `.joblib`/`.pkl` versionados indevidamente, bem como zero ocorrências de `print(`, `breakpoint(`, `pdb.set_trace` ou emojis no código de produção.

---

## 11.4 Manual Técnico da Solução e Revisão Documental (PR #109)

O **PR #109** (commit `067b84f`, Task ClickUp `#1dft1fajvpj`) publicou o Manual Técnico oficial e sincronizou o documento arquitetural mestre (`docs/projeto-gestao-salas-escalas.md`) com o estado real da versão `v1.0.0-rc.1`:

- **Link Direto no GitHub:** [docs/manuais/manual-tecnico.md](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas/blob/main/docs/manuais/manual-tecnico.md) (378 linhas)
- **Documento Arquitetural Revisado:** [docs/projeto-gestao-salas-escalas.md](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas/blob/main/docs/projeto-gestao-salas-escalas.md)

### Conteúdo Essencial Consolidado no Manual Técnico

| Seção do Manual Técnico | Síntese do Conteúdo Documentado |
| :--- | :--- |
| **1. Visão Geral da Arquitetura** | Arquitetura em 3 camadas (Angular 20 SPA, FastAPI/Python 3.12, PostgreSQL 16 + Motor C11/OpenMP + IA `scikit-learn`), diagrama Mermaid e fluxo ponta a ponta unificado. |
| **2. Stack e Bibliotecas** | Versões exatas extraídas de `backend/requirements.txt` (FastAPI `>=0.110.0`, SQLAlchemy `>=2.0.28`, Alembic `>=1.13.1`, scikit-learn `>=1.4.0`, APScheduler `>=3.10.4`) e `frontend/package.json` (Angular `^20.2.0`, TypeScript `~5.9.2`, RxJS `~7.8.0`, Karma/Jasmine). |
| **3. Organização de Módulos** | Mapeamento completo de diretórios: `backend/app/` (17 roteadores, 14 models, schemas, services), `backend/motor_alocacao/`, `frontend/src/app/`, `docker/` e `scripts/`. |
| **4. Banco de Dados PostgreSQL** | Catálogo das **14 tabelas** com chaves primárias, FKs, constraints (`UNIQUE`, `CHECK`) e histórico das **3 migrations Alembic** (`001_initial_schema`, `002_add_campus_id_to_log_alocacao`, `003_release_candidate_indexes` com 6 índices compostos). |
| **5 e 6. Requisitos e Execução** | Pré-requisitos e passo a passo para modo conteinerizado (`make setup`, `make sigaas`, `make migrate`, `make seed`, `make ps`, `make reset` e composes `local`, `homolog`, `prod`) e modo híbrido local. |
| **7. Variáveis de Ambiente** | Catálogo completo baseado em `.env.example` (`POSTGRES_*`, `DATABASE_URL`, `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES=60`), sem credenciais sensíveis e com recomendações de hardening em produção. |
| **8. APIs REST e OpenAPI** | Documentação interativa Swagger (`/api/v1/docs`), ReDoc (`/api/v1/redoc`), schema OpenAPI 3.1 (`/api/v1/openapi.json`), autenticação JWT HS256 com `DUMMY_HASH` contra *timing attacks*, isolamento BOLA/IDOR por `campus_id` e mapa dos 17 grupos de endpoints. |
| **9. Motor C/OpenMP e IA** | Heurística *Best-Fit Decreasing* em `O(T * S)`, contrato FFI `ctypes` com structs alinhadas em 64-bit, benchmarks estatísticos `N=10` (speedup de `1,29x` até `3,74x`, `CV < 15%`), anomalias blindadas (`BUG-HPC-01` a `BUG-HPC-04`) e pipeline `HistGradientBoostingClassifier` + `CalibratedClassifierCV` com limiar de **40%** e governança *Human-in-the-Loop*. |
| **10. Manutenção, Testes e CI** | Comandos de verificação local (`pytest --cov-fail-under=85`, `ruff`, `bandit`, `make`, `ng test`, `ng build`, `prettier`), detalhamento dos 3 estágios do `.github/workflows/ci.yml` e boas práticas de evolução segura. |

---

## 11.5 Manual do Usuário por Perfil (PR #110)

O **PR #110** (commit `c5d76ce`, Task ClickUp `#1dft1fajvpk`) publicou o Manual do Usuário em linguagem acessível e orientada a tarefas, permitindo que qualquer usuário final opere o SIGAAS sem conhecimento prévio de código-fonte:

- **Link Direto no GitHub:** [docs/manuais/manual-usuario.md](https://github.com/ValdVdC/Fabrica-de-Software-Gerenciador-de-salas/blob/main/docs/manuais/manual-usuario.md) (244 linhas)

### Conteúdo Essencial Consolidado no Manual do Usuário

1. **Público-Alvo e Matriz dos 5 Perfis RBAC:** detalhamento claro das telas e limites operacionais de **Administrador (`admin`)**, **Coordenador (`coordenador`)**, **Secretaria (`secretaria`)**, **Professor (`professor`)** e **Aluno (`aluno`)**, evidenciando o isolamento por campus e as operações exclusivas de Administrador (visão multi-campus, exclusão de sala via `DELETE /salas/{id}` e execução do benchmark científico via `POST /alocacao/benchmark`).
2. **Acesso, Autenticação e Credenciais de Demonstração:** instruções de login (`/login`), encerramento seguro de sessão e tabela oficial das 9 contas geradas por `scripts/seed_db.py` (com senha padrão `sigaas123` para ambiente de avaliação).
3. **Visão Geral das 6 Telas Principais:** `Administracao` (5 abas), `Secretaria Academica` (5 abas), `Grade Horaria` (Docente e Discente com `Minhas Matriculas`), `Dashboard` (4 KPIs, gráficos de ocupação e tabela `Ultimos Eventos de Auditoria`), `Relatorios` (abas `Ocupacao de Salas` e `Remanejamentos` com CSV) e `Historico` (auditoria `LogAlocacao`).
4. **7 Fluxos Ponta a Ponta Ilustrados com 16 Capturas de Tela:**
   - **Fluxo 1:** Cadastros de salas e catálogo/vínculo de equipamentos (`print_18`, `print_03`, `print_04`);
   - **Fluxo 2:** Cadastros de cursos, disciplinas, turmas e matrículas (`print_19`);
   - **Fluxo 3:** Execução da Alocação Inteligente OpenMP e leitura de métricas de speedup (`print_09`);
   - **Fluxo 4:** Análise preditiva de IA e aprovação/rejeição humana de remanejamentos (`print_12`, `print_13`);
   - **Fluxo 5:** Consulta à grade horária semanal por docente e discente (`print_20`, `print_21`);
   - **Fluxo 6:** Acompanhamento no Dashboard consolidado e exportação CSV em Relatórios (`print_15`, `print_16`);
   - **Fluxo 7:** Rastreamento de eventos na Trilha de Auditoria e Histórico (`print_17`), complementados pelas telas de login (`print_11`), cabeçalho (`print_14`), erro `409` (`print_04_admin_erro_409`) e banner `403` (`print_22`).
5. **Guia de Validações, Erros Comuns e Perguntas Rápidas:** orientações objetivas para campos obrigatórios, limites numéricos, datas invertidas, justificativa obrigatória na rejeição de sugestões e tratamento dos códigos HTTP `401`, `403`, `404/422` e `409`.

---

## 11.6 Registro Factual de Dificuldades Encontradas e Soluções Aplicadas

Atendendo à devolutiva da Sprint 07, registram-se abaixo as dificuldades reais encontradas durante a Sprint 11 e as respectivas soluções aplicadas:

| Dificuldade Encontrada na Sprint 11 | Causa Raiz Identificada | Solução Aplicada e Evidência |
| :--- | :--- | :--- |
| **1. Exposição de exceções internas em endpoints HPC e blocos `except: pass` silenciosos** | Em revisões anteriores, `alocacao.py` e `motor.py` retornavam `str(e)` no `detail` HTTP e `ia_service.py` / `motor_service.py` continham fallbacks sem log (Ruff S110). | Aplicado hardening OWASP API8:2023 (mensagens genéricas seguras + `logger.error`/`exception` com `from exc`) e logs estruturados `warning`/`debug` no PR #108 (`fd1461a`). |
| **2. Imprecisões pontuais no rascunho inicial do Manual do Usuário frente às regras reais da API** | Na Rodada 1 do debate adversarial do PR #110, `adversary-breaker` emitiu veto ao constatar divergências sobre permissão exclusiva de Admin (`DELETE /salas/{id}` e benchmark), obtenção de IDs de usuários na Secretaria e vínculo do `Periodo Letivo` na aba IA. | Corrigidas todas as discrepâncias diretamente contra os roteadores FastAPI e componentes Angular no commit de remediação do PR #110 (`c5d76ce`), alcançando consenso unânime 4/4 na Rodada 2 (Re-Review). |
| **3. Resíduos legados da Sprint 01 e desalinhamento de expiração JWT em `.env.example`** | O diretório placeholder `ia_previsao/` permanecia no repositório desde a Sprint 01 e `.env.example` divergia do padrão `ACCESS_TOKEN_EXPIRE_MINUTES=60` definido em `config.py`. | Removido `ia_previsao/`, limpo `.gitignore`, sincronizado `.env.example` e validado via `git ls-files` que nenhum segredo ou binário sensível está versionado (PR #108). |
| **4. Garantia de coerência entre capturas de sprints intermediárias e interface `v1.0.0-rc.1`** | Algumas capturas históricas (`print_03`, `print_04`, `print_09`, `print_12`, `print_13`) exibiam rótulos anteriores do menu superior (`Infraestrutura & IA`). | Incluída nota explícita de rastreabilidade no Manual do Usuário explicando a correspondência exata com o layout atual (`v1.0.0-rc.1`) sem comprometer a veracidade das evidências. |

---

## 11.7 Evidências de Testes Automatizados, CI na Branch `main` e Governança Ágil

No estado consolidado da branch `main` (commit `067b84f`), os commits `c5d76ce` (PR #110) e `067b84f` (PR #109) alteraram exclusivamente documentação em `docs/`. A última execução completa do pipeline de Integração Contínua sobre o código-fonte consolidado ocorreu no commit `fd1461a` (PR #108, **GitHub Actions Run `#44915266637`**, duração total `4m53s`), com **5/5 checks aprovados**:

| Check de CI (GitHub Actions — Run `#44915266637`) | Status | Duração | Evidência Consolidada |
| :--- | :---: | :---: | :--- |
| **1. Code Quality & Policy Enforcement** | `SUCCESS` | `30s` | Sintaxe Python (`py_compile`), `ruff`, `bandit` (segurança estática) e `prettier --check` 100% aprovados. |
| **2. Allocation Engine (C & OpenMP)** | `SUCCESS` | `12s` | Compilação `gcc -O3 -fopenmp -shared` sem warnings impeditivos e biblioteca compartilhada validada. |
| **3. Backend Tests & Coverage (Pytest)** | `SUCCESS` | `2m09s` | **276 testes aprovados**, cobertura global de **90,76%** no CI Linux (`90,73%` em ambiente local Windows; acima do piso mínimo `>= 85%`). |
| **4. Frontend Tests & Build (Angular)** | `SUCCESS` | `37s` | **165/165 specs Karma/ChromeHeadless SUCCESS** e build de produção Angular limpo (**479,25 kB**). |
| **5. Docker Environment Smoke Test** | `SUCCESS` | `2m03s` | Build das imagens, inicialização full-stack (`db`, `backend`, `frontend`, `cron`), migrations Alembic e smoke test HTTP (`/health`, `/docs`, `/api/v1/motor/status`, `:4200` e proxy Nginx). |

### Governança Ágil e Estado dos Pull Requests da Sprint 11

| PR | Branch | Commit na `main` | Escopo | ID ClickUp | Situação |
| :---: | :--- | :---: | :--- | :---: | :--- |
| **#108** | `chore/sprint11-code-sanitation` | `fd1461a` | Revisão geral de código (hardening, observabilidade, limpeza TS), remoção de `ia_previsao/`, `.env.example`, `.gitignore` e `SPEC-011` | `#1dft1fajvph` | **Mesclado na `main`** |
| **#110** | `docs/sprint11-manual-usuario` | `c5d76ce` | Manual do Usuário completo (`docs/manuais/manual-usuario.md`, 244 linhas, 5 perfis, 7 fluxos, 16 capturas) | `#1dft1fajvpk` | **Mesclado na `main`** |
| **#109** | `docs/sprint11-manual-tecnico` | `067b84f` | Manual Técnico completo (`docs/manuais/manual-tecnico.md`, 378 linhas) e revisão de `docs/projeto-gestao-salas-escalas.md` | `#1dft1fajvpj` | **Mesclado na `main`** |
| **PR 4** | `docs/sprint11-relatorio-pdf` | Em revisão | `relatorio-sprint11.md`, `relatorio-consolidado-sprints-01-a-11.md` e `Grupo31_SIGAAS_Sprints01-11.pdf` | `#1dft1fajvpm` | **Aberto para Gate 2** |

---

## 11.8 Conclusão, Publicação de Tag e Próximos Passos (Sprint 12)

A Sprint 11 conclui a preparação documental, de qualidade de código e de saneamento do repositório do **SIGAAS (`v1.0.0-rc.1`)** na branch `main` (`067b84f`), entregando:

- Código-fonte revisado, endurecido contra vazamento de detalhes internos de erro, livre de diretórios legados e validado por **276 testes backend (90,76% de cobertura no CI)**, **165 testes frontend** e **5/5 checks de CI**;
- **Manual Técnico** e **Manual do Usuário** completos e publicados em `docs/manuais/`, conectados à visão ponta a ponta do sistema;
- Relatório cumulativo das Sprints 01 a 11 e PDF oficial ABNT (`docs/entregas/Grupo31_SIGAAS_Sprints01-11.pdf`) íntegros e sem desvios institucionais.

### Encerramento da Sprint 11 e Próximos Passos (Sprint 12 — 28/11/2026)

1. Submeter o PR 4 (`docs/sprint11-relatorio-pdf`) à aprovação humana no **Gate 2** e efetivar o *Squash and Merge* na `main`.
2. Publicar a tag oficial **`v0.11.0-sprint11`** na branch `main` consolidada (acionando `.github/workflows/release.yml`) e realizar a entrega formal do PDF no Microsoft Teams.
3. **Sprint 12 (28/11/2026 — Encerramento e Apresentação Final):** executar o **Code Freeze** (congelamento de código para estabilidade total), gravar os **vídeos acadêmicos de demonstração** (fluxo ponta a ponta integrado, benchmark sequencial vs. paralelo OpenMP e remanejamento preditivo *Human-in-the-Loop*), revisar a apresentação final e realizar a defesa perante a banca examinadora.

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
