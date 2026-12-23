import { defaultSettings } from "../src/settings";
import { testDom, createVisualHost } from "powerbi-visuals-utils-testutils";
import { Visual } from "../src/visual";
import buildDataView from "./helpers/buildDataView";
import {
  assessmentIntro, buildAssessmentBanner, wrapText, BANNER_LINE_HEIGHT
} from "../src/Functions/assessmentBanner";
import { describe, it, expect } from "vitest";

// Vurderingens forklaring står over grafen og signalpanelet, stor og først i
// visualen. Plottet skubbes ned under den.

describe("wrapText", () => {
  // 10 pixels pr. tegn gør bredden nem at regne på.
  const measure = (text: string): number => text.length * 10;

  it("brydes ved mellemrum, så hver linje højst fylder bredden", () => {
    const lines = wrapText("aaa bbb ccc ddd", 70, measure);
    expect(lines).toEqual(["aaa bbb", "ccc ddd"]);
    for (const line of lines) {
      expect(measure(line)).toBeLessThanOrEqual(70);
    }
  });

  it("lader et ord, der er for langt, stå på sin egen linje", () => {
    expect(wrapText("kort uhyrligtlangtord kort", 60, measure))
      .toEqual(["kort", "uhyrligtlangtord", "kort"]);
  });

  it("giver ingen linjer for tom tekst", () => {
    expect(wrapText("   ", 100, measure)).toEqual([]);
  });
});

describe("assessmentIntro", () => {
  it("er andet afsnit af vurderingens tekst", () => {
    expect(assessmentIntro("VURDERING: STUDÉR\n\nForklaringen.\n\nStatistikken")).toBe("Forklaringen.");
    expect(assessmentIntro("Kun ét afsnit")).toBe("");
  });
});

describe("buildAssessmentBanner", () => {
  const base = {
    text: "Diagrammet viser en stabil proces med naturlig variation. Medianen ligger på 85 procent.",
    size: 16, viewportWidth: 800, viewportHeight: 500, left: 10, top: 10, rightInset: 10, headless: true
  };

  it("giver højden som linjer gange linjeafstand plus luft", () => {
    const banner = buildAssessmentBanner(base)!;
    expect(banner).toBeTruthy();
    expect(banner.size).toBe(16);
    expect(banner.width).toBe(780);
    expect(banner.height).toBeCloseTo(banner.lines.length * 16 * BANNER_LINE_HEIGHT + Math.round(16 * 0.8), 6);
  });

  it("bryder i flere linjer på en smal visual, og højden vokser med", () => {
    const wide = buildAssessmentBanner(base)!;
    const narrow = buildAssessmentBanner({ ...base, viewportWidth: 300 })!;
    expect(narrow.lines.length).toBeGreaterThan(wide.lines.length);
    expect(narrow.height).toBeGreaterThan(wide.height);
  });

  it("formindsker teksten, når den ellers ville fylde for meget af en lav visual", () => {
    const tall = buildAssessmentBanner({ ...base, size: 32, viewportWidth: 400, viewportHeight: 300 })!;
    expect(tall).toBeTruthy();
    expect(tall.size).toBeLessThan(32);
    expect(tall.height).toBeLessThanOrEqual(300 * 0.4);
  });

  it("opgiver teksten, når den ikke passer ind, i stedet for at trænge grafen ud", () => {
    expect(buildAssessmentBanner({ ...base, viewportHeight: 40 })).toBeNull();
  });

  it("giver ingen tekst for tom tekst eller en alt for smal visual", () => {
    expect(buildAssessmentBanner({ ...base, text: "  " })).toBeNull();
    expect(buildAssessmentBanner({ ...base, viewportWidth: 100 })).toBeNull();
  });
});

describe("Vurderingstekst over grafen", () => {
  const keys: string[] = Array.from({ length: 24 }, (_, i) => `2024-${String(i + 1).padStart(2, "0")}`);
  const numerators: number[] = [17, 12, 27, 20, 20, 18, 22, 19, 19, 24, 17, 16,
                                24, 23, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13];
  const groupings: number[] = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
                               2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];

  function setup(width: number, height: number, panel: Record<string, unknown> = {}) {
    const element = testDom(String(height), String(width));
    const visual = new Visual({ element: element, host: createVisualHost({}) });
    const settings = JSON.parse(JSON.stringify(defaultSettings));
    settings.spc.chart_type = "c";
    Object.assign(settings.signal_panel, panel);
    visual.update({
      dataViews: [ buildDataView({ key: keys, numerators: numerators, groupings: groupings }, settings) ],
      viewport: { width: width, height: height },
      type: 2
    });
    return { element, visual, upper: visual.viewModel.inputSettings.settings[0].canvas.upper_padding };
  }

  it("reserverer pladsen øverst, så grafen starter under teksten", () => {
    const { element, visual, upper } = setup(800, 500);
    const banner = visual.plotProperties.assessmentBanner!;
    expect(banner).toBeTruthy();
    expect(banner.height).toBeGreaterThan(0);
    expect(visual.plotProperties.yAxis.end_padding).toBe(upper + banner.height);

    const text = element.querySelector(".assessment-banner .assessment-description") as SVGTextElement;
    expect(text).toBeTruthy();
    // Teksten ligger helt over plottets øverste kant.
    expect(Number(text.getAttribute("y"))).toBeLessThan(visual.plotProperties.yAxis.end_padding);
    element.remove();
  });

  it("lader signalpanelet starte under teksten", () => {
    const { element, visual, upper } = setup(800, 500);
    const banner = visual.plotProperties.assessmentBanner!;
    const title = Array.from(element.querySelectorAll(".signal-panel text"))
      .find(t => t.textContent === "STATISTISK PROCESKONTROL (SPC)")!;
    expect(Number(title.getAttribute("y"))).toBeGreaterThanOrEqual(upper + banner.height);
    element.remove();
  });

  it("er en stor tekst som standard", () => {
    // 26 px er standarden; en lille visual formindsker den (se nedenfor).
    const { element, visual } = setup(1400, 900);
    expect(visual.plotProperties.assessmentBanner!.size).toBe(26);
    element.remove();
  });

  it("vises ikke, når vurderingsteksten er slået fra, og giver da ingen ekstra margen", () => {
    const { element, visual, upper } = setup(800, 500, { panel_show_assessment_text: false });
    expect(visual.plotProperties.assessmentBanner).toBeNull();
    expect(element.querySelector(".assessment-banner")).toBeNull();
    expect(visual.plotProperties.yAxis.end_padding).toBe(upper);
    element.remove();
  });

  it("vises ikke, når signalpanelet er skjult", () => {
    const { element, visual, upper } = setup(800, 500, { show_panel: false });
    expect(visual.plotProperties.assessmentBanner).toBeNull();
    expect(visual.plotProperties.yAxis.end_padding).toBe(upper);
    element.remove();
  });

  it("er uafhængig af statusfeltet i panelet", () => {
    const { element, visual } = setup(800, 500, { panel_show_assessment: false });
    expect(visual.plotProperties.assessmentBanner).toBeTruthy();
    expect(element.querySelector(".signal-panel .process-assessment")).toBeNull();
    element.remove();
  });

  it("tager aldrig mere end 40 procent af en lav visual", () => {
    const { element, visual, upper } = setup(800, 220, { panel_assessment_text_size: 32 });
    const reserved = visual.plotProperties.yAxis.end_padding - upper;
    // Enten formindsket så den passer, eller opgivet; aldrig større end grænsen.
    expect(reserved).toBeLessThanOrEqual(220 * 0.4);
    if (visual.plotProperties.assessmentBanner !== null) {
      expect(visual.plotProperties.assessmentBanner.size).toBeLessThan(32);
    }
    element.remove();
  });
});
