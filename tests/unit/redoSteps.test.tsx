/**
 * What: when the surgery date changes, a marked step whose new time has not arrived yet is unmarked,
 *       the notice and the step say why, and «Volver a la fecha original» marks it again. Marked
 *       steps whose new time already passed stay marked, and so does «Suspender el medicamento
 *       indicado» (S1), whatever its new time.
 * Why: with a later date the fast, the shower or the arrival happen again at the new time. Leaving
 *      them marked would tell the person they are done when they are not. Unmarking the medication
 *      could read as "you can take it again", which only the medical team can say.
 * Covers: R3 · HU3, HU5 · decision D12
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { getProcedure, getScheduleChange, getPatientByCode } from '../../src/api';
import { compareSchedules, getStepsToRedo, parseLocalDateTime } from '../../src/domain';
import { AppRoutes } from '../../src/routes';
import { AppProviders } from '../../src/state/AppProviders';
import { doneStepsKey } from '../../src/state/DoneStepsContext';
import { redoStepsKey } from '../../src/state/ScheduleChangeContext';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
  removeItem = (key: string) => void this.data.delete(key);
}

// CIR-5530 moves from 14-01 07:00 to 14-01 09:30: «Preparar tus documentos» (marked in the data)
// goes from 11-01 07:00 to 11-01 09:30.
const patient = getPatientByCode('CIR-5530')!;
const changes = compareSchedules(
  getProcedure(patient.procedimiento_id),
  patient.inicio,
  getScheduleChange(patient.paciente_id)!.nuevo_inicio,
);

function renderPlan(now: string, storage = new MemoryStorage()) {
  render(
    <AppProviders storage={storage} initialNow={parseLocalDateTime(now)}>
      <MemoryRouter initialEntries={['/plan/CIR-5530/todo']}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
  return storage;
}

function openDemoAndClick(name: string) {
  fireEvent.click(screen.getByRole('button', { name: /Demo/ }));
  fireEvent.click(screen.getByRole('button', { name }));
}

const documentsCheckbox = () => screen.getByRole('checkbox', { name: 'Preparar tus documentos' });

describe('getStepsToRedo (D12)', () => {
  it('returns a marked step whose new time has not arrived', () => {
    expect(getStepsToRedo(changes, ['S2'], parseLocalDateTime('2027-01-11T09:00'))).toEqual(['S2']);
  });

  it('keeps a marked step whose new time already passed (also at the exact minute)', () => {
    expect(getStepsToRedo(changes, ['S2'], parseLocalDateTime('2027-01-11T09:30'))).toEqual([]);
  });

  it('keeps «Suspender el medicamento indicado» (S1) marked even when its new time has not arrived', () => {
    expect(getStepsToRedo(changes, ['S1', 'S2'], parseLocalDateTime('2027-01-11T09:00'))).toEqual(['S2']);
  });

  it('ignores steps that are not marked', () => {
    expect(getStepsToRedo(changes, [], parseLocalDateTime('2027-01-11T09:00'))).toEqual([]);
  });
});

describe('applying the date change in the plan', () => {
  it('unmarks the step, says why in the notice and in the step, and saves it', () => {
    const storage = renderPlan('2027-01-11T09:00');
    expect(documentsCheckbox()).toBeChecked();

    openDemoAndClick('Aplicar cambio de fecha');

    expect(documentsCheckbox()).not.toBeChecked();
    expect(screen.getByText('Desmarcamos 1 paso que habías hecho, porque con la nueva fecha todavía no te toca.')).toBeInTheDocument();
    const row = documentsCheckbox().closest('li')!;
    expect(within(row).getByText('Lo habías marcado. Con la nueva fecha todavía no te toca: hazlo a la hora de «Ahora».')).toBeInTheDocument();
    expect(JSON.parse(storage.getItem(doneStepsKey('CIR-5530')) ?? 'null')).toEqual([]);
    expect(JSON.parse(storage.getItem(redoStepsKey('CIR-5530')) ?? 'null')).toEqual(['S2']);
  });

  it('keeps the step marked when its new time already passed', () => {
    renderPlan('2027-01-11T10:00');
    openDemoAndClick('Aplicar cambio de fecha');

    expect(documentsCheckbox()).toBeChecked();
    expect(screen.queryByText(/Desmarcamos/)).not.toBeInTheDocument();
    expect(within(documentsCheckbox().closest('li')!).getByText('Ya lo marcaste. Revisa la nueva hora.')).toBeInTheDocument();
  });

  it('leaves the medication step marked, with «Ya lo marcaste. Revisa la nueva hora»', () => {
    const storage = new MemoryStorage();
    storage.setItem(doneStepsKey('CIR-5530'), JSON.stringify(['S1', 'S2']));
    renderPlan('2027-01-11T09:00', storage);
    openDemoAndClick('Aplicar cambio de fecha');

    const medication = screen.getByRole('checkbox', { name: 'Suspender el medicamento indicado' });
    expect(medication).toBeChecked();
    expect(within(medication.closest('li')!).getByText('Ya lo marcaste. Revisa la nueva hora.')).toBeInTheDocument();
    expect(documentsCheckbox()).not.toBeChecked();
  });

  it('marks the step again with «Volver a la fecha original»', () => {
    const storage = renderPlan('2027-01-11T09:00');
    openDemoAndClick('Aplicar cambio de fecha');
    fireEvent.click(screen.getByRole('button', { name: 'Volver a la fecha original' }));

    expect(documentsCheckbox()).toBeChecked();
    expect(storage.getItem(redoStepsKey('CIR-5530'))).toBeNull();
  });
});
