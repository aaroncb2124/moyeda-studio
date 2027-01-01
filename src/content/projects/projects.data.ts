import { ProjectsListSchema, type Project } from "@/lib/content/projects.schema";

const RAW_PROJECTS: Project[] = [
  {
    id: "ms-01",
    slug: "pabellon-atardecer-saltillo",
    title: {
      es: "Pabellón Atardecer",
      en: "Sunset Pavilion",
    },
    category: "diseno",
    location: "Saltillo, Coahuila",
    year: 2026,
    areaM2: 640,
    status: "completed",
    featured: true,
    coverImage: "/images/projects/hero-pavilion.jpg",
    gallery: [
      "/images/projects/hero-pavilion.jpg",
      "/images/projects/terraza-pergola.jpg",
      "/images/projects/obra-despues.jpg",
    ],
    summary: {
      es: "Pabellón arquitectónico contemporáneo en piedra caliza y grandes vanos de vidrio que celebra la luz del desierto al caer la tarde.",
      en: "Contemporary limestone and glass architectural pavilion designed to frame Northern Mexico's golden dusk light.",
    },
    narrative: {
      es: "Concebido como un volumen horizontal honesto y monumental, Pabellón Atardecer articula columnas pétreas en travertino local con una cubierta en voladizo y cancelería negra de piso a techo. Al anochecer, la iluminación cálida empotrada convierte la fachada en una linterna serena que dialoga con las montañas de Saltillo.",
      en: "Conceived as a calm, monumental horizontal volume, Sunset Pavilion pairs local travertine stone columns with a cantilevered roof plane and floor-to-ceiling matte black steel glazing. At twilight, warm architectural lighting transforms the pavilion into a quiet lantern set against the Saltillo mountains.",
    },
    scope: [
      { es: "Diseño arquitectónico y proyecto ejecutivo", en: "Architectural design & construction blueprints" },
      { es: "Ingeniería de iluminación arquitectónica", en: "Architectural lighting engineering" },
      { es: "Construcción integral y supervisión de acabados", en: "Full construction & finish supervision" },
    ],
    materials: [
      { es: "Piedra travertino mate de formato monumental", en: "Honed travertine stone cladding" },
      { es: "Herrería estructural en negro carbón", en: "Matte charcoal architectural steel" },
      { es: "Vidrio templado de control solar", en: "Solar-control tempered glazing" },
      { es: "Iluminación LED cálida 2700K indirecta", en: "Indirect 2700K warm architectural lighting" },
    ],
  },
  {
    id: "ms-02",
    slug: "casa-cantera-norte",
    title: {
      es: "Casa Cantera Norte",
      en: "Cantera Norte Residence",
    },
    category: "construccion",
    location: "Saltillo, Coahuila",
    year: 2026,
    areaM2: 340,
    status: "completed",
    featured: true,
    coverImage: "/images/projects/residencia-piedra.jpg",
    gallery: [
      "/images/projects/residencia-piedra.jpg",
      "/images/projects/obra-despues.jpg",
      "/images/projects/obra-antes.jpg",
    ],
    summary: {
      es: "Residencia contemporánea de dos niveles que combina piedra laja natural, duela de nogal vertical y estructura metálica negra.",
      en: "Two-story contemporary residence blending stacked natural quarry stone, vertical walnut slats, and matte black steel.",
    },
    narrative: {
      es: "Casa Cantera Norte responde al clima extremoso de Coahuila mediante volúmenes sobrios que generan sombra profunda y aislamiento térmico natural. Ejecutamos desde la losa aligerada con casetón de poliestireno hasta el último detalle de cantería y cancelería, garantizando eficiencia energética y cero filtraciones.",
      en: "Cantera Norte Residence responds to Coahuila's semi-arid climate through crisp overhangs that create deep shade and natural thermal inertia. Executed end-to-end from the insulated waffle-slab structure to hand-laid quarry stone and custom steelwork.",
    },
    scope: [
      { es: "Construcción estructural con losa aligerada", en: "Structural construction with insulated waffle slabs" },
      { es: "Fachada en piedra natural y madera exterior", en: "Natural stone & exterior timber facade" },
      { es: "Administración de obra y entregas parciales", en: "Construction management & milestone reporting" },
    ],
    materials: [
      { es: "Piedra laja natural apilada a mano", en: "Hand-stacked natural quarry stone" },
      { es: "Listones verticales de madera tratada tipo nogal", en: "Weather-treated vertical walnut slats" },
      { es: "Losa aligerada con casetón térmico", en: "Thermally insulated concrete waffle slab" },
      { es: "Barandal de vidrio templado y acero negro", en: "Tempered glass railing & black steel framing" },
    ],
    beforeAfter: {
      beforeImage: "/images/projects/obra-antes.jpg",
      afterImage: "/images/projects/obra-despues.jpg",
      beforeLabel: { es: "Avance · Colado de Losa", en: "Progress · Waffle Slab" },
      afterLabel: { es: "Obra Terminada", en: "Completed Space" },
      caption: {
        es: "Transición desde el armado estructural y ductería en losa aligerada hasta la entrega del espacio social a doble altura.",
        en: "Transition from structural waffle-slab rebar and conduits to the completed double-height living volume.",
      },
    },
  },
  {
    id: "ms-03",
    slug: "suite-grafito-editorial",
    title: {
      es: "Suite Grafito & Roble",
      en: "Graphite & Oak Suite",
    },
    category: "interiorismo",
    location: "Ramos Arizpe, Coahuila",
    year: 2025,
    areaM2: 68,
    status: "completed",
    featured: true,
    coverImage: "/images/projects/recamara-editorial.jpg",
    gallery: [
      "/images/projects/recamara-editorial.jpg",
      "/images/projects/bano-marmol.jpg",
    ],
    summary: {
      es: "Interiorismo de recámara principal con molduras arquitectónicas en carbón mate, luz cálida puntual y textiles en lino natural.",
      en: "Master suite interior architecture featuring matte charcoal wall paneling, warm architectural sconces, and natural linens.",
    },
    narrative: {
      es: "Diseñada como un refugio sereno de estética hotelera de autor, esta suite equilibra el dramatismo de un muro cabecero con molduras en grafito profundo frente a la calidez del roble natural, la iluminación indirecta regulable y una paleta textil en arena y camello.",
      en: "Designed as a serene boutique-hotel sanctuary, this master suite balances a deep charcoal paneled accent wall with warm oak flooring, dimmable indirect lighting, and layered sand and camel textiles.",
    },
    scope: [
      { es: "Interiorismo integral y curaduría de color", en: "Complete interior design & color curation" },
      { es: "Carpintería arquitectónica y molduras a medida", en: "Custom architectural millwork & paneling" },
      { es: "Escenas de iluminación cálida dimerizable", en: "Dimmable warm lighting scenes" },
    ],
    materials: [
      { es: "Molduras arquitectónicas en laca carbón mate", en: "Matte charcoal lacquered wall moldings" },
      { es: "Duela de madera de roble europeo", en: "European oak wood flooring" },
      { es: "Luminarias murales en latón cepillado", en: "Brushed brass architectural wall sconces" },
      { es: "Textiles en lino y algodón orgánico", en: "Organic linen & cotton textiles" },
    ],
  },
  {
    id: "ms-04",
    slug: "terraza-pergola-nocturna",
    title: {
      es: "Terraza Pérgola & Fuente",
      en: "Pergola & Water Terrace",
    },
    category: "diseno",
    location: "Saltillo, Coahuila",
    year: 2026,
    areaM2: 145,
    status: "completed",
    featured: true,
    coverImage: "/images/projects/terraza-pergola.jpg",
    gallery: [
      "/images/projects/terraza-pergola.jpg",
      "/images/projects/hero-pavilion.jpg",
    ],
    summary: {
      es: "Área social exterior con pérgola estructural negra, cocina de asador equipada, fuente escultórica y paisajismo nocturno.",
      en: "Outdoor social terrace with a matte black steel pergola, architectural grilling kitchen, lit stone water feature, and landscaping.",
    },
    narrative: {
      es: "Pensada para extender la vida familiar hacia el jardín durante todo el año, la terraza integra un núcleo gastronómico completo bajo una pérgola de acero negro mate, acompañado de un muro llorón en piedra oscura que aporta frescura acústica y visual.",
      en: "Designed to extend family gatherings outdoors year-round, this terrace integrates a full outdoor kitchen beneath a matte black structural pergola paired with an illuminated dark stone water feature for acoustic calm.",
    },
    scope: [
      { es: "Diseño de terraza, pérgola y cocina exterior", en: "Terrace, pergola & outdoor kitchen design" },
      { es: "Paisajismo arquitectónico e iluminación exterior", en: "Architectural landscaping & exterior lighting" },
      { es: "Construcción llave en mano", en: "Turnkey construction delivery" },
    ],
    materials: [
      { es: "Acero estructural negro con pintura electrostática", en: "Powder-coated matte black structural steel" },
      { es: "Granito flameado para barra exterior", en: "Flamed granite outdoor countertops" },
      { es: "Recinto volcánico en fuente iluminada", en: "Volcanic basalt stone water feature" },
    ],
  },
  {
    id: "ms-05",
    slug: "bano-travertino-nogal",
    title: {
      es: "Baño de Autor Travertino",
      en: "Travertine Signature Bath",
    },
    category: "interiorismo",
    location: "Saltillo, Coahuila",
    year: 2025,
    areaM2: 24,
    status: "completed",
    featured: false,
    coverImage: "/images/projects/bano-marmol.jpg",
    gallery: [
      "/images/projects/bano-marmol.jpg",
      "/images/projects/recamara-editorial.jpg",
    ],
    summary: {
      es: "Espacio de bienestar minimalista con tocador flotante en mármol vetado, celosía vertical de nogal y grifería empotrada negra.",
      en: "Minimalist spa bath combining a veined marble floating vanity, vertical walnut slats, and matte black wall-mounted fixtures.",
    },
    narrative: {
      es: "Un ejercicio de precisión en escala íntima: cada junta entre el mármol gris vetado, la madera tratada contra humedad y el espejo retroiluminado fue modulada al milímetro para generar una atmósfera limpia y escultórica.",
      en: "An exercise in precision at intimate scale: every seam between veined gray marble, moisture-treated walnut slats, and the backlit frameless mirror is aligned to the millimeter for a sculptural spa atmosphere.",
    },
    scope: [
      { es: "Diseño de interiorismo y despiece pétreo", en: "Interior design & stone joint detailing" },
      { es: "Instalaciones ocultas y grifería empotrada", en: "Concealed plumbing & wall-mounted fixtures" },
    ],
    materials: [
      { es: "Mármol travertino gris vetado", en: "Veined warm gray travertine marble" },
      { es: "Listones de nogal sellado marino", en: "Marine-sealed vertical walnut slats" },
      { es: "Grifería arquitectónica en negro mate", en: "Matte black architectural fixtures" },
    ],
  },
  {
    id: "ms-06",
    slug: "residencia-derramadero-administracion",
    title: {
      es: "Residencia Volumen Sur",
      en: "South Volume Residence",
    },
    category: "administracion",
    location: "Derramadero, Coahuila",
    year: 2026,
    areaM2: 410,
    status: "completed",
    featured: false,
    coverImage: "/images/projects/obra-despues.jpg",
    gallery: [
      "/images/projects/obra-despues.jpg",
      "/images/projects/obra-antes.jpg",
      "/images/projects/residencia-piedra.jpg",
    ],
    summary: {
      es: "Administración integral de obra y ejecución de residencia a doble altura con concreto aparente, vigas metálicas y control presupuestal transparente.",
      en: "Full construction management and execution of a double-height concrete and steel residence with transparent weekly cost control.",
    },
    narrative: {
      es: "Ubicada en el corredor residencial cercano a Derramadero, esta obra demostró el valor de la administración técnica profesional: entregas semanales auditables, cero desviaciones en el presupuesto maestro y acabados en concreto aparente y piedra caliza impecables.",
      en: "Located near the Derramadero corridor, this build highlights disciplined construction management: auditable weekly progress reports, zero budget overrun against the master schedule, and crisp architectural concrete and limestone finishes.",
    },
    scope: [
      { es: "Administración integral de obra y compras", en: "Full construction & procurement management" },
      { es: "Supervisión estructural y bitácora fotográfica", en: "Structural supervision & photo progress logs" },
      { es: "Entrega llave en mano con garantías", en: "Turnkey delivery with documented warranties" },
    ],
    materials: [
      { es: "Concreto arquitectónico aparente", en: "Board-formed & smooth architectural concrete" },
      { es: "Vigas IPR de acero estructural expuestas", en: "Exposed matte black structural steel beams" },
      { es: "Muros revestidos en piedra caliza cálida", en: "Warm limestone interior feature walls" },
    ],
    beforeAfter: {
      beforeImage: "/images/projects/obra-antes.jpg",
      afterImage: "/images/projects/obra-despues.jpg",
      beforeLabel: { es: "Etapa Estructural", en: "Structural Stage" },
      afterLabel: { es: "Entrega Final", en: "Final Handover" },
      caption: {
        es: "Seguimiento documentado desde la preparación de losa hasta el espacio habitable terminado.",
        en: "Documented transformation from slab preparation to completed double-height living space.",
      },
    },
  },
];

// Validate catalog against Zod schema at module load / build time (GitOps Content-as-Code)
export const PROJECTS: Project[] = ProjectsListSchema.parse(RAW_PROJECTS);

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
