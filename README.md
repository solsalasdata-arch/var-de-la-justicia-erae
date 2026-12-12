# EL VAR DE LA JUSTICIA
### ¿Quién arbitra cuando el algoritmo decide?

> **🏆 1.ᵉʳ Premio — Categoría Monografías**
> Congreso Internacional *“Inteligencia Artificial en la Justicia: Innovación y Justicia”* · Tucumán, Argentina · 12-13 de noviembre de 2026.
> Comité Evaluador: José Ignacio Pastores, Adolfo Iriarte Yanicelli y Ana María Basualdo.

**🔗 Sitio en vivo:** https://var-de-la-justicia-erae.vercel.app

Landing page interactiva que traduce a una experiencia web la monografía *El VAR de la Justicia: Inteligencia artificial, evaluación de riesgo y el Estándar de Revisabilidad Algorítmica Efectiva (ERAE) en el proceso penal*.

El proyecto cruza **Derecho Penal** e **Inteligencia Artificial / Ciencia de Datos**: toma la metáfora del VAR futbolístico para mostrar por qué un puntaje algorítmico de “riesgo” no puede fundar, por sí solo, una restricción de la libertad, y cómo auditarlo antes de decidir.

> *“Una cifra puede expresar una probabilidad, pero nunca debe confundirse con una sentencia. La inteligencia artificial puede ser asistente de línea. Nunca árbitro.”*

---

## Qué incluye

| Sección | Contenido |
| --- | --- |
| `#inicio` | Hero claro estilo galería: titular **EL VAR DE LA JUSTICIA**, una pelota de bronce con 3D opcional, el dato del 35 %, el desglose del puntaje 0,89 de Mateo, el reconocimiento del Congreso y accesos al estándar y al caso. Una barra de progreso de lectura acompaña el scroll en la navegación. |
| `#prologo` | *2050: El partido sin árbitro* vs. la sala penal a las 03:00 AM: repetición VAR paso a paso frente a un monitor que parpadea `0,89 / 1,00 — RIESGO ELEVADO` sin explicación posible. |
| `#caso` | **Caso Mateo** narrado minuto a minuto en la **Sala VAR Jurídica**, con marcador en vivo y controles para pausar, adelantar o ver todo: carátula del expediente (hipotético), alerta algorítmica, pedido de prisión preventiva, auditoría técnica que abre la caja negra (registro erróneo, variables proxy, falta de validación local; el 35 % del puntaje sale de un registro policial que no es de Mateo), **prueba de sustracción argumental** con interruptor real y extracto de la resolución judicial humana, fundada en el principio de inocencia y el derecho penal de acto. |
| `#erae` | El **VAR Jurídico** en cinco pasos (informe IA → revisión técnica → procesal → judicial → decisión humana) y las tres dimensiones inseparables del **ERAE**. La mesa de revisión ofrece modo libre o guiado sobre el mismo checklist, con una ficha final que se puede imprimir o guardar en PDF desde el navegador. |
| `#balanza` | Desglose interactivo del puntaje ficticio: quitá el dato erróneo, probá la sustracción y compará los escenarios. Los controles HTML funcionan con o sin 3D. |
| `#autoras` | Autoría, colaboración interdisciplinaria y fallo oficial del Comité Evaluador. |

**Jurisprudencia y normativa:** *State v. Loomis* (2016), *Ewert v. Canada* (2018), BVerfG (2023), *R (Bridges) v. South Wales Police* (2020), *Glukhin v. Rusia* (2023), *SCHUFA* (TJUE, 2023), *Bayarri vs. Argentina* (Corte IDH, 2008); arts. 18, 19, 43 y 75 inc. 22 CN, Ley 25.326, CPPF y Ley 27.785.

## Lectura en clase e idiomas

- **Glosario:** abrí los términos subrayados del relato para ver una definición. Podés cerrar el panel con Escape o con su botón. La sección Glosario reúne todas las definiciones.
- **Modo docente:** el control de navegación agranda la tipografía, reduce el movimiento y muestra sugerencias de debate y actividades. La preferencia se guarda en el navegador.
- **Idiomas:** español en `/`, inglés en `/en/` y portugués en `/pt/`, con metadatos propios. Los enlaces de idioma conservan la sección que se está leyendo. Las citas y los nombres de las fuentes oficiales se conservan en su idioma original. El [reglamento del concurso](https://congresoia.fam.org.ar/ponencias) admite trabajos en esos tres idiomas.
- **Tema claro y oscuro:** el sitio sigue la preferencia del sistema hasta que se elige un tema en la navegación. La elección se guarda en el navegador y la ficha se imprime en claro.
- **Uso sin conexión:** abrí el sitio con conexión antes de la clase y dejá que termine de preparar los archivos. Después podés usar ES, EN y PT sin red. Si tu navegador ofrece instalar la aplicación, podés hacerlo desde su menú; si no, el sitio funciona normalmente. Los enlaces a fuentes externas requieren conexión.
- **Autoevaluación:** seis preguntas sobre el caso ficticio, la prueba de sustracción y el ERAE, con explicaciones y una actividad opcional en modo docente. Las respuestas no se guardan ni se envían.
- **Compartir una revisión:** «Copiar enlace» incluye solo las marcas del checklist ERAE en el fragmento de la URL. Quien abre el enlace recibe una copia de esas marcas; no se sincronizan entre lectores ni se envían a un servidor.

## Stack

- [Vite](https://vite.dev/) + [React](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) (tema claro: fondo neutro `#E9E8E4`, tinta `#111214`, acento lima `#D7F23A`, naranja `#F2641E` para la acción principal y carmesí `#C8102E`)
- [Lucide Icons](https://lucide.dev/)
- Three.js, React Three Fiber y Drei para las dos escenas 3D. Sin WebGL 2 o si falla una escena, se muestra una alternativa 2D. Con movimiento reducido no hay giro automático ni transiciones animadas; el relato siempre se inicia a pedido.
- Tipografías: [Geist](https://vercel.com/font) y Geist Mono, servidas localmente.

Sin backend ni dependencias de datos externas: todo el contenido vive en `src/data/`.

## Desarrollo local

```bash
nvm use           # Node 24, la misma versión mayor que CI
npm ci
npm run dev       # servidor de desarrollo
npm run build     # type-check + build de producción en dist/
npm run preview   # sirve dist/ en http://localhost:4173
npm run lint
npm test
npx playwright install chromium
npm run test:e2e  # usa dist/; ejecutar npm run build antes
npm run report:size # mide por separado el JS inicial y el 3D diferido
```

## Deploy

El sitio se publica en **Vercel** (proyecto conectado a este repositorio, preset Vite). Cada push a `main` genera un despliegue de producción en https://var-de-la-justicia-erae.vercel.app y cada rama o PR recibe una URL de vista previa.

Vercel y CI usan Node 24. Las cabeceras están en `vercel.json`; los smoke tests aplican localmente la misma política. El resumen de CI registra los tamaños inicial y diferido (bytes y gzip), sin umbrales de bloqueo hasta contar con una línea base.

El dominio de producción figura en los metadatos de `index.html`, `public/robots.txt` y `public/sitemap.xml`; actualizalos juntos si cambia. Para regenerar la imagen social después de editar `scripts/social-card.svg`, corré `node scripts/render-social-card.mjs` con Chromium instalado (`npx playwright install chromium`).

## Estructura

```
src/
├── components/   Portada, relato, balanza, ERAE y escenas en three/
├── hooks/        Reproducción del relato y preferencias del dispositivo
├── data/         caso.ts (Mateo y desglose del puntaje) · erae.ts (pilares, precedentes, normas)
└── index.css     capa de Tailwind y utilidades del tema
public/           favicon.svg · balon-bronce.svg (imagen del hero)
```

## Créditos

- **Galilea Selena Churquina** — Autora de la monografía. Estudiante avanzada de Abogacía, Universidad Católica de Salta (UCASAL), Jujuy, Argentina · degalilea03@gmail.com
- **Lic. Sol Brenda Salas** — Colaboración técnica en IA y Ciencia de Datos. Licenciada en Ciencia de Datos (UCASAL), especialista en Inteligencia Artificial, Visión por Computadora y auditoría algorítmica.

> El caso Mateo es hipotético y tiene fines académicos. El desglose del puntaje y la resolución del relato son ilustrativos.
