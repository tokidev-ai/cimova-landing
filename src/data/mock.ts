/**
 * Language-agnostic mockup data (names, amounts, times).
 * Text that differs by language (statuses, relative dates, labels, chat lines) lives in
 * `Dict.mock` / `Dict.cima` and is referenced here by key or index.
 */

export type BookingStatus = 'confirmed' | 'pending';
export type PaymentMethod = 'cash' | 'zelle' | 'venmo';
export type LastVisit = 'yesterday' | 'days3' | 'today' | 'week1' | 'weeks2' | 'month1';

export interface Booking {
  time: string;
  client: string;
  service: string;
  staff: string;
  status: BookingStatus;
}

export const BOOKINGS: Booking[] = [
  { time: '9:00', client: 'Sofía Ramírez', service: 'Manicura Gel', staff: 'Ana', status: 'confirmed' },
  { time: '10:30', client: 'Valentina Gómez', service: 'Pedicura Spa', staff: 'Ana', status: 'confirmed' },
  { time: '12:00', client: 'Lucía Fernández', service: 'Uñas Acrílicas', staff: 'Karen', status: 'pending' },
  { time: '2:00', client: 'Camila Torres', service: 'Nail Art Diseño', staff: 'Ana', status: 'confirmed' },
  { time: '3:30', client: 'Isabella Cruz', service: 'Manicura Clásica', staff: 'Karen', status: 'confirmed' },
];

/** Overview card headline numbers. */
export const OVERVIEW = { revenue: 255, bookings: 5, newClients: 2, trend: '+18%' } as const;

/** "Payments by service" bars. */
export const SERVICE_TOTALS: { service: string; amount: number }[] = [
  { service: 'Gel', amount: 90 },
  { service: 'Acrílicas', amount: 65 },
  { service: 'Pedicura', amount: 60 },
  { service: 'Nail Art', amount: 55 },
  { service: 'Clásica', amount: 30 },
];

export interface ClientRow {
  initials: string;
  name: string;
  phone: string;
  last: LastVisit;
  total: number;
}

export const CLIENT_COUNT = 248;

export const CLIENTS: ClientRow[] = [
  { initials: 'SR', name: 'Sofía Ramírez', phone: '(703) 555-0142', last: 'yesterday', total: 540 },
  { initials: 'VG', name: 'Valentina Gómez', phone: '(571) 555-0198', last: 'days3', total: 675 },
  { initials: 'LF', name: 'Lucía Fernández', phone: '(703) 555-0121', last: 'today', total: 890 },
  { initials: 'CT', name: 'Camila Torres', phone: '(202) 555-0133', last: 'week1', total: 360 },
  { initials: 'IC', name: 'Isabella Cruz', phone: '(571) 555-0176', last: 'weeks2', total: 210 },
  { initials: 'MD', name: 'Martina Díaz', phone: '(703) 555-0187', last: 'month1', total: 135 },
];

export interface PaymentRow {
  client: string;
  service: string;
  method: PaymentMethod;
  amount: number;
}

export const PAYMENTS: PaymentRow[] = [
  { client: 'Lucía Fernández', service: 'Uñas Acrílicas', method: 'zelle', amount: 65 },
  { client: 'Sofía Ramírez', service: 'Manicura Gel', method: 'cash', amount: 45 },
  { client: 'Valentina Gómez', service: 'Pedicura Spa', method: 'venmo', amount: 60 },
  { client: 'Camila Torres', service: 'Nail Art Diseño', method: 'zelle', amount: 55 },
  { client: 'Isabella Cruz', service: 'Manicura Clásica', method: 'cash', amount: 30 },
];

export const PERIOD_TOTALS = { today: 255, week: 1340, month: 5820 } as const;

/** CIMA chat skeleton: speaker + time. The text of line `i` is `Dict.cima.messages[i]`. */
export const CHAT: { side: 'client' | 'cima'; time: string }[] = [
  { side: 'client', time: '2:11' },
  { side: 'cima', time: '2:11' },
  { side: 'client', time: '2:12' },
  { side: 'cima', time: '2:12' },
  { side: 'client', time: '2:13' },
  { side: 'cima', time: '2:13' },
];
