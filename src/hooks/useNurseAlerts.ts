/** R7 for the nurse panel, at the injected `now`. */
import { useMemo } from 'react';
import { getNurseList, getProcedures } from '../api';
import { getPatientsNeedingHelp, type HelpAlert } from '../domain';
import { useClock } from '../state/ClockContext';

export function useNurseAlerts(): { now: Date; alerts: HelpAlert[] } {
  const { now } = useClock();
  const alerts = useMemo(() => getPatientsNeedingHelp(getNurseList().pacientes, getProcedures(), now), [now]);
  return { now, alerts };
}
