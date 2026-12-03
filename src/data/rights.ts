// Curated list of rights that parties, NGOs or media warned would be lost under a PP and Vox
// government after the general election of 29 November 2026.
//
// Editorial rules (also published on the page, keep both in step):
// - A right is listed only when the warning can be tied to a state law that the BOE consolidates.
// - `stage` records how far PP or Vox have gone towards changing it, and needs a source.
// - The count of lost rights comes only from `reviews`: an editor's verdict on a change the BOE
//   watcher (scripts/check-boe.ts) found after the election. Unreviewed changes stay "pending".

export type Stage = 'advertido' | 'prometido' | 'en_tramite';

/** Verdict on one BOE change. `suprime` and `recorta` count as a lost right. */
export type Verdict = 'suprime' | 'recorta' | 'no_afecta' | 'amplia';

export type SourceKind = 'partido' | 'ong' | 'medio';

export interface Warning {
  by: string;
  kind: SourceKind;
  /** ISO date of publication. */
  date: string;
  url: string;
  /** What the source says, in our words. */
  claim: string;
  /** Verbatim words from the source, when we have them. */
  quote?: string;
}

export interface Review {
  verdict: Verdict;
  /** ISO date of the review. */
  date: string;
  note: string;
}

export interface Right {
  id: string;
  title: string;
  /** Completes «¿Todavía puedo …?» and «sigo pudiendo …»: a verb in the infinitive, lower case. */
  stillCan: string;
  /** What the law guarantees today, in one or two sentences. */
  today: string;
  /** BOE identifiers of the consolidated laws that hold the right. */
  laws: Array<string>;
  /** Extra phrases matched against the titles of new BOE provisions (case and accents ignored). */
  keywords: Array<string>;
  stage: Stage;
  stageNote: string;
  stageSources: Array<{ label: string; url: string }>;
  warnings: Array<Warning>;
  /** Verdicts keyed by the BOE identifier of the change. */
  reviews: Record<string, Review>;
}

const amnesty = {
  by: 'Amnistía Internacional',
  kind: 'ong',
  date: '2026-11-24',
  url: 'https://www.es.amnesty.org/en-que-estamos/noticias/noticia/articulo/amnistia-internacional-identifica-al-menos-57-retrocesos-en-derechos-humanos-concentrados-en-los-programas-electorales-de-pp-y-vox',
} as const;

const psoeBlacklist = {
  by: 'PSOE',
  kind: 'partido',
  date: '2026-10-26',
  url: 'https://www.catalunyapress.es/articulo/politica-nacional/2026-10-26/6066417-psoe-lanza-ofensiva-contra-pp-vox-pacto-senado',
  quote:
    'Los pensionistas, las mujeres, los trabajadores y los creadores culturales, entre otros, ya saben que están en la lista negra de Feijóo y Abascal',
} as const;

const elPaisCommonProject = {
  label: 'El País: el proyecto común de PP y Vox (29 nov 2026)',
  url: 'https://elpais.com/espana/elecciones-generales/2026-11-29/la-espana-de-feijoo-y-abascal-asi-es-el-proyecto-comun-del-pp-y-vox.html',
};

const elDiarioWarnings = {
  label: 'elDiario.es: las leyes sociales que PP y Vox han prometido recortar (30 nov 2026)',
  url: 'https://www.eldiario.es/sociedad/avisos-pp-vox-leyes-sociales-han-prometido-recortar-gobierno_1_13705531.html',
};

const amnestyReport = {
  label: 'Amnistía Internacional: análisis de los programas (24 nov 2026)',
  url: 'https://www.es.amnesty.org/fileadmin/user_upload/Manga_29N26_los_programas_frente_a_los_derechos_humanos.pdf',
};

const PENAL_CODE = 'BOE-A-1995-25444';

export const rights: Array<Right> = [
  {
    id: 'vivienda',
    title: 'Alquiler con precio limitado en zonas tensionadas',
    stillCan: 'alquilar a precio limitado en una zona tensionada',
    today:
      'La Ley de Vivienda permite declarar zonas de mercado tensionado, donde la renta de los nuevos contratos de alquiler puede quedar limitada por un índice de precios de referencia.',
    laws: ['BOE-A-2023-12203'],
    keywords: ['derecho a la vivienda', 'mercado residencial tensionado', 'arrendamientos urbanos'],
    stage: 'prometido',
    stageNote: 'Los programas de PP y Vox prometen derogar la Ley 12/2023.',
    stageSources: [elPaisCommonProject, amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim:
          'Derogar la ley eliminaría las zonas tensionadas y el índice de precios, las principales herramientas para que el alquiler sea asequible.',
      },
      {
        by: 'Sumar (Ernest Urtasun)',
        kind: 'partido',
        date: '2026-10-11',
        url: 'https://eltriangle.eu/es/2026/10/11/urtasun-alerta-de-que-pp-y-vox-son-la-misma-motosierra-de-cara-al-29-n',
        claim: 'El 29-N decide si entra una mayoría que derogue el decreto de vivienda.',
        quote: 'PP y Vox serán dos papeletas, pero la misma motosierra',
      },
    ],
    reviews: {},
  },
  {
    id: 'ley-trans',
    title: 'Cambiar el sexo en el registro sin informes médicos',
    stillCan: 'cambiar el sexo en el registro sin informes médicos',
    today:
      'Desde 2023, una persona puede rectificar la mención registral del sexo sin informes médicos ni tratamientos previos. La misma ley protege a las personas LGTBI frente a la discriminación.',
    laws: ['BOE-A-2023-5366'],
    keywords: ['personas trans', 'derechos de las personas lgtbi', 'mencion registral relativa al sexo'],
    stage: 'prometido',
    stageNote:
      'El programa del PP (medida 115) propone eliminar la libre autodeterminación registral del sexo. En campaña, Feijóo habló de derogar la ley.',
    stageSources: [amnestyReport, elPaisCommonProject],
    warnings: [
      {
        ...amnesty,
        claim:
          'Volver a exigir requisitos médicos para el reconocimiento legal vulnera la dignidad y la intimidad de las personas trans e intersexuales.',
      },
    ],
    reviews: {},
  },
  {
    id: 'memoria',
    title: 'Que el Estado busque a los desaparecidos del franquismo',
    stillCan: 'pedir al Estado que busque a los desaparecidos del franquismo',
    today:
      'La Ley de Memoria Democrática reconoce a las víctimas de la guerra y la dictadura el derecho a la verdad y obliga al Estado a buscar e identificar a los desaparecidos.',
    laws: ['BOE-A-2022-17099'],
    keywords: ['memoria democratica', 'concordia'],
    stage: 'prometido',
    stageNote:
      'PP y Vox proponen derogar la ley y sustituirla por una ley de «concordia», como han hecho en varias comunidades autónomas.',
    stageSources: [elDiarioWarnings, elPaisCommonProject],
    warnings: [
      {
        by: 'elDiario.es',
        kind: 'medio',
        date: '2026-11-30',
        url: elDiarioWarnings.url,
        claim:
          'Sin la ley estatal, las familias de las víctimas pierden el reconocimiento expreso de su derecho a que el Estado busque a sus desaparecidos.',
      },
    ],
    reviews: {},
  },
  {
    id: 'eutanasia',
    title: 'Pedir ayuda para morir',
    stillCan: 'pedir ayuda para morir',
    today:
      'La ley de eutanasia permite pedir ayuda médica para morir a quien sufre una enfermedad grave e incurable o un padecimiento crónico e imposibilitante.',
    laws: ['BOE-A-2021-4628'],
    keywords: ['eutanasia', 'ayuda para morir'],
    stage: 'prometido',
    stageNote:
      'Abascal defiende derogarla. Feijóo se abrió en campaña a la «derogación total» y después habló de modificarla. Ambos partidos la recurrieron ante el Constitucional.',
    stageSources: [elPaisCommonProject],
    warnings: [
      {
        ...psoeBlacklist,
        claim: 'Una coalición de PP y Vox pone en riesgo la muerte digna.',
      },
    ],
    reviews: {},
  },
  {
    id: 'aborto',
    title: 'Abortar en la sanidad pública, también a los 16 y 17 años',
    stillCan: 'abortar en la sanidad pública, también con 16 o 17 años',
    today:
      'La ley permite interrumpir el embarazo a petición de la mujer en las primeras 14 semanas, y desde 2023 las mujeres de 16 y 17 años pueden hacerlo sin permiso de sus padres.',
    laws: ['BOE-A-2010-3514'],
    keywords: ['interrupcion voluntaria del embarazo', 'salud sexual y reproductiva', 'concebido no nacido'],
    stage: 'advertido',
    stageNote:
      'Ninguno de los dos programas propone derogar la ley. Feijóo quiere abrir un «debate» sobre el aborto a los 16 y 17 años, y Vox (medida 98) defiende «el derecho a la vida desde su concepción».',
    stageSources: [elPaisCommonProject, amnestyReport],
    warnings: [
      {
        ...psoeBlacklist,
        claim: 'Una coalición de PP y Vox pone en riesgo el derecho al aborto.',
      },
      {
        ...amnesty,
        claim:
          'La medida 98 de Vox, que refuerza la objeción de conciencia, restringe todavía más el acceso al aborto en la sanidad pública.',
      },
    ],
    reviews: {},
  },
  {
    id: 'violencia-machista',
    title: 'Protección integral frente a la violencia machista',
    stillCan: 'contar con la protección integral frente a la violencia machista',
    today:
      'La Ley de Violencia de Género y la ley de libertad sexual establecen juzgados especializados, medidas judiciales de protección, asistencia jurídica gratuita y centros de crisis abiertos las 24 horas.',
    laws: ['BOE-A-2004-21760', 'BOE-A-2022-14630'],
    keywords: ['violencia de genero', 'libertad sexual'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox (medida 47) propone derogar las leyes que, según el partido, «han criminalizado a los hombres». El PP mantiene su compromiso con el Pacto de Estado contra la Violencia de Género.',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim:
          'La medida 47 de Vox niega la violencia de género y desmantela el marco de protección que exige el Convenio de Estambul.',
      },
    ],
    reviews: {},
  },
  {
    id: 'pensiones',
    title: 'Que las pensiones suban con el IPC',
    stillCan: 'cobrar una pensión que sube con el IPC',
    today:
      'La Ley General de la Seguridad Social obliga a revalorizar cada año las pensiones contributivas según la inflación media del año anterior.',
    laws: ['BOE-A-2015-11724'],
    keywords: ['revalorizacion de las pensiones', 'ley general de la seguridad social'],
    stage: 'advertido',
    stageNote: 'Las fuentes citan declaraciones de dirigentes, no una medida concreta de los programas de PP o Vox.',
    stageSources: [],
    warnings: [
      {
        ...psoeBlacklist,
        claim: 'Una coalición de PP y Vox pone en riesgo las pensiones de jubilación.',
      },
      {
        by: 'PSOE (Montse Mínguez)',
        kind: 'partido',
        date: '2026-10-05',
        url: 'https://diariodia.es/2026/10/05/el-psoe-acusa-al-pp-y-vox-de-plantear-recortes-de-derechos-en-el-dia-menos-uno-de-la-campana',
        claim: 'Vox plantea recortar las pensiones.',
      },
      {
        by: 'Sumar (Ernest Urtasun)',
        kind: 'partido',
        date: '2026-10-11',
        url: 'https://eltriangle.eu/es/2026/10/11/urtasun-alerta-de-que-pp-y-vox-son-la-misma-motosierra-de-cara-al-29-n',
        claim: 'El modelo social de la derecha pasa por privatizar las pensiones.',
      },
    ],
    reviews: {},
  },
  {
    id: 'protesta',
    title: 'Manifestarse sin penas desproporcionadas',
    stillCan: 'manifestarme sin penas desproporcionadas',
    today:
      'El Código Penal castiga como desórdenes públicos alterar la paz pública actuando en grupo con violencia o intimidación. Manifestarse de forma pacífica no es delito.',
    laws: [PENAL_CODE],
    keywords: ['desordenes publicos', 'seguridad ciudadana', 'derecho de reunion'],
    stage: 'prometido',
    stageNote:
      'El programa del PP (medida 21) propone ampliar el delito de desórdenes públicos, endurecer sus penas y permitir la disolución preventiva de concentraciones.',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim:
          'Ampliar los desórdenes públicos contradice la recomendación del Comité de Derechos Humanos de la ONU de proteger la reunión pacífica.',
      },
    ],
    reviews: {},
  },
  {
    id: 'expresion',
    title: 'Criticar a España, sus símbolos y la Corona',
    stillCan: 'criticar a España, sus símbolos y la Corona',
    today:
      'El Código Penal castiga las ofensas y ultrajes a España y a sus símbolos, y las injurias a la Corona. El Comité de Derechos Humanos de la ONU pidió en 2025 derogar estos delitos.',
    laws: [PENAL_CODE],
    keywords: ['ultrajes a espana', 'injurias a la corona'],
    stage: 'prometido',
    stageNote: 'El programa de Vox (medida 105) propone agravar las penas por ofensas y ultrajes a España, sus símbolos y la Corona.',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim: 'Agravar estos delitos choca con las recomendaciones internacionales sobre libertad de expresión.',
      },
    ],
    reviews: {},
  },
  {
    id: 'asilo',
    title: 'Pedir asilo con garantías y no ser devuelto en caliente',
    stillCan: 'pedir asilo con garantías',
    today:
      'La Ley de Asilo garantiza que quien pide protección internacional tenga un procedimiento individual, asistencia letrada e intérprete, y no sea devuelto a un país donde corra peligro.',
    laws: ['BOE-A-2009-17242'],
    keywords: ['proteccion internacional', 'derecho de asilo', 'menores extranjeros no acompanados'],
    stage: 'prometido',
    stageNote:
      'El programa del PP propone devoluciones rápidas (medida 13), devoluciones «sin demora» tras siete días (medida 37) y examinar el asilo en «países seguros» (medida 38).',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim:
          'Las medidas 13, 37 y 38 del PP suponen riesgo de detención de hecho, procedimientos sin garantías y asilo externalizado sin garantías.',
      },
    ],
    reviews: {},
  },
  {
    id: 'arraigo',
    title: 'Regularizarse por arraigo tras años en España',
    stillCan: 'regularizarme por arraigo tras años en España',
    today:
      'La Ley de Extranjería y su reglamento permiten que una persona en situación irregular obtenga la residencia por arraigo social, sociolaboral, socioformativo o familiar.',
    laws: ['BOE-A-2000-544'],
    keywords: ['extranjeria', 'arraigo', 'derechos y libertades de los extranjeros'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox («Ni uno más») propone impedir de por vida la regularización a quien entre de forma irregular y suprimir el arraigo.',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim: 'Suprimir el arraigo condenaría a las personas migrantes a la irregularidad permanente.',
      },
    ],
    reviews: {},
  },
  {
    id: 'velo-integral',
    title: 'Llevar burka o nicab en la calle',
    stillCan: 'llevar burka o nicab en la calle',
    today:
      'Ninguna ley estatal prohíbe llevar velo integral en la vía pública. La Ley de Libertad Religiosa protege la libertad de manifestar las propias creencias.',
    laws: ['BOE-A-1980-15955'],
    keywords: ['burka', 'niqab', 'nicab', 'velo integral', 'libertad religiosa'],
    stage: 'prometido',
    stageNote:
      'El PP (medida 43) propone prohibir el burka y el nicab en espacios públicos. Vox (medida 71) lo extiende a todos los espacios públicos, en especial los centros educativos.',
    stageSources: [amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim: 'Las prohibiciones generales del velo integral son discriminatorias y contrarias a la libertad de religión y de expresión.',
      },
    ],
    reviews: {},
  },
];

/**
 * Warnings we read but do not count, because they name no state law whose change the BOE would
 * record. Shown on the page so readers can see what was left out and why.
 */
export const notTracked: Array<{ claim: string; by: string; url: string; reason: string }> = [
  {
    claim: 'El aumento del salario mínimo',
    by: 'PSOE',
    url: psoeBlacklist.url,
    reason:
      'El Gobierno fija el salario mínimo cada año por real decreto. No existe un derecho legal a que suba, así que no hay una norma que pueda perderse.',
  },
  {
    claim: 'La «censura cultural»',
    by: 'PSOE',
    url: psoeBlacklist.url,
    reason: 'La advertencia no señala ninguna ley concreta.',
  },
  {
    claim: 'La privatización de la sanidad y la educación públicas',
    by: 'PSOE de Aragón',
    url: 'https://arainfo.org/?p=341604',
    reason: 'La gestión de la sanidad y la educación es autonómica. Este contador vigila solo leyes estatales.',
  },
];
