import { useEffect, useState } from 'react';
import { OFFLINE_NOTICE_KEY, OFFLINE_READY_EVENT } from '../offline';
import { getBrowserStorage, readJson, writeJson, type KeyValueStorage } from '../state/storage';
import { Icon } from './Icon';

const isTrue = (value: unknown): value is true => value === true;

/**
 * Phase 6: a discreet notice, shown once, when the app has been saved for offline use.
 * role="status" so screen readers hear it without moving focus.
 */
export function OfflineNotice({ storage = getBrowserStorage() }: { storage?: KeyValueStorage | null }) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const show = () => {
      if (!readJson(storage, OFFLINE_NOTICE_KEY, isTrue)) setIsVisible(true);
    };
    window.addEventListener(OFFLINE_READY_EVENT, show);
    return () => window.removeEventListener(OFFLINE_READY_EVENT, show);
  }, [storage]);

  function dismiss() {
    writeJson(storage, OFFLINE_NOTICE_KEY, true);
    setIsVisible(false);
  }

  return (
    <div role="status" className="offline-notice-region">
      {isVisible && (
        <p className="offline-notice">
          <Icon name="hecho" className="step-type__icon" />
          <span>Puedes usar la guía sin internet.</span>
          <button type="button" className="button button--text" onClick={dismiss}>
            Entendido
          </button>
        </p>
      )}
    </div>
  );
}
