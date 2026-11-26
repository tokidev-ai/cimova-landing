# Cimova landing — rebranding total (diseño)

Fecha: 2026-11-26 · Estado: borrador para aprobación · Repo: `cimova-landing` (React 19 + Vite 8 + TS)

## 1. Intención

Rehacer por completo la landing de Cimova con la nueva identidad visual ("Cimova – Identidad Visual",
CIMOVA 2026). La página existe para **vender la app**: el visitante es el dueño de un negocio de
servicios (hoy belleza y bienestar) y la acción principal es **empezar la prueba gratis**. El equipo
aparece después, como respaldo de confianza, nunca por encima del producto.

- **Estructura y contenido**: muy parecidos a https://cimova.app/ (misma secuencia de secciones,
  mismos precios, mismos destinos de los CTAs).
- **Identidad**: estandarizada según el PDF de marca (paleta, tipografías, logo, iconografía,
  elementos gráficos).
- **Inspiración de experiencia**: https://useglow.io/ — nav flotante tipo píldora, sección de
  funciones fija que avanza con el scroll, dispositivos con resplandor, CTAs con brillo.
- **El diseño debe ser muy bueno y detallado, y las animaciones son importantes.**

## 2. Objetivos, no-objetivos, anti-objetivos

**Objetivos**
- Landing de una sola página, bilingüe ES/EN, dark-first, fiel al manual de marca.
- Animaciones fluidas y deliberadas en cada sección (ver §7), iguales en Safari y Chrome.
- Responsive impecable de 360 px a 1440 px+.
- Se ve primero en localhost; nada de commit/push/deploy sin autorización explícita del usuario.

**No-objetivos**
- Páginas de producto (GlowApp, BarberApp, SpaApp, CIMA), signup, términos y privacidad: ya existen
  en cimova.app; esta landing enlaza a ellas.
- Backend del formulario de contacto (ver §10).
- Modo claro.

**Anti-objetivos** (fracaso aunque "funcione")
- Que parezca una plantilla SaaS genérica o que el equipo/misión le roben protagonismo a la app.
- Usar el logo alterado (rotado, recoloreado, deformado, descompuesto) — prohibido por el manual.
- Animaciones que mareen, tapen contenido o hagan lenta la página; ignorar `prefers-reduced-motion`.
- Texto con poco contraste sobre fondo oscuro.

## 3. Restricciones

- **Stack**: se mantiene React + Vite + TypeScript (decidido). Se agrega **GSAP + ScrollTrigger**
  (gratis desde 2025) y **Lenis** para scroll suave. Nada más pesado.
- **Hosting**: Firebase Hosting, proyecto/sitio `cimova-landing` (ya configurado: `firebase.json`
  con `public: dist`). El deploy solo con autorización.
- **Git**: sin commits ni push sin autorización del usuario.
- **Accesibilidad**: WCAG AA en contraste, foco visible, navegación por teclado, `prefers-reduced-motion`.

## 4. Identidad visual (del PDF — obligatoria)

**Paleta**
| Token | Nombre | Hex | Uso |
|---|---|---|---|
| `--noche` | Noche | `#0A0714` | fondo base |
| `--aqua` | Aguamarina | `#5EEAD4` | acento principal, kickers, éxito |
| `--niebla` | Niebla | `#F3F0FA` | texto principal |
| `--lav-claro` | Lavanda claro | `#B9B2D2` | texto secundario |
| `--lav` | Lavanda | `#C4A6FF` | acento secundario, destacados |

Derivados permitidos (llamada del builder): superficies glass `rgba(243,240,250,0.04–0.08)` con borde
`rgba(243,240,250,0.10–0.16)` y `backdrop-filter: blur(16–24px)`; gradiente de marca
aguamarina→lavanda (el del isotipo) para textos destacados y CTA primario.

**Tipografía**: **Outfit** para títulos, nav, botones y números; **Lato** para texto. Ambas desde
Google Fonts (reemplazan a Manrope/JetBrains Mono actuales).

**Iconografía**: **Hugeicons**, acabado Standard, estilo Stroke (Solid para estados activos).
Paquete `@hugeicons/react` + `@hugeicons/core-free-icons`. Se reemplazan los emojis de cimova.app
(💅💈🧖🏔️) por iconos Hugeicons o el isotipo.

**Logo**: ya reconstruido en vector desde la geometría exacta del PDF (triángulos, estrella Nova,
órbita y letras CIMOVA). Archivos: `docs/superpowers/specs/assets/{logo-horizontal,isotipo,wordmark}.svg`
(se copian a `src/assets/brand/`). Los degradados del isotipo son aproximados (el PDF los guarda como
sombreados rasterizados): aguamarina `#6EE6D3` ↔ lavanda `#A9A6F5–#B9A8FF`; se ajustan a ojo contra el
PDF. Versión principal: horizontal. Mínimo 96 px de ancho (isotipo solo: 20 px). Respetar área de
protección. Isotipo solo: favicon y como marca en el CTA final/footer.

**El logo nunca se anima por partes** (ni rotar la órbita, ni separar estrella y cimas): el manual lo
prohíbe. Lo único permitido sobre el logo es un resplandor/brillo suave alrededor (p. ej. en hover del
nav o en su entrada con fundido). En cambio, la **Estrella Nova suelta** (elemento gráfico, no el logo)
sí puede pulsar, brillar y girar: es la que se anima en kickers, fondos y CIMA. *(llamada mía, resuelve
una contradicción del borrador)*

**Elementos gráficos** (todos deben aparecer):
- **Estrella Nova** (4 puntas): viñetas, kickers, checks de listas, acciones de CIMA.
- **Cimas en capas**: siluetas montañosas superpuestas en el hero (y eco suave en el CTA final).
- **Focos de luz**: halos difusos violeta y aguamarina de fondo.
- **Efecto glass**: todas las tarjetas.
- **Iconos personalizados**: variantes de montaña/estrella del PDF (p. 17) para decorar.

**Tono y voz**: directo, cercano, formal, respetuoso. Ni divertido ni casual ni irreverente.
Slogan oficial: **"Tu negocio bajo control"**.

## 5. Arquitectura de la página

Una sola página. Orden y contenido:

```
[Nav flotante glass]  logo · Funciones · CIMA · Soluciones · Precios · Equipo · ES/EN · Hablemos · Empieza gratis
1 HERO        kicker "Belleza y bienestar" · H1 "Tu negocio bajo control" · bajada · 2 CTAs
              · línea "Para salones de uñas · barberías · spas · estudios de belleza"
              · mockup del panel (Reservas + Resumen) con resplandor · cimas en capas · halos · estrellas
2 POR QUÉ     6 beneficios (tarjetas glass)
3 FUNCIONES   sección fija: pestañas Clientes / Reservas / Pagos, cambian con el scroll
4 CIMA        texto + chat de WhatsApp animado
5 SOLUCIONES  GlowApp · BarberApp · SpaApp · Servicios del Hogar (pronto)
6 PRECIOS     Starter $39 · Professional $89 (más popular) · Business $199
7 EQUIPO      misión · 4 valores · equipo (iniciales hasta tener fotos)
8 CTA FINAL   + CONTACTO (formulario)
9 FOOTER
```

### Contenido por sección

El copy se toma tal cual de cimova.app: **inglés de https://cimova.app/** y **español de
https://cimova.app/es** (usa tú, no vos ni usted). Solo cambian el H1 del hero y el título de "Por qué"
(de "negocio de belleza" a la promesa de marca). Donde el PDF aporta texto (misión, valores, propuesta
de valor) se usa el del PDF, corregido de typos, con traducción al inglés.

1. **Hero**
   - ES: "Tu negocio bajo control." / EN: "Your business, under control."
   - Bajada (adaptada de cimova.app): "Reservas, clientes, pagos y CIMA, un asistente con IA que agenda
     por WhatsApp. Todo en una sola plataforma." (EN equivalente).
   - CTAs: **Empieza gratis** → signup (ver URLs abajo) · **Ver cómo funciona** → `#funciones`.
   - Mockup: ventana "Reservas — GlowApp" (Hoy · Jueves 26, 5 citas · $255, toggle Día/Semana, 5 citas
     con estado Confirmada/Pendiente) + tarjeta "Resumen" superpuesta (Ingresos hoy $255, Reservas 5,
     Clientes nuevos 2, barras por servicio, pagos recientes). Datos exactos de cimova.app.
2. **Por qué Cimova** — "Hecho para negocios de servicios, no software genérico." Seis tarjetas:
   En tu idioma · Tu propia página de reservas · CIMA agenda por ti 24/7 · Sin comisiones ·
   Todo en un lugar · Menos ausencias. (Textos de cimova.app.)
3. **Funciones** — "Todo lo que tu negocio necesita, bien hecho." Tres pasos con su mockup:
   Clientes (tabla de 248 clientes, 6 filas), Reservas (calendario del día), Pagos (Hoy $255 /
   Semana $1,340 / Mes $5,820 + 5 pagos Zelle/Efectivo/Venmo). Datos de cimova.app.
4. **CIMA** — "Conoce a CIMA, tu recepcionista con IA." 3 puntos con estrella Nova; CTAs
   "Quiero CIMA" → `/signup`, "Saber más" → `https://cimova.app/cima`. Chat "CIMA · Bella Studio" con
   la conversación de cimova.app. El avatar de CIMA es una **Estrella Nova** sobre círculo con
gradiente de marca (el PDF asigna la estrella a "acciones del asistente"), no el emoji 🏔️.
5. **Soluciones** — "Una app para cada negocio." Tarjetas GlowApp (`/glowapp`), BarberApp (`/barberapp`),
   SpaApp (`/spaapp`) + Servicios del Hogar con badge "Pronto" (sin link).
6. **Precios** — "Precios simples. Sin comisiones." Planes y features idénticos a cimova.app; Starter y
   Professional → `/signup?plan=…`, Business → `#contacto`. Nota: 14 días gratis, sin tarjeta.
7. **Equipo** — misión del PDF ("Impulsar cada negocio hacia una nueva cima…"), propuesta de valor
   ("Menos tareas que gestionar. Más control sobre el negocio."), 4 valores del PDF, y 4 tarjetas de
   equipo. Sección compacta. **Los nombres llegan después**: mientras tanto cada tarjeta muestra el rol
   (Fundación y Dirección, Producto y Diseño, Ingeniería, Comunidad y Crecimiento) con un icono Hugeicons,
   sin nombres ni iniciales inventadas. Los datos viven en un arreglo de `config.ts`
   (`{ name?, role, photo? }`): al cargar `name` la tarjeta muestra iniciales + nombre; al cargar `photo`,
   la foto. Así sumar al equipo es solo editar datos.
8. **CTA final + Contacto** — "Tu industria merece software hecho para ella." + formulario de cimova.app
   (nombre, email, teléfono opcional, tipo de negocio con las 8 opciones, mensaje opcional, aceptación de
   términos) + link a WhatsApp `https://wa.me/17039289235`.
9. **Footer** — logo, "Software vertical para negocios latinos de servicios en EE.UU. Annandale, VA.",
   columnas Productos / Empresa / Legal (links de cimova.app), "© 2026 ADEC Nova LLC", "Hecho en EE.UU.
   · Soporte en inglés y español". Banner de cookies (Aceptar/Rechazar) como el actual.

Todos los destinos externos van como URLs absolutas a `https://cimova.app/...`, centralizados en
`src/config.ts`, **dependientes del idioma** igual que cimova.app: en ES llevan prefijo `/es`
(`/es/signup`, `/es/signup?plan=starter|professional`, `/es/cima`, `/es/glowapp`, `/es/barberapp`,
`/es/spaapp`); en EN van sin prefijo (`/signup`, …). `/terms` y `/privacy` no llevan prefijo en ningún
idioma. WhatsApp: `https://wa.me/17039289235` con el texto prellenado de cimova.app según idioma.

## 6. Enfoques considerados

| | Enfoque | Trade-off |
|---|---|---|
| **A (elegido)** | React + Vite actual + GSAP/ScrollTrigger + Lenis | Reusa lo que ya se publica en Firebase; animaciones de scroll fijadas robustas en Safari/Chrome; +~45 KB gz de JS |
| B | Migrar a Astro + islas React | Mejor HTML estático/SEO, pero rehacer el andamiaje y las secciones animadas igual necesitan JS; poca ganancia real |
| C | React + Vite solo con CSS/IntersectionObserver | Lo más liviano, pero la sección fija con scroll queda pobre en Safari y menos fluida; contradice "animaciones importantes" |

El usuario eligió **A**.

## 7. Animación (central)

Biblioteca: GSAP + ScrollTrigger; Lenis sincronizado con ScrollTrigger. Con
`prefers-reduced-motion: reduce` → sin Lenis, sin pin/scrub, sin movimiento ambiental; todo aparece en
su estado final (fundidos cortos de opacidad como máximo).

- **Carga del hero** (timeline ~1.6 s): halos se encienden → cimas suben en capas con parallax
  distinto → kicker, H1 (por palabras), bajada y CTAs escalonados → el mockup entra con leve
  inclinación 3D que se endereza → la tarjeta "Resumen" entra después, flotando.
- **Ambiente continuo**: estrellas Nova sueltas con brillo/pulso suave; resplandor suave detrás del
  logo del nav al hacer hover (sin mover partes del logo); halos que derivan despacio; estrellas
  pequeñas titilando.
- **Parallax del hero** al hacer scroll: cimas y halos a distintas velocidades; el mockup se aleja.
- **Nav**: transparente arriba; al bajar se compacta en píldora glass flotante; resalta la sección
  activa con un indicador que se desliza.
- **Entradas por sección**: títulos por palabras/líneas, tarjetas escalonadas, números que cuentan
  hacia arriba ($255, $1,340, $5,820, 248).
- **Funciones (fijada)**: en escritorio la sección se fija ~3 pantallas; el progreso del scroll cambia
  Clientes → Reservas → Pagos con transición cruzada del mockup y del texto; pestañas y barra de
  progreso sincronizadas; click en pestaña salta al tramo correspondiente. En mobile **no** se fija:
  las tres funciones se apilan con entradas normales.
- **CIMA**: al entrar en pantalla, el chat se reproduce mensaje por mensaje con indicador "escribiendo…"
  y horas; al final aparece "✓ Reservado" con estrella Nova. Se reproduce una sola vez.
- **Soluciones / Precios**: hover con inclinación sutil y foco de luz que sigue al cursor (solo
  dispositivos con puntero fino); el plan Professional con borde de gradiente animado.
- **CTAs primarios**: brillo de gradiente que recorre el botón en hover; leve magnetismo.

Detalle exacto de curvas y duraciones: llamada del builder, con la sensación de useglow como vara.

## 8. Responsive

Breakpoints: 360, 768, 1024, 1280, 1440. En mobile: nav con menú hamburguesa en panel glass; mockup del
hero escalado debajo del texto (la tarjeta "Resumen" se esconde o se superpone más chica); funciones
apiladas sin pin; precios apilados con Professional primero; equipo en grilla de 2.

## 9. Idiomas

ES y EN con el sistema actual (`src/i18n.ts`, toggle en el nav, recordado en `localStorage`).
Idioma por defecto: **ES** (como hoy en `config.ts`). Cada string de la página vive en el diccionario.

## 10. Lo que queda abierto / llamadas del builder

- **Formulario de contacto**: hoy no envía a ningún lado (TODO en el repo). Se mantiene así,
  mostrando el estado de "enviado"; conectarlo a un backend es un paso posterior.
- **Mockups**: se construyen en HTML/CSS (no imágenes) para que se animen y se vean nítidos.
- Estructura de componentes, nombres de archivos y organización del CSS: llamada del builder. Se
  reemplazan los componentes actuales (Concept, Story, Mission, HeroArt, Starfield, etc.) por los nuevos;
  lo que no se use se borra.
- Ajuste fino del degradado del logo, curvas de animación y textos ES de los mockups: llamada del
  builder, revisados con el usuario en localhost.
