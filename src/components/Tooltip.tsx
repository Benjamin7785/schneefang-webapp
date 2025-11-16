import { ReactNode, useState } from 'react';
import clsx from 'clsx';

interface TooltipProps {
  label?: string;
  content: ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export function Tooltip({ label = 'ⓘ', content, placement = 'top', className }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className={clsx('tooltip', `tooltip--${placement}`, className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
      tabIndex={0}
      role="button"
      aria-label="Mehr Informationen"
    >
      <span className="tooltip__trigger">{label}</span>
      <span className={clsx('tooltip__bubble', visible && 'tooltip__bubble--visible')}>
        {content}
      </span>
    </span>
  );
}

