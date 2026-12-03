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

export type SourceKind = 'partido' | 'sindicato' | 'ong' | 'medio';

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
  /** What people call the right when they search for it: the law's common name or its subject. Opens the page title. */
  topic: string;
  /** ISO date the right joined this list, which is when its page was first published. */
  listedOn: string;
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

const amnestyReportWarning = {
  by: 'Amnistía Internacional',
  kind: 'ong',
  date: '2026-11-24',
  url: amnestyReport.url,
} as const;

const psoeCeuta = {
  by: 'PSOE de Ceuta (Luisma Tovar)',
  kind: 'partido',
  date: '2026-11-19',
  url: 'https://ceutaactualidad.com/politica/psoe-llama-movilizacion-progresista-ceuta-29n-juego-estado-bienestar/20261119132402288952.html',
} as const;

const ppProgram = {
  label: 'Programa del PP para el 29-N',
  url: 'https://www.pp.es/wp-content/uploads/2026/11/PROGRAMA-ELECTORAL-PP-2026-RECONSTRUCCION-NACIONAL.pdf',
};

const voxProgram = {
  label: 'Programa de Vox para el 29-N',
  url: 'https://www.voxespana.es/wp-content/uploads/2026/11/Programa-completo-A5-1.pdf',
};

/** Headline count of Amnistía Internacional's analysis of the PP and Vox programmes. */
export const amnestySetbacks = { count: 56, url: amnesty.url, reportUrl: amnestyReport.url };

const PENAL_CODE = 'BOE-A-1995-25444';

export const rights: Array<Right> = [
  {
    id: 'vivienda',
    title: 'Alquiler con precio limitado en zonas tensionadas',
    topic: 'Ley de Vivienda',
    listedOn: '2026-12-02',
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
    topic: 'Ley trans',
    listedOn: '2026-12-02',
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
    topic: 'Ley de Memoria Democrática',
    listedOn: '2026-12-02',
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
    topic: 'Ley de eutanasia',
    listedOn: '2026-12-02',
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
    topic: 'Ley del aborto',
    listedOn: '2026-12-02',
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
    topic: 'Ley de Violencia de Género',
    listedOn: '2026-12-02',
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
    topic: 'Pensiones y el IPC',
    listedOn: '2026-12-02',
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
    topic: 'Derecho de manifestación',
    listedOn: '2026-12-02',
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
    topic: 'Injurias a la Corona',
    listedOn: '2026-12-02',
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
    topic: 'Derecho de asilo',
    listedOn: '2026-12-02',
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
    topic: 'Arraigo',
    listedOn: '2026-12-02',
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
    topic: 'Burka y nicab',
    listedOn: '2026-12-02',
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
  {
    id: 'sanidad',
    title: 'Ir al médico de la sanidad pública sin residencia legal',
    topic: 'Sanidad universal',
    listedOn: '2026-12-03',
    stillCan: 'ir al médico de la sanidad pública sin tener residencia legal',
    today:
      'La Ley de cohesión y calidad del Sistema Nacional de Salud reconoce a las personas extranjeras sin residencia legal el derecho a la atención sanitaria con cargo a fondos públicos, en las mismas condiciones que a las españolas. Un real decreto de 2026 regula cómo se reconoce.',
    laws: ['BOE-A-2003-10715', 'BOE-A-2026-5714'],
    keywords: ['acceso universal al sistema nacional de salud', 'atencion sanitaria con cargo a fondos publicos'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox (medida 20) propone excluir de la sanidad pública a los extranjeros en situación ilegal «salvo casos de urgencia grave». Feijóo dijo en campaña que quien esté en situación irregular debe tener «unas prestaciones básicas»: salud pública, urgencias y emergencia vital.',
    stageSources: [
      voxProgram,
      { label: 'Público: Feijóo sobre la sanidad de los migrantes (8 nov 2026)', url: 'https://publico.es/politica/partidos/feijoo-coalicion-gobierno-vox-depende.html' },
      amnestyReport,
    ],
    warnings: [
      {
        ...amnestyReportWarning,
        claim:
          'La prioridad de «los españoles primero» discrimina a las personas migrantes en situación irregular en el acceso a la sanidad, salvo urgencias.',
      },
      {
        ...psoeCeuta,
        claim: 'Vox quiere quitar la atención sanitaria ordinaria a los extranjeros sin residencia legal.',
        quote: 'Vox quiere acabar con la atención sanitaria pública y universal ordinaria a los extranjeros sin residencia legal, salvo urgencias graves',
      },
    ],
    reviews: {},
  },
  {
    id: 'ingreso-minimo',
    title: 'Cobrar el ingreso mínimo vital sin ser español',
    topic: 'Ingreso mínimo vital',
    listedOn: '2026-12-03',
    stillCan: 'cobrar el ingreso mínimo vital sin tener la nacionalidad española',
    today:
      'La ley del ingreso mínimo vital lo reconoce a quien vive en un hogar sin recursos suficientes y lleva al menos un año de residencia legal y efectiva en España, sea cual sea su nacionalidad.',
    laws: ['BOE-A-2021-21007'],
    keywords: ['ingreso minimo vital', 'renta de activacion'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox (medida 22) dice que el ingreso mínimo vital «atenderá únicamente las necesidades de los españoles con menos recursos». El del PP (medida 98) da prioridad en ayudas y prestaciones a quien tenga un «arraigo real, duradero y verificable con España», sin basarla solo en la nacionalidad.',
    stageSources: [voxProgram, ppProgram],
    warnings: [
      {
        by: 'Público',
        kind: 'medio',
        date: '2026-12-01',
        url: 'https://www.publico.es/sociedad/pasara-ingreso-minimo-vital-elecciones-29n-propuestas-pp-vox.html',
        claim: 'La propuesta de Vox dejaría sin el ingreso mínimo vital a los extranjeros que hoy pueden cobrarlo.',
        quote: 'supondría excluir a los extranjeros que actualmente pueden recibir el IMV',
      },
      {
        by: 'PSOE (Pedro Sánchez)',
        kind: 'partido',
        date: '2026-11-26',
        url: 'https://www.elconfidencial.com/espana/2026-11-26/santiago-abascal-ingreso-minimo-vital-espanoles-1qrt_4473761/',
        claim: 'En el debate electoral acusó a Vox de querer acabar con el ingreso mínimo vital.',
        quote: 'cargarse el ingreso mínimo vital',
      },
      {
        ...psoeCeuta,
        claim: 'El PP quiere sustituir el ingreso mínimo vital por una «renta de activación» condicionada.',
      },
    ],
    reviews: {},
  },
  {
    id: 'contrato-indefinido',
    title: 'Que el contrato sea indefinido salvo causa justificada',
    topic: 'Reforma laboral',
    listedOn: '2026-12-03',
    stillCan: 'exigir un contrato indefinido si la empresa no justifica el temporal',
    today:
      'Desde la reforma laboral de 2021, el Estatuto de los Trabajadores presume que todo contrato es indefinido. Solo cabe uno temporal por circunstancias de la producción o para sustituir a otra persona, y quien es contratado sin cumplir esas reglas pasa a ser fijo.',
    laws: ['BOE-A-2015-11430', 'BOE-A-2021-21788'],
    keywords: ['estatuto de los trabajadores', 'reforma laboral', 'contratacion temporal'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox (medida 8) promete «derogar la legislación laboral de Sánchez». El del PP no propone derogar la reforma laboral de 2021.',
    stageSources: [
      voxProgram,
      {
        label: 'El Periódico: los planes laborales de PP y Vox (30 nov 2026)',
        url: 'https://www.elperiodico.com/es/economia/20261130/pp-vox-propuestas-laborales-bajas-autonomos-pensiones-elecciones-generales-29-noviembre-137016293',
      },
    ],
    warnings: [
      {
        by: 'CCOO (Javier Pacheco)',
        kind: 'sindicato',
        date: '2026-11-26',
        url: 'https://www.elsaltodiario.com/laboral/reforma-podr%C3%ADa-derogar-pp-vox-logrado-reducir-temporalidad',
        claim: 'Un Gobierno de PP y Vox desharía la reforma laboral que redujo la temporalidad.',
        quote: 'Estoy convencido de que un Gobierno PP-Vox querrá cambiar hasta el Estatuto de los Trabajadores',
      },
    ],
    reviews: {},
  },
  {
    id: 'bajas',
    title: 'Que solo la sanidad pública te dé el alta de una baja',
    topic: 'Bajas médicas y mutuas',
    listedOn: '2026-12-03',
    stillCan: 'seguir de baja por enfermedad común hasta que me dé el alta la sanidad pública',
    today:
      'En una baja por enfermedad común, el alta la da el médico del servicio público de salud o la inspección médica de la Seguridad Social. Las mutuas pueden proponer el alta, pero no darla.',
    laws: ['BOE-A-2015-11724', 'BOE-A-2014-7684'],
    keywords: ['incapacidad temporal', 'mutuas colaboradoras con la seguridad social'],
    stage: 'prometido',
    stageNote:
      'El programa del PP (medida 175) promete reforzar «el papel de las mutuas para agilizar la gestión de la incapacidad temporal». Feijóo lo concretó en septiembre: «¿Vamos a facilitar que en determinadas patologías las mutuas puedan dar altas? Sí».',
    stageSources: [
      ppProgram,
      {
        label: 'El País: Feijóo y las altas de las mutuas (29 sep 2026)',
        url: 'https://elpais.com/economia/2026-09-29/feijoo-dice-que-si-gobierna-concedera-mas-poder-a-las-mutuas-para-dar-de-alta-a-trabajadores-de-baja.html',
      },
    ],
    warnings: [
      {
        by: 'UGT (Fernando Luján)',
        kind: 'sindicato',
        date: '2026-10-01',
        url: 'https://www.publico.es/economia/enfermar-bajo-sospecha-pp-empresarios-redoblan-ofensiva-bajas-laborales.html',
        claim: 'Que las mutuas den altas antepone el ahorro de las empresas a la salud de quien está de baja.',
        quote: 'Eso supondría cruzar una línea roja',
      },
      {
        by: 'USO (Sara García)',
        kind: 'sindicato',
        date: '2026-11-16',
        url: 'https://www.publico.es/economia/agenda-laboral-pp-vox-enciende-alarmas-sindicales-bajas-desempleo-despidos.html',
        claim: 'PP y Vox tratan como sospechoso a quien está de baja para recortar el gasto.',
        quote:
          'Una de las cosas que más nos preocupa es esta oleada que intenta criminalizar al trabajador enfermo en incapacidad temporal y a los médicos que dan las bajas hablando de un fraude generalizado en el absentismo',
      },
    ],
    reviews: {},
  },
  {
    id: 'padron',
    title: 'Empadronarse donde se vive, con o sin papeles',
    topic: 'Empadronamiento sin papeles',
    listedOn: '2026-12-03',
    stillCan: 'empadronarme donde vivo aunque no tenga papeles',
    today:
      'La Ley de Bases del Régimen Local obliga a toda persona que vive en España a inscribirse en el padrón del municipio donde reside, sin exigir residencia legal.',
    laws: ['BOE-A-1985-5392'],
    keywords: ['padron municipal', 'empadronamiento'],
    stage: 'prometido',
    stageNote:
      'El programa de Vox (medida 32) propone prohibir el alquiler a inmigrantes en situación ilegal y controlar su empadronamiento, «impidiendo que disfruten de los derechos que ello concede». El del PP declara nulo el empadronamiento de quien ocupe una vivienda (medida 157) y dice que el padrón, por sí solo, no bastará para acceder a ayudas no urgentes (medida 42).',
    stageSources: [voxProgram, ppProgram, amnestyReport],
    warnings: [
      {
        ...amnesty,
        claim: 'Quitar el padrón deja a quien lo pierde sin la puerta de entrada a los servicios públicos.',
        quote: 'anular el empadronamiento puede amenazar el acceso a la sanidad, la educación y los servicios sociales',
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
