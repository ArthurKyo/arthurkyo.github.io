import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildJwtPreview,
  evaluateGradeEdit,
  evaluateLoginAttempt,
  resolveTurnstileOutcome,
  TURNSTILE_RULES,
} from '../.test-dist/domain/simulators.js';
import { OTHER_REPOS, PROJECTS, TECH_MATRIX } from '../.test-dist/data/portfolioData.js';

test('motor da catraca bloqueia inadimplência >5d e libera após pagamento Pix', () => {
  assert.equal(TURNSTILE_RULES.length, 10);

  const denied = resolveTurnstileOutcome('debt', false);
  assert.equal(denied.granted, false);
  assert.equal(denied.stopIndex, 4);

  const unlocked = resolveTurnstileOutcome('debt', true);
  assert.equal(unlocked.granted, true);
  assert.equal(unlocked.stopIndex, 9);
});

test('quarentena IP+email aciona HTTP 429 na segunda falha e MFA step-up exige 246810', () => {
  const first = evaluateLoginAttempt(0);
  assert.equal(first.locked, false);
  assert.equal(first.status, 'MFA_REQUIRED');

  const second = evaluateLoginAttempt(first.nextFailures);
  assert.equal(second.locked, true);
  assert.equal(second.lockSeconds, 300);
  assert.equal(second.status, 'LOCKED');

  assert.equal(evaluateGradeEdit('000000').allowed, false);
  assert.equal(evaluateGradeEdit('246810').allowed, true);
});

test('rotação de JWT gera novo identificador jti e preserva claims esperadas', () => {
  const v1 = buildJwtPreview(1, 'member');
  const v2 = buildJwtPreview(2, 'admin');

  assert.notEqual(v1.payloadObj.jti, v2.payloadObj.jti);
  assert.equal(v1.payloadObj.role, 'member');
  assert.equal(v2.payloadObj.role, 'admin');
  assert.ok(v2.header.length > 0 && v2.payload.length > 0);
});

test('dados do portfólio mantêm integridade de projetos, arquitetura e repositórios', () => {
  assert.equal(PROJECTS.length, 5);
  assert.equal(OTHER_REPOS.length, 4);
  for (const project of PROJECTS) {
    assert.equal(project.architectureFlow.length, 4, `${project.id} deve ter 4 camadas`);
    assert.ok(project.repoUrl.startsWith('https://github.com/ArthurKyo/'));
  }
  assert.ok(TECH_MATRIX.some((item) => item.status === 'studying'));
});
