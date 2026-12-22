/**
 * What: the «Puedes usar la guía sin internet» notice: appears when the app is saved for offline use,
 *       is announced without moving focus, and does not come back once dismissed.
 * Why: offline support is invisible; without the notice nobody knows the guide works in a
 *      basement waiting room. Showing it on every visit would be noise.
 * Covers: phase 6 of the implementation plan (offline) · R6 (role="status")
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { OfflineNotice } from '../../src/components/OfflineNotice';
import { announceOfflineReady, OFFLINE_NOTICE_KEY } from '../../src/offline';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
  removeItem = (key: string) => void this.data.delete(key);
}

describe('OfflineNotice', () => {
  it('is empty until the app is ready offline, then shows inside a status region', () => {
    render(<OfflineNotice storage={new MemoryStorage()} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    act(() => announceOfflineReady());
    expect(screen.getByRole('status')).toHaveTextContent('Puedes usar la guía sin internet.');
  });

  it('«Entendido» hides it and remembers it', () => {
    const storage = new MemoryStorage();
    render(<OfflineNotice storage={storage} />);
    act(() => announceOfflineReady());
    fireEvent.click(screen.getByRole('button', { name: 'Entendido' }));
    expect(screen.queryByText('Puedes usar la guía sin internet.')).toBeNull();
    expect(storage.data.get(OFFLINE_NOTICE_KEY)).toBe('true');
  });

  it('does not show again after it was dismissed', () => {
    const storage = new MemoryStorage();
    storage.setItem(OFFLINE_NOTICE_KEY, 'true');
    render(<OfflineNotice storage={storage} />);
    act(() => announceOfflineReady());
    expect(screen.queryByText('Puedes usar la guía sin internet.')).toBeNull();
  });
});
