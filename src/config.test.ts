import { appUrl, legalUrl, whatsappUrl, initialsOf, TEAM } from './config';

test('ES links carry /es prefix', () => expect(appUrl('es', '/signup?plan=starter')).toBe('https://cimova.app/es/signup?plan=starter'));
test('EN links have no prefix', () => expect(appUrl('en', '/glowapp')).toBe('https://cimova.app/glowapp'));
test('legal links never prefixed', () => expect(legalUrl('privacy')).toBe('https://cimova.app/privacy'));
test('whatsapp info ES', () => expect(whatsappUrl('es', 'info')).toBe('https://wa.me/17039289235?text=' + encodeURIComponent('Hola, quiero más información sobre CIMOVA.')));
test('initials', () => { expect(initialsOf('Ana María Pérez')).toBe('AP'); expect(initialsOf('Rodrigo')).toBe('R'); });
test('team has 4 slots, no fake names', () => { expect(TEAM).toHaveLength(4); expect(TEAM.every(m => !m.name)).toBe(true); });
