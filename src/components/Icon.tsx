/**
 * Inline SVG icons. Always decorative: the word next to them carries the meaning (R6),
 * so they are hidden from screen readers.
 */
export type IconName = 'hacer' | 'no-hacer' | 'llevar' | 'importante' | 'hecho' | 'reloj' | 'atrasado' | 'cambio' | 'compartir';

const paths: Record<IconName, string> = {
  hacer: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  'no-hacer':
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 0 1 6.3 12.9L7.1 5.7A8 8 0 0 1 12 4ZM4 12a8 8 0 0 1 1.7-4.9l11.2 11.2A8 8 0 0 1 4 12Z',
  llevar:
    'M10 2h4a2 2 0 0 1 2 2v2h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4V4a2 2 0 0 1 2-2Zm0 4h4V4h-4v2ZM4 8v11h16V8H4Z',
  importante: 'M1 21 12 2l11 19H1Zm3.5-2h15L12 6 4.5 19ZM11 10h2v5h-2v-5Zm0 6h2v2h-2v-2Z',
  hecho: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-1.5 14.5-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4-7 7Z',
  reloj: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm.5-13H11v6l5.2 3.2.8-1.3-4.5-2.7V7Z',
  atrasado: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-2h2v2Zm0-4h-2V7h2v6Z',
  cambio: 'M12 6V3L8 7l4 4V8a4 4 0 0 1 4 4 4 4 0 0 1-.5 1.9l1.5 1.5A6 6 0 0 0 12 6Zm-4 6a4 4 0 0 1 .5-1.9L7 8.6A6 6 0 0 0 12 18v3l4-4-4-4v3a4 4 0 0 1-4-4Z',
  compartir:
    'M18 16a3 3 0 0 0-2.4 1.2l-6.8-3.4a3 3 0 0 0 0-1.6l6.8-3.4A3 3 0 1 0 15 7l-6.8 3.4a3 3 0 1 0 0 3.2L15 17a3 3 0 1 0 3-1Z',
};

interface IconProps {
  name: IconName;
  className?: string;
}

export function Icon({ name, className = 'icon' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d={paths[name]} />
    </svg>
  );
}
