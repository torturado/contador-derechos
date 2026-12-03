// Profiles for «¿Estás en la lista negra?». Each one lists the tracked rights that the warnings say
// people in it would lose. Labels describe, they do not joke: some rights are about violence or death.

export interface Profile {
  id: string;
  label: string;
  rightIds: Array<string>;
  /** Shown when the profile names no tracked right, to say why. */
  untrackedNote?: string;
}

/** The PSOE line the test answers. */
export const blacklistQuote = {
  by: 'PSOE',
  date: '2026-10-26',
  url: 'https://www.catalunyapress.es/articulo/politica-nacional/2026-10-26/6066417-psoe-lanza-ofensiva-contra-pp-vox-pacto-senado',
  text: 'Los pensionistas, las mujeres, los trabajadores y los creadores culturales, entre otros, ya saben que están en la lista negra de Feijóo y Abascal',
};

export const profiles: Array<Profile> = [
  { id: 'pensionista', label: 'Cobro una pensión o la cobraré', rightIds: ['pensiones'] },
  { id: 'mujer', label: 'Soy mujer', rightIds: ['aborto', 'violencia-machista'] },
  { id: 'asalariado', label: 'Trabajo por cuenta ajena', rightIds: ['contrato-indefinido', 'bajas'] },
  {
    id: 'cultura',
    label: 'Me dedico a la cultura',
    rightIds: [],
    untrackedNote: 'El aviso sobre la «censura cultural» no señala ninguna ley, así que no hay nada que vigilar en el BOE.',
  },
  { id: 'inquilino', label: 'Vivo de alquiler', rightIds: ['vivienda'] },
  {
    id: 'extranjero',
    label: 'No tengo la nacionalidad española',
    rightIds: ['asilo', 'arraigo', 'sanidad', 'ingreso-minimo', 'padron'],
  },
  { id: 'trans', label: 'Soy una persona trans', rightIds: ['ley-trans'] },
  { id: 'manifestante', label: 'Voy a manifestaciones', rightIds: ['protesta'] },
  { id: 'critico', label: 'Critico a la Corona o a los símbolos de España', rightIds: ['expresion'] },
  { id: 'memoria', label: 'Busco a un familiar desaparecido en la guerra o la dictadura', rightIds: ['memoria'] },
  { id: 'eutanasia', label: 'Quiero poder pedir ayuda para morir si llega el caso', rightIds: ['eutanasia'] },
  { id: 'velo', label: 'Llevo burka o nicab, o quiero poder llevarlo', rightIds: ['velo-integral'] },
];
