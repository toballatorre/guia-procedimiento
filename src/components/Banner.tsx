import { useId, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface BannerProps {
  tone: 'warning' | 'info';
  icon: IconName;
  title: string;
  children: ReactNode;
}

/** A region with a heading, so screen reader users can find it in the headings list. */
export function Banner({ tone, icon, title, children }: BannerProps) {
  const titleId = useId();
  return (
    <section className={`banner banner--${tone}`} aria-labelledby={titleId}>
      <Icon name={icon} className="button__icon" />
      <div>
        <h2 className="banner__title" id={titleId}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
