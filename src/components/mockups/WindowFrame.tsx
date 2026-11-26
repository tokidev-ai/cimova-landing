import type { ReactNode } from 'react';
import './mockups.css';

interface WindowFrameProps {
  title: string;
  className?: string;
  children?: ReactNode;
}

/** Dark glass app window: traffic-light dots + title bar. The container is `inline-size`, so mockups adapt to their own width. */
export function WindowFrame({ title, className, children }: WindowFrameProps) {
  return (
    <div className={`win glass${className ? ` ${className}` : ''}`}>
      <div className="win__bar">
        <span className="win__dots" aria-hidden="true">
          <i className="win__dot win__dot--a" />
          <i className="win__dot win__dot--b" />
          <i className="win__dot win__dot--c" />
        </span>
        <span className="win__title">{title}</span>
      </div>
      <div className="win__body">{children}</div>
    </div>
  );
}
