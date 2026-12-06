export interface TurnstileScenario {
  id: string;
  label: string;
  member: string;
  failAtStep: number | null;
  displayMsg: string;
  canUnlockWithPix: boolean;
}

export const TURNSTILE_RULES = [
  'Cadastro ativo',
  'Academia aberta',
  'Contrato vigente',
  'Matrícula ativa',
  'Inadimplência <= 5d',
  'Atestado válido',
  'Dia e horário',
  'Limite diário',
  'Antipassback',
  'Lotação máxima',
];

export const TURNSTILE_SCENARIOS: TurnstileScenario[] = [
  {
    id: 'ok',
    label: 'Adimplente',
    member: 'Lucas Andrade · Plano Performance',
    failAtStep: null,
    displayMsg: 'LIBERADO · Bom treino, Lucas!',
    canUnlockWithPix: false,
  },
  {
    id: 'debt',
    label: 'Fatura +6d',
    member: 'Mariana Costa · Vencida há 6 dias',
    failAtStep: 4,
    displayMsg: 'NEGADO · Fatura vencida (+5d). Pague via Pix no app.',
    canUnlockWithPix: true,
  },
  {
    id: 'antipassback',
    label: 'Antipassback',
    member: 'Rafael Souza · Entrada sem saída',
    failAtStep: 8,
    displayMsg: 'NEGADO · Antipassback ativo na janela de 5 min.',
    canUnlockWithPix: false,
  },
  {
    id: 'capacity',
    label: 'Lotação 100%',
    member: 'Bruno Lima · Unidade Contrapeso',
    failAtStep: 9,
    displayMsg: 'NEGADO · Lotação máxima atingida (80/80 alunos).',
    canUnlockWithPix: false,
  },
];

export function resolveTurnstileOutcome(
  scenarioId: string,
  pixPaid: boolean,
): {
  scenario: TurnstileScenario;
  stopIndex: number;
  granted: boolean;
} {
  const scenario =
    TURNSTILE_SCENARIOS.find((s) => s.id === scenarioId) ?? TURNSTILE_SCENARIOS[0];
  const stopIndex =
    scenario.failAtStep === null || pixPaid
      ? TURNSTILE_RULES.length - 1
      : scenario.failAtStep;
  const granted = scenario.failAtStep === null || (scenario.canUnlockWithPix && pixPaid);
  return { scenario, stopIndex, granted };
}

export function evaluateLoginAttempt(currentFailures: number): {
  nextFailures: number;
  locked: boolean;
  lockSeconds: number;
  status: 'LOCKED' | 'MFA_REQUIRED';
  actionText: string;
} {
  const nextFailures = currentFailures + 1;
  const locked = nextFailures >= 2;
  return {
    nextFailures,
    locked,
    lockSeconds: locked ? 300 : 0,
    status: locked ? 'LOCKED' : 'MFA_REQUIRED',
    actionText: locked
      ? '429 LOGIN_LOCKED · Quarentena 300s (NAT preservado)'
      : '401 INVALID_CREDENTIALS · Tentativa 1/2 registrada',
  };
}

export function evaluateGradeEdit(mfaCode: string): {
  allowed: boolean;
  status: 'ALLOWED' | 'MFA_REQUIRED';
  actionText: string;
} {
  const allowed = mfaCode.trim() === '246810';
  return {
    allowed,
    status: allowed ? 'ALLOWED' : 'MFA_REQUIRED',
    actionText: allowed
      ? 'PUT /api/grades/av1 · 6.5 -> 8.5 (MFA ok, append-only)'
      : '403 MFA_STEP_UP_REQUIRED · Alteração bloqueada sem OTP',
  };
}

export function encodeBase64Url(input: object): string {
  const json = JSON.stringify(input);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function buildJwtPreview(generation: number, role: 'member' | 'admin') {
  const headerObj = { alg: 'HS256', typ: 'JWT' };
  const payloadObj = {
    sub: 'usr_arthurkyo',
    role,
    jti: `rt_v${generation}_${(generation * 7919).toString(16)}`,
    iat: 1795124169 + generation * 45,
    exp: 1795125069 + generation * 45,
  };
  return {
    header: encodeBase64Url(headerObj),
    payload: encodeBase64Url(payloadObj),
    signature: `sig_${(generation * 48271).toString(36)}k9x`,
    payloadObj,
  };
}

