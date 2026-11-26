import { BankIcon, Money03Icon, SmartPhone01Icon } from '@hugeicons/core-free-icons';
import type { PaymentMethod } from '../../data/mock';
import { Icon } from '../ui/Icon';

/** Brand-palette tone for a service, matched by keyword (works for both full and short service names). */
export type ServiceTone = 'gel' | 'acril' | 'pedi' | 'art' | 'clasica';

export function serviceTone(service: string): ServiceTone {
  const s = service.toLowerCase();
  if (s.includes('gel')) return 'gel';
  if (s.includes('acr')) return 'acril';
  if (s.includes('pedi')) return 'pedi';
  if (s.includes('art')) return 'art';
  return 'clasica';
}

/** "Sofía Ramírez" -> "SR". */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** Initials in a brand-gradient circle. Decorative: the name always sits next to it. */
export function Avatar({ initials, className }: { initials: string; className?: string }) {
  return (
    <span className={`avatar${className ? ` ${className}` : ''}`} aria-hidden="true">
      {initials}
    </span>
  );
}

export function StatusPill({ status, children }: { status: 'confirmed' | 'pending'; children: string }) {
  return <span className={`pill pill--${status}`}>{children}</span>;
}

const METHOD_ICON = { cash: Money03Icon, zelle: BankIcon, venmo: SmartPhone01Icon } as const satisfies Record<
  PaymentMethod,
  typeof Money03Icon
>;

export function MethodIcon({ method, size = 16 }: { method: PaymentMethod; size?: number }) {
  return <Icon icon={METHOD_ICON[method]} size={size} />;
}

export function barWidth(amount: number, max: number): number {
  return Math.round((amount / max) * 10000) / 100;
}
