import type { ReactNode } from 'react';
import { ParentalGate } from '@/design-system/components/ParentalGate';
import { unlockAdultSession, useAdultUnlocked } from './adultSession';

export interface AdultGuardProps {
  children: ReactNode;
}

export function AdultGuard({ children }: AdultGuardProps) {
  const unlocked = useAdultUnlocked();

  if (!unlocked) {
    return <ParentalGate onUnlock={unlockAdultSession} />;
  }

  return <>{children}</>;
}
