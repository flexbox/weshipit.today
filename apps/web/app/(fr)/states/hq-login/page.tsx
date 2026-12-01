'use client';

// Throwaway state workbench for the /hq/login card: delete this folder when done.
import { Suspense } from 'react';
import { LoginCard } from '../../../../components/hq/login-card';
import { type StateGroup, StateSwitcher, useActiveState } from './switcher';

const GROUPS: StateGroup[] = [
  {
    id: 'form',
    label: 'Formulaire',
    states: [
      { id: 'idle', label: 'Prêt' },
      { id: 'submitting', label: 'Envoi en cours' },
    ],
  },
  {
    id: 'errors',
    label: 'Erreurs',
    states: [
      { id: 'send-failed', label: 'Envoi impossible' },
      { id: 'link-expired', label: 'Lien expiré' },
    ],
  },
  {
    id: 'done',
    label: 'Envoyé',
    states: [{ id: 'sent', label: 'Lien envoyé' }],
  },
];

function Stage() {
  const state = useActiveState(GROUPS);
  return (
    <div className="py-24">
      {/* key: each state mounts fresh, so "submitting" holds still. */}
      <LoginCard
        key={state}
        sent={state === 'sent'}
        pending={state === 'submitting'}
        error={
          state === 'send-failed'
            ? 'send'
            : state === 'link-expired'
              ? 'link'
              : null
        }
      />
    </div>
  );
}

export default function HqLoginStates() {
  return (
    <Suspense>
      <StateSwitcher groups={GROUPS}>
        <Stage />
      </StateSwitcher>
    </Suspense>
  );
}
