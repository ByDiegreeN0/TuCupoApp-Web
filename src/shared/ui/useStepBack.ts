import { useEffect } from 'react';
import { useBlocker } from 'react-router';

/**
 * The browser's back button goes back one step instead of losing what was chosen.
 * `null` when there is no step to go back to: then it leaves the screen, as always.
 */
export function useStepBack(goBack: (() => void) | null) {
  const blocker = useBlocker(({ historyAction }) => goBack !== null && historyAction === 'POP');
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    blocker.reset();
    goBack?.();
  }, [blocker, goBack]);
}
