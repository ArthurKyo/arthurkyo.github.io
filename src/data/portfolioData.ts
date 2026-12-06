export interface ArchitectureNode {
  id: string;
  label: string;
  protocol: string;
  latency: string;
  samplePayload: string;
  detail: string;
}

export interface ApiEndpointPreview {
  method: 'GET' | 'POST' | 'PUT';
  path: string;
  access: string;
  status: string;
  response: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: 'saas' | 'backend' | 'web';
  categoryLabel: string;
  year: string;
  accent: string;
  summary: string;
  engineeringHighlight: string;
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  bannerUrl?: string;
  demoGifUrl?: string;
  apiPreview?: ApiEndpointPreview[];
  facts: string[];
  architectureFlow: ArchitectureNode[];
}

export interface SecondaryRepoItem {
  id: string;
  name: string;
  kind: string;
  description: string;
  stack: string[];
  repoUrl: string;
}

export interface TechItem {
  id: string;
  name: string;
  group: 'backend' | 'security' | 'frontend' | 'quality' | 'learning';
  groupLabel: string;
  status: 'production' | 'studying';
  projects: string[];
  howUsed: string;
}

export interface PrincipleItem {
  title: string;
  body: string;
  evidence: string;
}

export interface CapabilityTrack {
  id: 'backend' | 'fullstack' | 'security';
  label: string;
  headline: string;
  summary: string;
  deliverables: string[];
  proofProjects: string[];
}

export const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260618_174853_aac61aa2-0f3f-4cf1-bc78-7f657dd11164.mp4';

export const PROFILE = {
  name: 'Arthur Pereira da Costa',
  handle: 'ArthurKyo',
  role: 'Full-Stack · Back-end & Engenharia de Sistemas',
  availability: 'Disponível para estágio ou dev júnior',
  avatarUrl: 'https://avatars.githubusercontent.com/u/101026580?v=4',
  githubUrl: 'https://github.com/ArthurKyo',
  linkedinUrl: 'https://www.linkedin.com/in/arthur-kyo/',
  // Preencha com seu e-mail profissional quando desejar exibi-lo publicamente
  email: '',
  bioShort:
    'Desenvolvedor Full-Stack focado em back-end de alta performance, segurança auditável, integração com hardware e interfaces em movimento — transformando regras complexas em produtos reais.',
  focusAreas: [
    'Back-end & APIs REST',
    'Segurança & Hardware',
    'Front-end Criativo',
  ],
};

export const CAPABILITY_TRACKS: CapabilityTrack[] = [
  {
    id: 'backend',
    label: 'Back-end & APIs',
    headline: 'APIs previsíveis, modelagem relacional sólida e regras de negócio isoladas.',
    summary:
      'Desenvolvimento de serviços REST com contratos tipados, migrations versionadas, rotação de tokens, webhooks idempotentes e cobertura de testes automatizados.',
    deliverables: [
      'Python 3.12, FastAPI, SQLAlchemy 2, PostgreSQL 16 e Alembic',
      'Node.js 22, Express, node:sqlite e Server-Sent Events ao vivo',
      'Regras financeiras com multa, juros, split de pagamento e estorno',
    ],
    proofProjects: ['Auth API Multistack', 'FitManager'],
  },
  {
    id: 'fullstack',
    label: 'Produto Full-Stack',
    headline: 'Entrega de ponta a ponta: do banco de dados à interface responsiva e PWA.',
    summary:
      'Experiência construindo sistemas usados em operação real, com sincronização offline-first, geração de relatórios em PDF, animações nativas e validação E2E em navegador.',
    deliverables: [
      'React 18, TypeScript em modo estrito, Vite, Canvas 2D e PWA instalável',
      'Aplicação sem dependências de build com sync diferencial no Supabase',
      'Suítes de verificação com Vitest, Playwright E2E e axe-core',
    ],
    proofProjects: ['FitManager', 'Flaw Medeiros', 'Nexus+ Inclusão Digital'],
  },
  {
    id: 'security',
    label: 'Segurança & Sistemas',
    headline: 'Arquitetura defensiva, controle de acesso granular e integração com hardware.',
    summary:
      'Autenticação tratada como superfície auditável: quarentena IP+e-mail, hash scrypt, MFA step-up, Row Level Security e comunicação direta com protocolos físicos.',
    deliverables: [
      'Integração ao protocolo .fcgi de catracas Control iD via agente local',
      'scrypt+salt, RBAC estrito, auditoria append-only e headers defensivos',
      'Conformidade LGPD com termo, exportação e anonimização de dados',
    ],
    proofProjects: ['Nexus+ Arquitetura', 'FitManager', 'Flaw Medeiros'],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'fitmanager',
    slug: 'fitmanager',
    name: 'FitManager',
    tagline: 'A catraca sabe quem pagou.',
    category: 'saas',
    categoryLabel: 'SaaS + Hardware Bridge',
    year: '2026',
    accent: '#67d4e8',
    summary:
      'Plataforma multi-academia completa integrando catraca Control iD (digital, facial e QR dinâmico de 30s), financeiro com Pix e cartão automáticos via Asaas (split de 0,9% sem custódia), painel ao vivo por Server-Sent Events, CRM de retenção e app PWA do aluno com treinos, cardio GPS e story para Instagram.',
    engineeringHighlight:
      'Motor determinístico de 10 regras na passagem da catraca + API inteira compilada com SQLite em WebAssembly rodando direto no navegador (academia Contrapeso com 150 alunos, 14 meses de histórico e 4 mil passagens), além de vídeos 16:9 e Reels 9:16 gerados via Remotion em câmera 3D.',
    stack: [
      'Node.js 22',
      'Express',
      'node:sqlite',
      'SQLite WASM',
      'React 18',
      'Vite · PWA',
      'Control iD .fcgi',
      'Asaas Pix Split',
      'SSE',
      'Remotion',
    ],
    repoUrl: 'https://github.com/ArthurKyo/fitmanager',
    liveUrl: 'https://arthurkyo.github.io/fitmanager/',
    bannerUrl: 'https://raw.githubusercontent.com/ArthurKyo/fitmanager/main/docs/banner.png',
    demoGifUrl: 'https://raw.githubusercontent.com/ArthurKyo/fitmanager/main/docs/demo.gif',
    facts: [
      'Bridge local responde new_user_identified.fcgi, execute_actions.fcgi e remote_enroll.fcgi',
      '10 validações em ordem estrita: contrato, tolerância 5d, atestado, antipassback e lotação',
      'Financeiro com multa 2%, juros 1%/mês, estorno que reabre fatura e webhook idempotente',
      'CPF único por academia, consentimento biométrico LGPD art. 11 e 19 testes automatizados',
    ],
    architectureFlow: [
      {
        id: 'hardware',
        label: 'Control iD',
        protocol: 'HTTP .fcgi',
        latency: '4 ms',
        samplePayload: 'POST /new_user_identified.fcgi { user_id: 142, portal: 1 }',
        detail:
          'Digital, facial ou QR dinâmico envia identificação em tempo real para o agente local na recepção.',
      },
      {
        id: 'bridge',
        label: 'Bridge Local',
        protocol: 'Node.js 22',
        latency: '7 ms',
        samplePayload: 'bridge.forward({ token: "cid_live", ip: "192.168.1.40" })',
        detail:
          'Responde new_user_identified.fcgi, executa ações remotas (remote_enroll) e envia telemetria.',
      },
      {
        id: 'engine',
        label: 'Motor 10 Regras',
        protocol: 'access.js',
        latency: '2 ms',
        samplePayload: 'evaluateAccess(member) -> { allow: true, rule: "10/10 OK" }',
        detail:
          'Valida cadastro, horário, inadimplência (tolerância 5d), atestado, antipassback e lotação em ordem estrita.',
      },
      {
        id: 'realtime',
        label: 'SSE + Pix Asaas',
        protocol: 'EventStream',
        latency: '11 ms',
        samplePayload: 'event: gate_pass | split: 0.9% -> platform_wallet',
        detail:
          'Recepção vê a passagem ao vivo; aluno bloqueado paga Pix no PWA e o webhook libera a catraca.',
      },
    ],
  },
  {
    id: 'flaw-medeiros',
    slug: 'flaw-medeiros-sistema',
    name: 'Flaw Medeiros',
    tagline: 'CRM clínico sob medida em produção para fisioterapia veterinária.',
    category: 'saas',
    categoryLabel: 'Produto Real + Nuvem RLS',
    year: '2026',
    accent: '#5eead4',
    summary:
      'Sistema criado sob medida para substituir planilhas e cadernos em uma clínica real de reabilitação animal: agenda dia/semana/mês com arrastar para remarcar e agendamento de pacote inteiro, prontuário completo, avaliação clínica (claudicação, propriocepção, goniometria e perimetria comparativa), financeiro com WhatsApp/PDF e relatório de evolução.',
    engineeringHighlight:
      'Zero dependências de build (HTML5, CSS3 e JavaScript ES puro), sincronização offline-first em lotes incrementais a cada 30s com Supabase PostgreSQL + Row Level Security, conformidade LGPD completa e mascote galopando desenhado e animado só com SVG e CSS.',
    stack: [
      'HTML5 / CSS3',
      'JavaScript ES',
      'Supabase',
      'PostgreSQL RLS',
      'PWA Offline',
      'LGPD',
      'SVG Motion',
      'Playwright E2E',
    ],
    repoUrl: 'https://github.com/ArthurKyo/flaw-medeiros-sistema',
    liveUrl: 'https://arthurkyo.github.io/flaw-medeiros-sistema/',
    bannerUrl:
      'https://raw.githubusercontent.com/ArthurKyo/flaw-medeiros-sistema/main/docs/banner.png',
    demoGifUrl:
      'https://raw.githubusercontent.com/ArthurKyo/flaw-medeiros-sistema/main/docs/demo.gif',
    facts: [
      'Sync diferencial a cada 30s com soft-delete e acesso multiusuário (fisioterapeuta + equipe)',
      'Anéis de progresso e "trilha de pegadas" acompanhando cada sessão do pacote',
      'LGPD: consentimento datado, termo impresso, exportação e anonimização preservando histórico',
      'Validado ponta a ponta no Playwright em desktop e iPhone 13 sem erros de JavaScript',
    ],
    architectureFlow: [
      {
        id: 'pwa',
        label: 'App Offline',
        protocol: 'IndexedDB / PWA',
        latency: '1 ms',
        samplePayload: 'localQueue.push({ coll: "sessoes", id: "ses_89" })',
        detail:
          'Funciona sem build step e sem internet na clínica, mantendo fila local de alterações.',
      },
      {
        id: 'diff',
        label: 'Sync em Lotes',
        protocol: 'Delta 30s',
        latency: '28 ms',
        samplePayload: 'upsertBatch(changedOnly, { deleted: false })',
        detail:
          'Compara alterações com o último snapshot enviado e transmite apenas registros modificados.',
      },
      {
        id: 'rls',
        label: 'Supabase RLS',
        protocol: 'PostgreSQL',
        latency: '19 ms',
        samplePayload: 'POLICY clinic_isolation USING (auth.uid() IN clinic_members)',
        detail:
          'Row Level Security garante isolamento estrito por clínica autenticada mesmo usando chave pública.',
      },
      {
        id: 'clinical',
        label: 'Relatórios & LGPD',
        protocol: 'PDF / Anonimização',
        latency: '9 ms',
        samplePayload: 'anonymizeTutor(id) -> clinicalHistory.preserved = true',
        detail:
          'Gera gráficos de dor e mobilidade para tutores e anonimiza dados pessoais preservando histórico clínico.',
      },
    ],
  },
  {
    id: 'nexus-completo',
    slug: 'nexus-plus-completo',
    name: 'Nexus+ Arquitetura',
    tagline: 'Segurança que dá para ver, testar e auditar em cada requisição.',
    category: 'backend',
    categoryLabel: 'Segurança & Arquitetura 4+1',
    year: '2026',
    accent: '#f5a65b',
    summary:
      'Plataforma de ensino online construída como monolito modular em Node.js + Express com documentação arquitetural 4+1 completa (RF/RNF, conflitos, trade-offs e diagramas Mermaid). Abrange aulas, materiais, provas, progresso, feedbacks e um Security Center para auditoria em tempo real.',
    engineeringHighlight:
      'Quarentena por chave composta IP + e-mail (evitando bloqueio coletivo atrás de NAT), anti-abuso de cadastro (3/min → ban 10 min), hash memory-hard scrypt + salt, MFA step-up obrigatório em alterações de nota, RBAC estrito e auditoria append-only com diff antes/depois.',
    stack: [
      'Node.js',
      'Express',
      'scrypt + salt',
      'MFA Step-Up',
      'RBAC',
      'Audit Append-Only',
      'node:test',
      'CSP / Headers',
    ],
    repoUrl: 'https://github.com/ArthurKyo/nexus-plus-completo',
    apiPreview: [
      {
        method: 'POST',
        path: '/api/login',
        access: 'Rate Limit IP+email',
        status: '429 LOGIN_LOCKED',
        response: '{"error":"LOGIN_LOCKED","retryAfter":300,"scope":"ip+email"}',
      },
      {
        method: 'PUT',
        path: '/api/grades/:id',
        access: 'Professor + MFA Step-Up',
        status: '200 OK',
        response: '{"gradeId":"av1","before":6.5,"after":8.5,"audited":true}',
      },
      {
        method: 'GET',
        path: '/api/audit',
        access: 'Admin RBAC',
        status: '200 OK',
        response: '{"appendOnly":true,"events":[{"actor":"prof","mfa":true}]}',
      },
    ],
    facts: [
      '2 falhas de login acionam quarentena de 5 min isolada por IP+e-mail (HTTP 429)',
      'Alterar nota exige revalidação OTP e grava ator, IP, motivo e valores antes/depois',
      'Headers defensivos (CSP, nosniff, X-Frame-Options DENY) e gerador de PDF sem dependências',
      '8 cenários automatizados com node:test cobrindo bloqueio, MFA, RBAC e módulo de ensino',
    ],
    architectureFlow: [
      {
        id: 'gateway',
        label: 'API Gateway',
        protocol: 'Rate Limit',
        latency: '2 ms',
        samplePayload: 'quarantineKey = `${ip}:${email}` -> 429 LOGIN_LOCKED',
        detail:
          'Intercepta tentativas por IP+email, aplica quarentena de 5 min (429) e valida headers.',
      },
      {
        id: 'auth',
        label: 'scrypt + MFA',
        protocol: 'Step-Up OTP',
        latency: '34 ms',
        samplePayload: 'verifyScrypt(pwd, salt) && verifyStepUpOTP("246810")',
        detail:
          'Hash memory-hard contra força bruta em GPU e verificação OTP extra em rotas sensíveis.',
      },
      {
        id: 'rbac',
        label: 'Domínio & RBAC',
        protocol: '403 Strict',
        latency: '3 ms',
        samplePayload: 'requireRole("professor") -> PUT /api/grades/av1',
        detail:
          'Separa papéis de aluno, professor e admin em módulos independentes de cursos, notas e usuários.',
      },
      {
        id: 'audit',
        label: 'Trilha Imutável',
        protocol: 'Append-Only',
        latency: '4 ms',
        samplePayload: '{ before: 6.5, after: 8.5, reason: "Revisão", mfa: true }',
        detail:
          'Registra ator, IP, timestamp, motivo e diff antes/depois para inspeção no Security Center.',
      },
    ],
  },
  {
    id: 'auth-multistack',
    slug: 'auth-api-multistack',
    name: 'Auth API Multistack',
    tagline: 'Frameworks mudam, fundamentos de back-end permanecem.',
    category: 'backend',
    categoryLabel: 'Back-end Python & Fundamentos',
    year: '2026',
    accent: '#7cc3dd',
    summary:
      'API REST de autenticação criada para implementar e comparar o mesmo domínio crítico entre ecossistemas de back-end. Versão funcional completa em Python 3.12 + FastAPI + SQLAlchemy 2 + PostgreSQL 16 pronta para containerização e CI, com paridade planejada para Java/Spring Boot e Node/NestJS.',
    engineeringHighlight:
      'Arquitetura limpa separando rotas, schemas Pydantic, models SQLAlchemy 2 e segurança: JWT com expiração, rotação de refresh token com revogação no logout, RBAC, paginação administrativa, migrations Alembic, rate limiting, Request ID e CI com Ruff + Pytest.',
    stack: [
      'Python 3.12',
      'FastAPI',
      'SQLAlchemy 2',
      'PostgreSQL 16',
      'Alembic',
      'PyJWT · bcrypt',
      'Pytest · Ruff',
      'Docker Compose',
    ],
    repoUrl: 'https://github.com/ArthurKyo/auth-api-multistack',
    apiPreview: [
      {
        method: 'POST',
        path: '/auth/login',
        access: 'Público (Rate Limited)',
        status: '200 OK',
        response: '{"access_token":"eyJhbG...","refresh_token":"rt_v1","type":"bearer"}',
      },
      {
        method: 'POST',
        path: '/auth/refresh',
        access: 'Refresh Token Rotation',
        status: '200 OK',
        response: '{"rotated_from":"rt_v1","refresh_token":"rt_v2","revoked_old":true}',
      },
      {
        method: 'GET',
        path: '/users/admin',
        access: 'JWT + role admin + paginação',
        status: '200 OK',
        response: '{"items":[{"id":1,"role":"admin"}],"total":1,"page":1}',
      },
    ],
    facts: [
      'Refresh token com rotação automática e revogação explícita em POST /auth/logout',
      'Container executa alembic upgrade head no boot e expõe Swagger interativo em /docs',
      'Rate limiting em registro/login, tratamento centralizado de erros e Request ID nos logs',
      'Testes de integração em banco isolado + pipeline CI no GitHub Actions (Ruff + Pytest)',
    ],
    architectureFlow: [
      {
        id: 'schemas',
        label: 'FastAPI + Pydantic',
        protocol: 'OpenAPI 3',
        latency: '3 ms',
        samplePayload: 'POST /auth/refresh { refresh_token: "rt_v1..." }',
        detail:
          'Validação estrita de entrada, códigos HTTP semânticos (401, 403, 409, 429) e docs em /docs.',
      },
      {
        id: 'security',
        label: 'JWT + Rotation',
        protocol: 'PyJWT / bcrypt',
        latency: '14 ms',
        samplePayload: 'revoke(rt_v1) -> issue({ access: "jwt", refresh: "rt_v2" })',
        detail:
          'Access token curto + rotação segura de refresh tokens com revogação imediata no logout.',
      },
      {
        id: 'db',
        label: 'SQLAlchemy 2',
        protocol: 'PostgreSQL 16',
        latency: '8 ms',
        samplePayload: 'alembic upgrade head -> users & refresh_tokens',
        detail:
          'Modelagem relacional com sessões desacopladas e versionamento de schema via Alembic.',
      },
      {
        id: 'ci',
        label: 'Docker + CI',
        protocol: 'Pytest / Ruff',
        latency: 'CI OK',
        samplePayload: 'pytest -q && ruff check apps/python-fast',
        detail:
          'Ambiente reproduzível com Docker Compose e verificação automática a cada push no GitHub.',
      },
    ],
  },
  {
    id: 'nexus-plus',
    slug: 'nexus-plus',
    name: 'Nexus+ Inclusão Digital',
    tagline: 'Diagnóstico, catálogo exportável e educação em segurança.',
    category: 'web',
    categoryLabel: 'TypeScript Strict + Canvas 3D',
    year: '2026',
    accent: '#a78bfa',
    summary:
      'Aplicação web de extensão universitária (Tecnologia e Sociedade) voltada a pequenos negócios e autônomos: diagnóstico de maturidade digital em 11 perguntas com plano prioritário, editor de catálogo comercial com exportação de página HTML independente, QR Code e cartão PNG, além de 6 módulos de segurança digital.',
    engineeringHighlight:
      'TypeScript em modo estrito com forma 3D de fundo, halo reativo à rolagem e gráficos animados feitos 100% em CSS, Canvas e APIs nativas sem biblioteca de animação, validado com 21 testes Vitest, Playwright, jsQR e auditoria de acessibilidade axe-core.',
    stack: [
      'TypeScript Strict',
      'Vite',
      'Canvas 2D',
      'PWA',
      'qrcode · jsQR',
      'Vitest',
      'Playwright',
      'axe-core',
    ],
    repoUrl: 'https://github.com/ArthurKyo/nexus-plus',
    liveUrl: 'https://arthurkyo.github.io/nexus-plus/',
    bannerUrl:
      'https://raw.githubusercontent.com/ArthurKyo/nexus-plus/main/docs/assets/nexus-banner.svg',
    facts: [
      '21 testes unitários em Vitest + validação automatizada de acessibilidade via axe-core',
      'Exporta página HTML autônoma, QR Code testado por jsQR e cartão digital em PNG',
      'Temas claro/escuro/sistema, navegação por teclado e controle para pausar efeitos',
      'Publicação contínua no GitHub Pages com service worker gerado no build',
    ],
    architectureFlow: [
      {
        id: 'diag',
        label: 'Diagnóstico',
        protocol: '11 Critérios',
        latency: '2 ms',
        samplePayload: 'computeDigitalScore(answers) -> { score: 74, top3: [...] }',
        detail:
          'Calcula índice digital e gera plano de ação com as 3 prioridades de maior impacto.',
      },
      {
        id: 'export',
        label: 'Gerador Static',
        protocol: 'HTML + QR + PNG',
        latency: '42 ms',
        samplePayload: 'exportStandaloneSite(catalog) + qr.toDataURL()',
        detail:
          'Compila página comercial independente e gera QR Code validado em teste por jsQR.',
      },
      {
        id: 'motion',
        label: 'Canvas & CSS',
        protocol: '0 Libs Motion',
        latency: '60 fps',
        samplePayload: 'requestAnimationFrame -> scrollShape.rotate(scrollY)',
        detail:
          'Forma tridimensional e halo reagem à rolagem respeitando prefers-reduced-motion.',
      },
      {
        id: 'a11y',
        label: 'Qualidade',
        protocol: 'Vitest + axe',
        latency: '21/21 OK',
        samplePayload: 'axe.run(page) -> violations: 0',
        detail:
          'Checagem de contratos TypeScript, testes unitários e auditoria de contraste/teclado.',
      },
    ],
  },
];

export const OTHER_REPOS: SecondaryRepoItem[] = [
  {
    id: 'thunder-store',
    name: 'Thunder Store',
    kind: 'Arquitetura Full-Stack',
    description:
      'Especificação e modelagem de e-commerce full-stack com storefront, painel administrativo, cache de produtos/sessões em Redis e banco relacional com Prisma + Docker Compose.',
    stack: ['Next.js 14', 'NestJS', 'PostgreSQL', 'Redis', 'Docker'],
    repoUrl: 'https://github.com/ArthurKyo/thunder-store',
  },
  {
    id: 'realtime-chat',
    name: 'Realtime Chat',
    kind: 'Tempo Real & NoSQL',
    description:
      'Projeto de arquitetura para chat em tempo real com salas, presença distribuída via Redis Pub/Sub, histórico indexado com TTL no MongoDB, optimistic UI e rate limit em WebSockets.',
    stack: ['Next.js', 'Socket.io', 'MongoDB', 'Redis Pub/Sub', 'Docker'],
    repoUrl: 'https://github.com/ArthurKyo/realtime-chat',
  },
  {
    id: 'dashboard-sales',
    name: 'Sales Dashboard',
    kind: 'Front-end Analítico',
    description:
      'Repositório voltado a dashboard comercial em React + TypeScript com visualização de métricas, filtros interativos e exportação de relatórios CSV.',
    stack: ['React', 'TypeScript', 'CSV Export'],
    repoUrl: 'https://github.com/ArthurKyo/dashboard-sales',
  },
  {
    id: 'django-fork',
    name: 'Django Internals (Fork)',
    kind: 'Estudo de Código-Fonte',
    description:
      'Fork oficial do Django mantido para engenharia reversa educacional e leitura aprofundada do ORM, pipeline de middlewares, roteamento e ciclo de requisições.',
    stack: ['Python', 'Django Internals', 'ORM'],
    repoUrl: 'https://github.com/ArthurKyo/django',
  },
];

export const TECH_MATRIX: TechItem[] = [
  {
    id: 'python-fastapi',
    name: 'Python & FastAPI',
    group: 'backend',
    groupLabel: 'Back-end & Dados',
    status: 'production',
    projects: ['Auth API Multistack'],
    howUsed:
      'Construção de APIs REST tipadas com Pydantic, injeção de dependências, middleware de Request ID e OpenAPI automático.',
  },
  {
    id: 'nodejs-express',
    name: 'Node.js 22 & Express',
    group: 'backend',
    groupLabel: 'Back-end & Dados',
    status: 'production',
    projects: ['FitManager', 'Nexus+ Arquitetura'],
    howUsed:
      'Motores de regras de negócio, Server-Sent Events ao vivo, bridge para hardware Control iD e monolito modular com fronteiras de serviço.',
  },
  {
    id: 'postgres-sqlite',
    name: 'PostgreSQL, SQLite & WASM',
    group: 'backend',
    groupLabel: 'Back-end & Dados',
    status: 'production',
    projects: ['FitManager', 'Flaw Medeiros', 'Auth API Multistack'],
    howUsed:
      'SQLAlchemy 2 + Alembic no Postgres, Supabase com RLS, node:sqlite nativo no servidor e SQLite compilado em WebAssembly no browser.',
  },
  {
    id: 'auth-sec',
    name: 'JWT, scrypt, MFA & RBAC',
    group: 'security',
    groupLabel: 'Segurança & Auth',
    status: 'production',
    projects: ['Auth API Multistack', 'Nexus+ Arquitetura', 'Flaw Medeiros'],
    howUsed:
      'Rotação e revogação de refresh tokens, hash scrypt+salt, quarentena IP+e-mail, step-up MFA para rotas críticas e anonimização LGPD.',
  },
  {
    id: 'webhooks-payments',
    name: 'Pix, Webhooks Idempotentes & Split',
    group: 'backend',
    groupLabel: 'Back-end & Dados',
    status: 'production',
    projects: ['FitManager'],
    howUsed:
      'Integração financeira com Asaas: split automático de taxa da plataforma, reabertura por estorno e cálculo determinístico de multa e juros.',
  },
  {
    id: 'reverse-protocol',
    name: 'Protocolos & Engenharia Reversa',
    group: 'security',
    groupLabel: 'Segurança & Auth',
    status: 'production',
    projects: ['FitManager', 'Nexus+ Arquitetura', 'Django Internals'],
    howUsed:
      'Análise e integração do protocolo online .fcgi de catracas Control iD, validação contra emulador de firmware e estudo de internals de frameworks.',
  },
  {
    id: 'ts-react',
    name: 'TypeScript Strict, React & Motion',
    group: 'frontend',
    groupLabel: 'Front-end & Motion',
    status: 'production',
    projects: ['FitManager', 'Nexus+ Inclusão Digital', 'Flaw Medeiros'],
    howUsed:
      'Interfaces offline-first, tipagem estrita sem any, Canvas 2D, SVG animado quadro a quadro, vídeo sincronizado ao scroll e Remotion 3D.',
  },
  {
    id: 'testing-ci',
    name: 'Pytest, Playwright, axe-core & Docker',
    group: 'quality',
    groupLabel: 'Infra & Qualidade',
    status: 'production',
    projects: ['FitManager', 'Flaw Medeiros', 'Auth API Multistack', 'Nexus+ Inclusão Digital'],
    howUsed:
      'Testes unitários de regras de negócio, E2E em browser real (desktop e mobile), auditoria de acessibilidade e pipelines CI no GitHub Actions.',
  },
  {
    id: 'java-spring',
    name: 'Java & Spring Boot',
    group: 'learning',
    groupLabel: 'Em Expansão',
    status: 'studying',
    projects: ['Auth API Multistack (Roadmap)'],
    howUsed:
      'Estudo ativo para replicar a arquitetura da Auth API Multistack no ecossistema JVM e comparar modelos de concorrência e segurança.',
  },
  {
    id: 'aws-linux',
    name: 'AWS, Linux & MySQL',
    group: 'learning',
    groupLabel: 'Em Expansão',
    status: 'studying',
    projects: ['Infraestrutura & Deploy'],
    howUsed:
      'Aprofundamento contínuo em ambientes Linux, deploy em nuvem e operação de serviços persistentes além de ambientes gratuitos.',
  },
];

export const PRINCIPLES: PrincipleItem[] = [
  {
    title: 'Fundamentos antes de abstrações',
    body: 'Frameworks trocam de nome rápido; HTTP, modelagem relacional, criptografia de sessão e isolamento de regras de negócio continuam os mesmos.',
    evidence: 'Auth API Multistack · Flaw Medeiros sem dependências de build',
  },
  {
    title: 'Software que aguenta operação real',
    body: 'Não basta dar 200 OK no caminho feliz: catraca cai de rede, cliente atrasa boleto, recepção precisa de resposta no visor em milissegundos.',
    evidence: 'Antipassback, webhook idempotente e sync offline em lotes',
  },
  {
    title: 'Segurança visível e testável',
    body: 'Segurança não é item de slide: precisa ser auditável em log append-only, protegida no banco e coberta por testes automatizados.',
    evidence: 'Security Center com auditoria ativa · RLS no PostgreSQL',
  },
  {
    title: 'Transparência técnica sem maquiagem',
    body: 'Cada projeto documenta decisões de arquitetura, trade-offs e limitações conhecidas para quem vai manter ou avaliar o código.',
    evidence: 'Docs 4+1, arquitetura explícita e limitações honestas nos READMEs',
  },
];
