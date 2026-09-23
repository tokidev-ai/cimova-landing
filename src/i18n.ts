export type Lang = 'es' | 'en';

export const translations = {
  es: {
    meta: { title: 'Cimova — La nueva cima', description: 'Cimova crea software bilingüe para los negocios latinos de servicio en EE.UU.' },
    nav: { mission: 'Misión', story: 'Historia', team: 'Equipo', products: 'Productos', contact: 'Contacto' },
    hero: { eyebrow: 'Tecnología para negocios de servicio', t1: 'Impulsamos cada negocio', t2: 'hacia una nueva cima.', sub: 'Cimova crea software bilingüe para los negocios latinos de servicio en EE.UU. — innovación, tecnología y estrategia hechas para el dueño.', c1: 'Nuestra historia', c2: 'Hablemos' },
    concept: { kicker: 'El nombre', l1: 'La cumbre. El punto más alto, el máximo potencial.', l2: 'Lo nuevo. Una estrella que multiplica su brillo.', tag: 'La nueva cima.', tagSub: 'Llevar cada negocio a su siguiente punto de crecimiento.' },
    story: { kicker: 'Nuestra historia', title: 'Nacimos viendo un hueco que nadie estaba llenando.', steps: [
      { k: '01', title: 'Lo vimos de cerca', body: 'Salones, barberías, cuadrillas de limpieza: negocios latinos que sostienen barrios enteros en EE.UU., manejados con libretas, WhatsApp y memoria.' },
      { k: '02', title: 'El hueco', body: 'El software existía, pero pensado para grandes cadenas, en inglés y con precios de corporación. Nadie lo estaba construyendo para el dueño.' },
      { k: '03', title: 'Así nació Cimova', body: 'Tecnología bilingüe, simple y a la medida de quien atiende, cobra y hace crecer su negocio todos los días.' }
    ] },
    mission: { kicker: 'Misión', quote: 'Impulsar cada negocio hacia una nueva cima mediante innovación, tecnología y estrategia.', vk: 'Lo que nos mueve', values: [
      { n: '01', title: 'Bilingüe de verdad', body: 'No traducimos al final. Diseñamos en español e inglés desde el primer día.' },
      { n: '02', title: 'Para el dueño, no la corporación', body: 'Herramientas que se entienden en cinco minutos, entre cita y cita.' },
      { n: '03', title: 'Cada cita cuenta', body: 'Proteger contra ausencias y pagos perdidos es un principio de diseño, no un extra.' },
      { n: '04', title: 'Innovación con los pies en la tierra', body: 'Usamos tecnología nueva solo cuando resuelve un problema real.' }
    ] },
    team: { kicker: 'Equipo', title: 'Las personas detrás de Cimova.', sub: 'Un equipo pequeño, bilingüe y cercano a los negocios que servimos.', name: 'Nombre Apellido', note: 'FOTO PRÓXIMAMENTE', roles: ['Fundación y Dirección', 'Producto y Diseño', 'Ingeniería', 'Comunidad y Crecimiento'] },
    products: { kicker: 'Productos', title: 'Lo que estamos construyendo.', sub: 'Cada producto tiene su propia casa. Aquí te los presentamos.', glowCat: 'Belleza y Bienestar', glowBadge: 'Disponible', glowPitch: 'Citas, recordatorios y pagos para salones, spas y barberías — en español y en inglés.', glowLink: 'Conocer GlowApp', homeName: 'Servicios del Hogar', homeCat: 'Hogar', homeBadge: 'Pronto', homePitch: 'Agenda, cotizaciones y cobros para limpieza, jardinería, plomería y más.', homeLink: 'Avísame cuando salga' },
    contact: { kicker: 'Contacto', title: 'Hablemos.', sub: '¿Tienes un negocio de servicio, una idea o quieres sumarte al equipo? Escríbenos.', wa: 'Escríbenos por WhatsApp', name: 'Nombre', email: 'Correo electrónico', msg: '¿En qué podemos ayudarte?', types: ['Tengo un negocio', 'Quiero unirme', 'Otro'], send: 'Enviar mensaje', sentT: '¡Mensaje enviado!', sentB: 'Te respondemos en menos de 48 horas.', again: 'Enviar otro' },
    footer: { products: 'Productos', company: 'Empresa', legal: 'Legal', privacy: 'Privacidad', terms: 'Términos', privacyHref: '/es/privacidad', termsHref: '/es/terminos', rights: 'Todos los derechos reservados.' },
    cookie: { text: 'Usamos cookies para entender cómo se usa el sitio y mejorarlo.', accept: 'Aceptar', reject: 'Rechazar' }
  },
  en: {
    meta: { title: 'Cimova — The new peak', description: 'Cimova builds bilingual software for Latino-owned service businesses in the US.' },
    nav: { mission: 'Mission', story: 'Story', team: 'Team', products: 'Products', contact: 'Contact' },
    hero: { eyebrow: 'Technology for service businesses', t1: 'We lift every business', t2: 'toward a new peak.', sub: 'Cimova builds bilingual software for Latino-owned service businesses in the US — innovation, technology and strategy made for the owner.', c1: 'Our story', c2: "Let's talk" },
    concept: { kicker: 'The name', l1: 'The summit. The highest point, full potential.', l2: 'The new. A star that multiplies its brightness.', tag: 'The new peak.', tagSub: 'Taking every business to its next point of growth.' },
    story: { kicker: 'Our story', title: 'We started by seeing a gap nobody was filling.', steps: [
      { k: '01', title: 'We saw it up close', body: 'Salons, barbershops, cleaning crews: Latino businesses that hold entire US neighborhoods together, run on notebooks, WhatsApp and memory.' },
      { k: '02', title: 'The gap', body: 'Software existed — built for big chains, English-only, with enterprise pricing. Nobody was building it for the owner.' },
      { k: '03', title: 'So Cimova was born', body: 'Bilingual technology, simple and shaped around the people who serve, charge and grow their business every day.' }
    ] },
    mission: { kicker: 'Mission', quote: 'To lift every business toward a new peak through innovation, technology and strategy.', vk: 'What drives us', values: [
      { n: '01', title: 'Truly bilingual', body: "We don't translate at the end. We design in Spanish and English from day one." },
      { n: '02', title: 'For the owner, not the enterprise', body: 'Tools you understand in five minutes, between one appointment and the next.' },
      { n: '03', title: 'Every appointment counts', body: 'Protecting against no-shows and lost payments is a design principle, not an add-on.' },
      { n: '04', title: 'Grounded innovation', body: 'We use new technology only when it solves a real problem.' }
    ] },
    team: { kicker: 'Team', title: 'The people behind Cimova.', sub: 'A small, bilingual team, close to the businesses we serve.', name: 'Full Name', note: 'PHOTO COMING SOON', roles: ['Founder & Direction', 'Product & Design', 'Engineering', 'Community & Growth'] },
    products: { kicker: 'Products', title: "What we're building.", sub: 'Each product has its own home. Here we just introduce them.', glowCat: 'Beauty & Wellness', glowBadge: 'Live', glowPitch: 'Appointments, reminders and payments for salons, spas and barbershops — in Spanish and English.', glowLink: 'Explore GlowApp', homeName: 'Home Services', homeCat: 'Home', homeBadge: 'Soon', homePitch: 'Scheduling, quotes and payments for cleaning, landscaping, plumbing and more.', homeLink: 'Notify me at launch' },
    contact: { kicker: 'Contact', title: "Let's talk.", sub: 'Run a service business, have an idea, or want to join the team? Write to us.', wa: 'Message us on WhatsApp', name: 'Name', email: 'Email', msg: 'How can we help?', types: ['I run a business', 'I want to join', 'Other'], send: 'Send message', sentT: 'Message sent!', sentB: "We'll reply within 48 hours.", again: 'Send another' },
    footer: { products: 'Products', company: 'Company', legal: 'Legal', privacy: 'Privacy', terms: 'Terms', privacyHref: '/en/privacy', termsHref: '/en/terms', rights: 'All rights reserved.' },
    cookie: { text: 'We use cookies to understand how the site is used and improve it.', accept: 'Accept', reject: 'Decline' }
  }
} as const;

type Widen<T> = T extends string ? string : T extends readonly (infer U)[] ? readonly Widen<U>[] : { readonly [K in keyof T]: Widen<T[K]> };
export type Dict = Widen<(typeof translations)['es']>;
