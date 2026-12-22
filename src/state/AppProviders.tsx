import type { ReactNode } from 'react';
import { ClockProvider } from './ClockContext';
import { DoneStepsProvider } from './DoneStepsContext';
import { ScheduleChangeProvider } from './ScheduleChangeContext';
import type { KeyValueStorage } from './storage';

interface AppProvidersProps {
  children: ReactNode;
  /** For tests. */
  initialNow?: Date;
  storage?: KeyValueStorage | null;
}

export function AppProviders({ children, initialNow, storage }: AppProvidersProps) {
  const storageProps = storage === undefined ? {} : { storage };
  return (
    <ClockProvider initialNow={initialNow} {...storageProps}>
      <ScheduleChangeProvider {...storageProps}>
        <DoneStepsProvider {...storageProps}>{children}</DoneStepsProvider>
      </ScheduleChangeProvider>
    </ClockProvider>
  );
}
