/**
 * Layout af vurderingsteksten over grafen.
 *
 * Teksten står øverst i visualen, over både grafen og signalpanelet, så den er
 * det første, læseren møder. Plottet skubbes ned under den, så højden skal
 * kendes, før akserne beregnes. Derfor er al layout her ren beregning uden
 * D3: teksten brydes i linjer ud fra en måling af ordenes bredde, og højden
 * følger af antallet af linjer.
 */

export const BANNER_FONT: string = "'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif";

/** Linjeafstand som multiplum af skriftstørrelsen, som en brødtekst på tryk. */
export const BANNER_LINE_HEIGHT: number = 1.35;

/**
 * Gennemsnitlig tegnbredde som multiplum af skriftstørrelsen. Bruges kun, hvor
 * teksten ikke kan måles (eksport uden layout), og skal hellere være lidt for
 * stor end for lille: en for smal måling lader teksten løbe ud over kanten.
 */
export const BANNER_CHAR_WIDTH: number = 0.55;

/** Teksten må højst fylde denne andel af visualens højde. */
const MAX_HEIGHT_SHARE: number = 0.4;
/** Så smal en tekstkolonne giver ingen læsbar tekst. */
const MIN_TEXT_WIDTH: number = 120;
/** Ned til denne størrelse formindskes teksten, før den opgives. */
const SHRINK_FLOOR: number = 10;

export type assessmentBanner = {
  /** Teksten, brudt i linjer. */
  lines: string[];
  /** Den skriftstørrelse, teksten endte med (kan være mindre end den valgte). */
  size: number;
  /** Plads teksten tager, inklusive luft nedenunder. Ikke den øverste margen. */
  height: number;
  /** Venstre kant. */
  x: number;
  /** Øverste kant: den øverste margen. */
  top: number;
  /** Bredden, linjerne er brudt til. */
  width: number;
};

export type assessmentBannerInput = {
  text: string;
  /** Den skriftstørrelse, rapportudvikleren har valgt. */
  size: number;
  viewportWidth: number;
  viewportHeight: number;
  left: number;
  top: number;
  rightInset: number;
  headless: boolean;
  font?: string;
};

/**
 * Forklaringen er andet afsnit af vurderingens tekst; første afsnit er
 * overskriften og de sidste er statistik og hjælpetekst.
 */
export function assessmentIntro(text: string): string {
  return text.split("\n\n")[1] ?? "";
}

/**
 * Bredden af en tekststreng i pixels. Målt med et lærred, når der er et;
 * ellers et skøn. Et lærred kræver ingen plads i siden og virker, før noget er
 * tegnet.
 */
export function createTextMeasurer(font: string, size: number, headless: boolean): (text: string) => number {
  const estimate = (text: string): number => text.length * size * BANNER_CHAR_WIDTH;
  if (headless || typeof document === "undefined") {
    return estimate;
  }
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = document.createElement("canvas").getContext("2d");
  } catch {
    context = null;
  }
  if (!context) {
    return estimate;
  }
  context.font = `${size}px ${font}`;
  const canvas: CanvasRenderingContext2D = context;
  return (text: string): number => {
    const width: number = canvas.measureText(text).width;
    return Number.isFinite(width) && width > 0 ? width : estimate(text);
  };
}

/** Brydes ved mellemrum; et enkelt ord, der er for langt, står på sin egen linje. */
export function wrapText(text: string, maxWidth: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last: string | undefined = lines[lines.length - 1];
    if (last === undefined) {
      lines.push(word);
    } else if (measure(`${last} ${word}`) <= maxWidth) {
      lines[lines.length - 1] = `${last} ${word}`;
    } else {
      lines.push(word);
    }
  }
  return lines;
}

/**
 * Lægger teksten ud. Hvis den er for høj til visualen, formindskes den
 * trinvis; passer den ikke engang i den mindste størrelse, vises den ikke, så
 * grafen ikke bliver trængt ud af en tekst.
 *
 * @returns null, når der ingen tekst er, eller der ikke er plads
 */
export function buildAssessmentBanner(input: assessmentBannerInput): assessmentBanner | null {
  if (input.text.trim() === "") {
    return null;
  }
  const width: number = input.viewportWidth - input.left - input.rightInset;
  if (!(width >= MIN_TEXT_WIDTH)) {
    return null;
  }

  const maxHeight: number = input.viewportHeight * MAX_HEIGHT_SHARE;
  const font: string = input.font ?? BANNER_FONT;
  const floor: number = Math.min(input.size, SHRINK_FLOOR);

  for (let size: number = input.size; size >= floor; size -= 1) {
    const lines: string[] = wrapText(input.text, width, createTextMeasurer(font, size, input.headless));
    const gap: number = Math.round(size * 0.8);
    const height: number = lines.length * size * BANNER_LINE_HEIGHT + gap;
    if (height <= maxHeight) {
      return { lines: lines, size: size, height: height, x: input.left, top: input.top, width: width };
    }
  }
  return null;
}
