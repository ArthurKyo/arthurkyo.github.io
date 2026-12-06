import {
  CheckCircle2,
  KeyRound,
  Lock,
  Play,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  buildJwtPreview,
  evaluateGradeEdit,
  evaluateLoginAttempt,
  resolveTurnstileOutcome,
  TURNSTILE_RULES,
  TURNSTILE_SCENARIOS,
} from '../domain/simulators';
import { TelemetryState } from './LiveFlowGraph';
import { SlidingTabs } from './SlidingTabs';

export type LabTab = 'catraca' | 'security' | 'jwt';

interface SystemsLabProps {
  activeTab: LabTab;
  onChangeTab: (tab: LabTab) => void;
  autoPlay: boolean;
  sequenceKey: number;
  reducedMotion: boolean;
  onUserInteract: () => void;
  onResumeAuto: () => void;
  onTelemetryChange?: (telemetry: TelemetryState) => void;
}

interface AuditEvent {
  id: number;
  time: string;
  actor: string;
  action: string;
  status: 'ALLOWED' | 'LOCKED' | 'MFA_REQUIRED';
}

const LAB_TAB_ITEMS: { id: LabTab; label: string }[] = [
  { id: 'catraca', label: 'Catraca' },
  { id: 'security', label: 'MFA & Quarentena' },
  { id: 'jwt', label: 'JWT Rotation' },
];

export function SystemsLab({
  activeTab,
  onChangeTab,
  autoPlay,
  sequenceKey,
  reducedMotion,
  onUserInteract,
  onResumeAuto,
  onTelemetryChange,
}: SystemsLabProps) {
  const [scenarioId, setScenarioId] = useState<string>('debt');
  const [evalStep, setEvalStep] = useState<number>(reducedMotion ? 4 : 0);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [pixPaid, setPixPaid] = useState(false);

  const { scenario: currentScenario, stopIndex, granted } = resolveTurnstileOutcome(
    scenarioId,
    pixPaid,
  );

  const startTurnstileSequence = (targetScenarioId: string) => {
    setScenarioId(targetScenarioId);
    setPixPaid(false);
    if (reducedMotion) {
      const resolved = resolveTurnstileOutcome(targetScenarioId, false);
      setEvalStep(resolved.stopIndex);
      setIsEvaluating(false);
      return;
    }
    setIsEvaluating(true);
    setEvalStep(0);
  };

  useEffect(() => {
    if (!isEvaluating) return;

    if (evalStep >= stopIndex) {
      const doneTimer = window.setTimeout(() => setIsEvaluating(false), 140);
      return () => window.clearTimeout(doneTimer);
    }

    const timer = window.setTimeout(() => {
      setEvalStep((prev) => prev + 1);
    }, 90);

    return () => window.clearTimeout(timer);
  }, [evalStep, isEvaluating, stopIndex]);

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [mfaCode, setMfaCode] = useState('');
  const [auditLogs, setAuditLogs] = useState<AuditEvent[]>([
    {
      id: 1,
      time: '18:35:10',
      actor: 'carla.lima@admin.edu.br',
      action: 'SECURITY_POLICY_READY · scrypt+salt + RBAC ativo',
      status: 'ALLOWED',
    },
  ]);

  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setLockSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  const nowStr = () => new Date().toTimeString().slice(0, 8);

  const triggerWrongPassword = (manual = true) => {
    if (manual) onUserInteract();
    if (lockSeconds > 0) return;
    setFailedAttempts((prev) => {
      const result = evaluateLoginAttempt(prev);
      if (result.locked) {
        setLockSeconds(result.lockSeconds);
      }
      setAuditLogs((logs) => [
        {
          id: Date.now() + result.nextFailures,
          time: nowStr(),
          actor: 'ip:177.84.12.9 + maria.silva@aluno',
          action: result.actionText,
          status: result.status,
        },
        ...logs.slice(0, 3),
      ]);
      return result.nextFailures;
    });
  };

  const triggerGradeEdit = () => {
    onUserInteract();
    const result = evaluateGradeEdit(mfaCode);
    setAuditLogs((prev) => [
      {
        id: Date.now(),
        time: nowStr(),
        actor: 'carlos.mendes@prof.edu.br',
        action: result.actionText,
        status: result.status,
      },
      ...prev.slice(0, 3),
    ]);
  };

  const resetSecurityState = () => {
    onUserInteract();
    setFailedAttempts(0);
    setLockSeconds(0);
    setMfaCode('');
    setAuditLogs([
      {
        id: Date.now(),
        time: nowStr(),
        actor: 'POST /api/security/reset',
        action: 'Estado restaurado · Bloqueios limpos e notas íntegras',
        status: 'ALLOWED',
      },
    ]);
  };

  const [tokenGeneration, setTokenGeneration] = useState(1);
  const [revokedGenerations, setRevokedGenerations] = useState<number[]>([]);
  const [role, setRole] = useState<'member' | 'admin'>('admin');

  const rotateToken = (manual = true) => {
    if (manual) onUserInteract();
    setTokenGeneration((prev) => {
      setRevokedGenerations((rev) => [prev, ...rev.slice(0, 2)]);
      return prev + 1;
    });
  };

  useEffect(() => {
    if (!autoPlay) return;

    if (activeTab === 'catraca') {
      startTurnstileSequence('debt');
      return;
    }

    if (activeTab === 'security') {
      setFailedAttempts(0);
      setLockSeconds(0);
      const t1 = window.setTimeout(() => triggerWrongPassword(false), 380);
      const t2 = window.setTimeout(() => triggerWrongPassword(false), 1050);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    if (activeTab === 'jwt') {
      const t1 = window.setTimeout(() => rotateToken(false), 450);
      return () => window.clearTimeout(t1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, autoPlay, sequenceKey]);

  const handlePayPix = () => {
    onUserInteract();
    setPixPaid(true);
    setEvalStep(TURNSTILE_RULES.length - 1);
  };

  const turnstileGranted = !isEvaluating && granted;
  const jwt = buildJwtPreview(tokenGeneration, role);

  useEffect(() => {
    if (!onTelemetryChange) return;

    if (activeTab === 'catraca') {
      onTelemetryChange({
        tab: 'catraca',
        status: isEvaluating ? 'scanning' : turnstileGranted ? 'ok' : 'err',
        label: isEvaluating
          ? `Avaliando regra ${evalStep + 1}/10`
          : pixPaid
            ? 'Webhook Pix confirmado · Catraca liberada'
            : turnstileGranted
              ? '10/10 regras aprovadas'
              : `Bloqueado na regra ${(currentScenario.failAtStep ?? 0) + 1}`,
        latency: isEvaluating ? '4 ms' : '11 ms',
        pulseKey: evalStep + (pixPaid ? 100 : 0),
      });
      return;
    }

    if (activeTab === 'security') {
      const latest = auditLogs[0];
      const status =
        lockSeconds > 0 || latest?.status === 'LOCKED'
          ? 'err'
          : latest?.status === 'MFA_REQUIRED'
            ? 'warn'
            : 'ok';
      onTelemetryChange({
        tab: 'security',
        status,
        label:
          lockSeconds > 0
            ? `Quarentena IP+email ativa (${lockSeconds}s)`
            : latest?.status === 'MFA_REQUIRED'
              ? 'MFA Step-Up exigido (use 246810)'
              : 'Política scrypt + RBAC íntegra',
        latency: '34 ms',
        pulseKey: latest?.id ?? 1,
      });
      return;
    }

    onTelemetryChange({
      tab: 'jwt',
      status: 'ok',
      label: `Refresh token v${tokenGeneration} ativo · role:${role}`,
      latency: '14 ms',
      pulseKey: tokenGeneration * 10 + (role === 'admin' ? 1 : 2),
    });
  }, [
    activeTab,
    auditLogs,
    currentScenario.failAtStep,
    evalStep,
    isEvaluating,
    lockSeconds,
    onTelemetryChange,
    pixPaid,
    role,
    tokenGeneration,
    turnstileGranted,
  ]);

  return (
    <div
      className={`systems-lab ${pixPaid ? 'is-unlocked-flash' : ''}`}
      id="laboratorio"
    >
      <div className="lab-header">
        <div className="lab-title-group">
          <span className="lab-title">Console de Execução</span>
          <span className="lab-subtitle">
            {autoPlay ? 'Modo automático sincronizado ao scroll' : 'Controle manual ativo'}
          </span>
        </div>

        <div className="lab-header-right">
          {!autoPlay && (
            <button
              type="button"
              className="lab-resume-btn"
              onClick={onResumeAuto}
              title="Retomar sincronização com o scroll"
            >
              <Play size={12} />
              <span>Retomar auto</span>
            </button>
          )}

          <SlidingTabs
            items={LAB_TAB_ITEMS}
            activeId={activeTab}
            onChange={(tab) => {
              onUserInteract();
              onChangeTab(tab);
            }}
            ariaLabel="Módulos de execução"
            variant="compact"
          />
        </div>
      </div>

      {activeTab === 'catraca' && (
        <div className="lab-body lab-panel-anim" role="tabpanel" key="catraca">
          <div className="lab-controls-row">
            {TURNSTILE_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`scenario-chip ${scenarioId === sc.id ? 'is-selected' : ''}`}
                onClick={() => {
                  onUserInteract();
                  startTurnstileSequence(sc.id);
                }}
              >
                {sc.label}
              </button>
            ))}
          </div>

          <div
            className={`lcd-display ${
              turnstileGranted ? 'is-granted' : isEvaluating ? 'is-scanning' : 'is-denied'
            }`}
          >
            <div className="lcd-meta">
              <span>POST /new_user_identified.fcgi</span>
              <span>{currentScenario.member}</span>
            </div>
            <div className="lcd-message">
              {isEvaluating ? (
                <span>Avaliando pipeline de acesso ({evalStep + 1}/10)...</span>
              ) : pixPaid ? (
                <>
                  <Unlock size={16} />
                  <span>WEBHOOK PIX CONFIRMADO · Catraca liberada automaticamente!</span>
                </>
              ) : turnstileGranted ? (
                <>
                  <CheckCircle2 size={16} />
                  <span>{currentScenario.displayMsg}</span>
                </>
              ) : (
                <>
                  <Lock size={16} />
                  <span>{currentScenario.displayMsg}</span>
                </>
              )}
            </div>
          </div>

          <div className="rules-grid">
            {TURNSTILE_RULES.map((rule, idx) => {
              const failed =
                !pixPaid &&
                currentScenario.failAtStep === idx &&
                evalStep >= idx &&
                !isEvaluating;
              const passed =
                pixPaid ||
                (evalStep > idx &&
                  (currentScenario.failAtStep === null || idx < currentScenario.failAtStep)) ||
                (!isEvaluating && currentScenario.failAtStep === null);

              return (
                <div
                  key={rule}
                  className={`rule-pill ${
                    failed ? 'is-fail' : passed ? 'is-pass' : evalStep === idx ? 'is-checking' : ''
                  }`}
                >
                  <span className="rule-index">{idx + 1}</span>
                  <span>{rule}</span>
                </div>
              );
            })}
          </div>

          {currentScenario.canUnlockWithPix && !pixPaid && !isEvaluating && (
            <button type="button" className="lab-action-btn is-accent btn-shimmer" onClick={handlePayPix}>
              <QrCode size={15} />
              <span>Confirmar pagamento Pix &amp; liberar catraca</span>
            </button>
          )}
        </div>
      )}

      {activeTab === 'security' && (
        <div className="lab-body lab-panel-anim" role="tabpanel" key="security">
          <div className="security-actions">
            <button
              type="button"
              className="lab-action-btn is-alert"
              onClick={() => triggerWrongPassword(true)}
              disabled={lockSeconds > 0}
            >
              <ShieldAlert size={15} />
              <span>
                {lockSeconds > 0
                  ? `Quarentena IP+email: ${lockSeconds}s`
                  : `Errar senha (${failedAttempts}/2)`}
              </span>
            </button>

            <div className="mfa-inline">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={mfaCode}
                onChange={(e) => {
                  onUserInteract();
                  setMfaCode(e.target.value);
                }}
                placeholder="OTP: 246810"
                aria-label="Código MFA de 6 dígitos (use 246810)"
                className="mfa-input"
              />
              <button type="button" className="lab-action-btn" onClick={triggerGradeEdit}>
                <KeyRound size={15} />
                <span>Alterar nota</span>
              </button>
            </div>

            <button
              type="button"
              className="scenario-chip"
              onClick={resetSecurityState}
              title="Reiniciar estado"
            >
              <RefreshCw size={13} />
              <span>Reset</span>
            </button>
          </div>

          <div className="audit-stream" aria-live="polite">
            {auditLogs.map((log) => (
              <div key={log.id} className={`audit-row is-${log.status.toLowerCase()}`}>
                <span className="audit-time">{log.time}</span>
                <span className="audit-actor">{log.actor}</span>
                <span className="audit-msg">{log.action}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'jwt' && (
        <div className="lab-body lab-panel-anim" role="tabpanel" key="jwt">
          <div className="lab-controls-row">
            <button
              type="button"
              className={`scenario-chip ${role === 'admin' ? 'is-selected' : ''}`}
              onClick={() => {
                onUserInteract();
                setRole('admin');
              }}
            >
              role: admin
            </button>
            <button
              type="button"
              className={`scenario-chip ${role === 'member' ? 'is-selected' : ''}`}
              onClick={() => {
                onUserInteract();
                setRole('member');
              }}
            >
              role: member
            </button>
            <button
              type="button"
              className="lab-action-btn is-accent"
              onClick={() => rotateToken(true)}
            >
              <RefreshCw size={14} />
              <span>Rotacionar Refresh Token (v{tokenGeneration})</span>
            </button>
          </div>

          <div className="jwt-inspector">
            <div className="jwt-token-raw" title="Payload JWT assinado">
              <span className="jwt-h">{jwt.header.slice(0, 22)}</span>.
              <span className="jwt-p">{jwt.payload.slice(0, 34)}</span>.
              <span className="jwt-s">{jwt.signature}</span>
            </div>
            <pre className="jwt-decoded">{JSON.stringify(jwt.payloadObj, null, 2)}</pre>
            {revokedGenerations.length > 0 && (
              <div className="jwt-revoked">
                Tokens revogados nesta sessão:{' '}
                {revokedGenerations.map((g) => `rt_v${g}`).join(', ')} → HTTP 401
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
