export type Locale = "es" | "en";

export const dictionaries = {
  es: {
    nav: {
      studio: "Estudio",
      services: "Servicios",
      portfolio: "Obras",
      transformation: "Antes / Después",
      estimator: "Cotizar",
      cta: "Iniciar Proyecto",
      menuOpen: "Abrir menú",
      menuClose: "Cerrar menú",
    },
    hero: {
      eyebrow: "SALTILLO · RAMOS ARIZPE · DERRAMADERO",
      titleLine1: "Diseño que",
      titleLine2: "se vive.",
      subtitle:
        "Soluciones integrales para espacios extraordinarios. Creamos arquitectura funcional, atemporal y ejecutada con rigor constructivo.",
      ctaPrimary: "Cotizar mi proyecto",
      ctaSecondary: "Explorar portafolio",
      coordinates: "25.4232° N · 101.0053° W · COAHUILA, MÉXICO",
      disciplines: [
        "Diseño Arquitectónico",
        "Interiorismo",
        "Construcción",
        "Administración de Obra",
      ],
    },
    studio: {
      eyebrow: "EL ESTUDIO",
      headline: "Creamos espacios que inspiran, trascienden y reflejan tu esencia.",
      description:
        "En Moyeda Studio integramos la sensibilidad estética del diseño contemporáneo con la precisión técnica de la obra civil. Acompañamos cada proyecto desde el primer trazo hasta la entrega llave en mano en la región sureste de Coahuila.",
      metrics: [
        { value: "04", label: "Disciplinas integrales bajo un mismo estudio" },
        { value: "360°", label: "Control de presupuesto, calidad y calendario" },
        { value: "3", label: "Zonas de operación: Saltillo, Ramos Arizpe y Derramadero" },
      ],
      processTitle: "Metodología de trabajo",
      steps: [
        {
          num: "01",
          title: "Diagnóstico & Concepto",
          desc: "Analizamos terreno, orientación solar, estilo de vida y presupuesto objetivo antes de trazar la primera línea.",
        },
        {
          num: "02",
          title: "Proyecto & Visualización",
          desc: "Planos arquitectónicos, interiorismo detallado y recorridos fotorrealistas para validar cada material con certeza.",
        },
        {
          num: "03",
          title: "Ingeniería & Ejecución",
          desc: "Dirección técnica, obra civil con estándares estructurales rigurosos y supervisión continua en sitio.",
        },
        {
          num: "04",
          title: "Entrega Llave en Mano",
          desc: "Control de acabados de autor, pruebas de instalaciones y entrega documentada lista para habitar.",
        },
      ],
    },
    services: {
      eyebrow: "DISCIPLINAS",
      headline: "Arquitectura integral de principio a fin.",
      subtitle:
        "Cada proyecto puede contratarse por etapa independiente o como solución integral llave en mano.",
      quoteCta: "Cotizar esta disciplina",
      items: [
        {
          id: "diseno" as const,
          num: "01",
          title: "Diseño Arquitectónico",
          desc: "Proyectos residenciales y comerciales pensados para el clima, la luz natural y la plusvalía a largo plazo.",
          deliverables: [
            "Anteproyecto y zonificación",
            "Proyecto ejecutivo completo",
            "Renders arquitectónicos de alta fidelidad",
          ],
        },
        {
          id: "interiorismo" as const,
          num: "02",
          title: "Interiorismo",
          desc: "Curaduría de materiales pétreos, maderas, iluminación arquitectónica y mobiliario a medida.",
          deliverables: [
            "Paleta de materiales y acabados",
            "Diseño de iluminación y carpintería",
            "Ambientación y selección de mobiliario",
          ],
        },
        {
          id: "construccion" as const,
          num: "03",
          title: "Construcción",
          desc: "Ejecución en sitio con mano de obra especializada, control estructural y materiales certificados.",
          deliverables: [
            "Cimentación, losas aligeradas y estructura",
            "Instalaciones hidráulicas, eléctricas y clima",
            "Acabados premium y herrería arquitectónica",
          ],
        },
        {
          id: "llave-en-mano" as const,
          num: "04",
          title: "Administración de Obra",
          desc: "Transparencia financiera, bitácora semanal de avances y coordinación de contratistas sin sorpresas.",
          deliverables: [
            "Presupuesto maestro y catálogo de conceptos",
            "Reportes periódicos de avance de obra",
            "Control de calidad, compras y tiempos",
          ],
        },
      ],
    },
    portfolio: {
      eyebrow: "PORTAFOLIO SELECTO",
      headline: "Obras y espacios ejecutados.",
      subtitle:
        "Explora una selección de residencias, interiores, terrazas y pabellones desarrollados con identidad propia.",
      filters: {
        all: "Todos",
        diseno: "Diseño Arquitectónico",
        interiorismo: "Interiorismo",
        construccion: "Construcción",
        administracion: "Administración",
      },
      viewCase: "Ver caso de estudio",
      areaUnit: "m²",
      beforeAfterEyebrow: "RIGOR CONSTRUCTIVO",
      beforeAfterHeadline: "De la losa estructural al espacio terminado.",
      beforeAfterDesc:
        "Desliza el control para comparar la etapa de preparación estructural y colado de losa aligerada frente al resultado arquitectónico final.",
      sliderHint: "Arrastra o usa las flechas del teclado para comparar",
    },
    projectDetail: {
      back: "Volver al portafolio",
      location: "Ubicación",
      area: "Superficie",
      year: "Año",
      discipline: "Disciplina",
      statusCompleted: "Obra Terminada",
      statusProgress: "En Ejecución",
      scopeTitle: "Alcance del Proyecto",
      materialsTitle: "Paleta de Materiales",
      galleryTitle: "Galería Arquitectónica",
      beforeAfterTitle: "Proceso Constructivo · Antes y Después",
      ctaTitle: "¿Imaginas un espacio con este nivel de detalle?",
      ctaDesc:
        "Cuéntanos sobre tu terreno o remodelación en Saltillo, Ramos Arizpe o Derramadero.",
      ctaButton: "Cotizar un proyecto similar",
    },
    estimator: {
      eyebrow: "COTIZADOR & CONTACTO",
      headline: "Proyecta tu inversión en 4 pasos.",
      subtitle:
        "Obtén un rango orientativo al instante y envíanos tu ficha por formulario seguro o directo por WhatsApp.",
      stepLabel: "Paso",
      of: "de",
      prev: "Anterior",
      next: "Continuar",
      steps: {
        service: "1. Disciplina principal",
        zone: "2. Ubicación del proyecto",
        specs: "3. Superficie y nivel de acabados",
        contact: "4. Tus datos de contacto",
      },
      services: {
        diseno: { label: "Diseño Arquitectónico", note: "Planos, proyecto ejecutivo y renders" },
        interiorismo: { label: "Interiorismo", note: "Espacios interiores, iluminación y mobiliario" },
        construccion: { label: "Construcción", note: "Ejecución de obra civil y acabados" },
        "llave-en-mano": { label: "Integral Llave en Mano", note: "Diseño + Construcción + Administración" },
      },
      zones: {
        saltillo: "Saltillo",
        "ramos-arizpe": "Ramos Arizpe",
        derramadero: "Derramadero",
        otro: "Otra ubicación (Coahuila / NL)",
      },
      finishes: {
        esencial: { label: "Esencial", note: "Acabados limpios, funcionales y durables" },
        "residencial-plus": { label: "Residencial Plus", note: "Piedra natural, maderas selectas e iluminación" },
        autor: { label: "De Autor", note: "Mármoles, carpintería a medida y domótica" },
      },
      areaLabel: "Superficie aproximada",
      summaryCardTitle: "Estimado Orientativo",
      summaryDisclaimer:
        "Cifra de referencia sujeta a visita técnica, mecánica de suelos y proyecto ejecutivo.",
      timelineLabel: "Duración estimada",
      weeksUnit: "semanas",
      form: {
        name: "Nombre completo",
        namePlaceholder: "Ej. Alejandro Garza",
        email: "Correo electrónico",
        emailPlaceholder: "tu@correo.com",
        phone: "Teléfono / WhatsApp",
        phonePlaceholder: "844 000 0000",
        message: "Cuéntanos brevemente tu proyecto",
        messagePlaceholder:
          "¿Ya cuentas con terreno? ¿Qué estilo, espacios o fecha objetivo tienes en mente?",
        submit: "Enviar solicitud segura",
        submitting: "Validando y enviando...",
        whatsappCta: "Enviar resumen por WhatsApp",
        securityNote:
          "Formulario protegido contra spam e inyección de datos · Respuesta en menos de 24 h hábiles.",
        successTitle: "Solicitud recibida correctamente",
        successDesc:
          "Nuestro equipo revisará tu ficha técnica y se pondrá en contacto contigo a la brevedad. También puedes agilizar la conversación por WhatsApp.",
        errorGeneric: "No pudimos procesar tu solicitud. Verifica los campos e intenta nuevamente.",
      },
    },
    footer: {
      tagline: "Arquitectura que transforma vidas.",
      contactTitle: "Contacto Directo",
      coverageTitle: "Cobertura Regional",
      coverageText: "Saltillo · Ramos Arizpe · Derramadero, Coahuila, México.",
      navTitle: "Navegación",
      rights: "Todos los derechos reservados.",
      statusLabel: "Estado del servicio",
    },
  },
  en: {
    nav: {
      studio: "Studio",
      services: "Services",
      portfolio: "Works",
      transformation: "Before / After",
      estimator: "Estimate",
      cta: "Start a Project",
      menuOpen: "Open menu",
      menuClose: "Close menu",
    },
    hero: {
      eyebrow: "SALTILLO · RAMOS ARIZPE · DERRAMADERO",
      titleLine1: "Design meant",
      titleLine2: "to be lived.",
      subtitle:
        "Comprehensive architectural solutions for extraordinary spaces. Timeless contemporary design delivered with structural rigor.",
      ctaPrimary: "Estimate my project",
      ctaSecondary: "Explore portfolio",
      coordinates: "25.4232° N · 101.0053° W · COAHUILA, MEXICO",
      disciplines: [
        "Architectural Design",
        "Interior Design",
        "Construction",
        "Construction Management",
      ],
    },
    studio: {
      eyebrow: "THE STUDIO",
      headline: "We craft spaces that inspire, endure, and reflect your essence.",
      description:
        "At Moyeda Studio we unite contemporary architectural sensibility with disciplined on-site engineering. We guide every residential and commercial project from first sketch to turnkey handover across southeastern Coahuila.",
      metrics: [
        { value: "04", label: "Integrated disciplines under one roof" },
        { value: "360°", label: "Budget, quality, and schedule oversight" },
        { value: "3", label: "Core regions: Saltillo, Ramos Arizpe & Derramadero" },
      ],
      processTitle: "How we work",
      steps: [
        {
          num: "01",
          title: "Site Analysis & Brief",
          desc: "We study topography, solar orientation, lifestyle needs, and target budget before drawing the first line.",
        },
        {
          num: "02",
          title: "Design & Visualization",
          desc: "Architectural blueprints, bespoke interiors, and photorealistic renders to validate every material with clarity.",
        },
        {
          num: "03",
          title: "Engineering & Build",
          desc: "Technical supervision, rigorous structural standards, and continuous on-site quality control.",
        },
        {
          num: "04",
          title: "Turnkey Handover",
          desc: "Signature finish inspections, MEP testing, and documented delivery ready to inhabit.",
        },
      ],
    },
    services: {
      eyebrow: "DISCIPLINES",
      headline: "End-to-end architecture with total accountability.",
      subtitle:
        "Engage our studio for an individual discipline or a seamless turnkey architectural delivery.",
      quoteCta: "Estimate this discipline",
      items: [
        {
          id: "diseno" as const,
          num: "01",
          title: "Architectural Design",
          desc: "Residential and commercial architecture tailored to local climate, natural light, and long-term property value.",
          deliverables: [
            "Concept design & spatial zoning",
            "Full construction blueprints",
            "High-fidelity architectural renders",
          ],
        },
        {
          id: "interiorismo" as const,
          num: "02",
          title: "Interior Design",
          desc: "Curated natural stone, warm woods, architectural lighting, and custom millwork.",
          deliverables: [
            "Material & finish curation",
            "Lighting & custom millwork design",
            "Styling & furniture specification",
          ],
        },
        {
          id: "construccion" as const,
          num: "03",
          title: "Construction",
          desc: "Precision on-site execution with specialized crews, structural discipline, and certified materials.",
          deliverables: [
            "Foundations, waffle slabs & structure",
            "Electrical, plumbing & HVAC systems",
            "Signature finishes & architectural steelwork",
          ],
        },
        {
          id: "llave-en-mano" as const,
          num: "04",
          title: "Construction Management",
          desc: "Financial transparency, weekly progress logs, and contractor coordination with zero surprises.",
          deliverables: [
            "Master budget & bill of quantities",
            "Weekly on-site progress reporting",
            "Procurement, quality & timeline control",
          ],
        },
      ],
    },
    portfolio: {
      eyebrow: "SELECTED WORKS",
      headline: "Built spaces & studies.",
      subtitle:
        "Explore a curated selection of residences, bespoke interiors, terraces, and pavilions.",
      filters: {
        all: "All",
        diseno: "Architectural Design",
        interiorismo: "Interiors",
        construccion: "Construction",
        administracion: "Management",
      },
      viewCase: "View case study",
      areaUnit: "sqm",
      beforeAfterEyebrow: "STRUCTURAL RIGOR",
      beforeAfterHeadline: "From waffle slab to finished sanctuary.",
      beforeAfterDesc:
        "Drag the divider to compare our structural waffle-slab preparation stage against the completed architectural volume.",
      sliderHint: "Drag or use keyboard arrow keys to compare",
    },
    projectDetail: {
      back: "Back to portfolio",
      location: "Location",
      area: "Area",
      year: "Year",
      discipline: "Discipline",
      statusCompleted: "Completed",
      statusProgress: "In Progress",
      scopeTitle: "Project Scope",
      materialsTitle: "Material Palette",
      galleryTitle: "Architectural Gallery",
      beforeAfterTitle: "Construction Process · Before & After",
      ctaTitle: "Envisioning a space with this level of craft?",
      ctaDesc:
        "Tell us about your lot or renovation in Saltillo, Ramos Arizpe, or Derramadero.",
      ctaButton: "Estimate a similar project",
    },
    estimator: {
      eyebrow: "ESTIMATOR & CONTACT",
      headline: "Plan your investment in 4 steps.",
      subtitle:
        "Receive an instant orientative range and send your brief through our hardened form or directly via WhatsApp.",
      stepLabel: "Step",
      of: "of",
      prev: "Back",
      next: "Continue",
      steps: {
        service: "1. Primary discipline",
        zone: "2. Project location",
        specs: "3. Surface area & finish tier",
        contact: "4. Contact details",
      },
      services: {
        diseno: { label: "Architectural Design", note: "Blueprints, technical docs & renders" },
        interiorismo: { label: "Interior Design", note: "Interiors, lighting & bespoke millwork" },
        construccion: { label: "Construction", note: "Civil works & premium finishes" },
        "llave-en-mano": { label: "Full Turnkey", note: "Design + Construction + Management" },
      },
      zones: {
        saltillo: "Saltillo",
        "ramos-arizpe": "Ramos Arizpe",
        derramadero: "Derramadero",
        otro: "Other location (Coahuila / NL)",
      },
      finishes: {
        esencial: { label: "Essential", note: "Clean, functional, durable finishes" },
        "residencial-plus": { label: "Residential Plus", note: "Natural stone, warm woods & lighting" },
        autor: { label: "Signature", note: "Marble, bespoke millwork & smart home" },
      },
      areaLabel: "Approximate area",
      summaryCardTitle: "Orientative Estimate",
      summaryDisclaimer:
        "Reference range subject to site inspection, soil mechanics, and executive blueprints.",
      timelineLabel: "Estimated timeline",
      weeksUnit: "weeks",
      form: {
        name: "Full name",
        namePlaceholder: "e.g. Alejandro Garza",
        email: "Email address",
        emailPlaceholder: "you@domain.com",
        phone: "Phone / WhatsApp",
        phonePlaceholder: "+52 844 000 0000",
        message: "Tell us briefly about your project",
        messagePlaceholder:
          "Do you already have a lot? Share your preferred style, rooms, or target timeline.",
        submit: "Send secure inquiry",
        submitting: "Validating & sending...",
        whatsappCta: "Send summary via WhatsApp",
        securityNote:
          "Hardened against spam & payload injection · Response within 24 business hours.",
        successTitle: "Inquiry received successfully",
        successDesc:
          "Our architects will review your project brief and reply shortly. You can also fast-track the conversation on WhatsApp.",
        errorGeneric: "We could not process your request. Please check the fields and try again.",
      },
    },
    footer: {
      tagline: "Architecture that transforms lives.",
      contactTitle: "Direct Contact",
      coverageTitle: "Service Region",
      coverageText: "Saltillo · Ramos Arizpe · Derramadero, Coahuila, Mexico.",
      navTitle: "Navigation",
      rights: "All rights reserved.",
      statusLabel: "Service status",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];
