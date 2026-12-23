import * as d3 from "../D3 Plotting Functions/D3 Modules";
import min from "../Functions/min";
import max from "../Functions/max";
import type { dataObject } from "../Functions/extractInputData";
import isNullOrUndefined from "../Functions/isNullOrUndefined";
import isValidNumber from "../Functions/isValidNumber";
import type powerbi from "powerbi-visuals-api";
type VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;
import type { settingsValueType } from "../settings";
import type { plotData, controlLimitsObject } from "./viewModelClass";
import type viewModelClass from "./viewModelClass";
import type derivedSettingsClass from "./derivedSettingsClass";
import type { colourPaletteType } from "./viewModelClass";
import scaleLinear from "../Functions/scaleLinear";
import ptToPx from "../Functions/ptToPx";
import insetDomain from "../Functions/insetDomain";
import { assessmentIntro, buildAssessmentBanner, type assessmentBanner } from "../Functions/assessmentBanner";

export type axisProperties = {
  lower: number,
  upper: number,
  start_padding: number,
  end_padding: number,
  colour: string,
  ticks: boolean,
  tick_size: string,
  tick_font: string,
  tick_colour: string,
  tick_rotation: number,
  tick_count: number,
  label: string,
  label_size: string,
  label_font: string,
  label_colour: string,
  grid: boolean,
  grid_colour: string,
  grid_width: number
};

export default class plotPropertiesClass {
  displayPlot: boolean;
  xAxis: axisProperties;
  yAxis: axisProperties;
  xScale: d3.AxisScale<number>;
  yScale: d3.AxisScale<number>;
  // Whether the signal panel is drawn this update. Decided here, where the
  // viewport is known, so that the padding reserved for the panel and the
  // drawing of it can never disagree — otherwise a narrow tile would keep
  // an empty strip to the right of the plot.
  showSignalPanel: boolean;
  // Ekstra luft mellem plottet og signalpanelet, målt frem af
  // adjustPaddingForPanel, når en linjeetiket er bredere end "Margen til
  // højre". Panelet er forankret til end_padding, så en udvidet margen alene
  // ville flytte panelet med; denne luft holder det på plads.
  panelLabelGap: number = 0;
  // Luft i pixels mellem aksens kanter og første/sidste datapunkt. Måles frem
  // af adjustPaddingForDateLabels, når en datoetiket ved første eller sidste
  // punkt ellers ville stikke ud over grafen. Nulstilles ved hver opdatering.
  xInset: { left: number, right: number } = { left: 0, right: 0 };
  // Vurderingens forklaring øverst i visualen. Hører med her, fordi dens højde
  // skubber plottet ned og derfor skal kendes, før y-aksen beregnes.
  assessmentBanner: assessmentBanner | null = null;

  // Separate function so that the axis can be re-calculated on changes to padding
  initialiseScale(svgWidth: number, svgHeight: number): void {
    // Aksen fylder hele området mellem marginerne; datapunkterne kan ligge et
    // stykke inde fra kanterne (se xInset). xAxis.lower og .upper er fortsat
    // datagrænserne, som drawLines og drawDots filtrerer på.
    const rangeWidth: number = svgWidth - this.xAxis.end_padding - this.xAxis.start_padding;
    const xDomain: [number, number] = insetDomain(this.xAxis.lower,
                                                  this.xAxis.upper,
                                                  rangeWidth,
                                                  this.xInset.left,
                                                  this.xInset.right);
    this.xScale = scaleLinear()
                    .domain(xDomain)
                    .range([this.xAxis.start_padding,
                            svgWidth - this.xAxis.end_padding]) as unknown as d3.AxisScale<number>;

    this.yScale = scaleLinear()
                    .domain([this.yAxis.lower, this.yAxis.upper])
                    .range([svgHeight - this.yAxis.start_padding,
                            this.yAxis.end_padding]) as unknown as d3.AxisScale<number>;
  }
  constructor() {
    const dummyAxisProperties: axisProperties = {
      lower: 0,
      upper: 1,
      start_padding: 0,
      end_padding: 0,
      colour: "#000000",
      ticks: true,
      tick_size: "5pt",
      tick_font: "sans-serif",
      tick_colour: "#000000",
      tick_rotation: 0,
      tick_count: 5,
      label: "",
      label_size: "12pt",
      label_font: "sans-serif",
      label_colour: "#000000",
      grid: false,
      grid_colour: "#e3e2e1",
      grid_width: 1
    }
    this.displayPlot = false;
    this.showSignalPanel = false;

    this.xAxis = dummyAxisProperties;
    this.yAxis = dummyAxisProperties;
    this.xScale = scaleLinear().domain([0, 1]).range([0, 1]) as unknown as d3.AxisScale<number>;
    this.yScale = scaleLinear().domain([0, 1]).range([0, 1]) as unknown as d3.AxisScale<number>;
  }

  /**
   * Lægger vurderingens forklaring ud over grafen og returnerer den plads, den
   * tager, så y-aksens øverste margen kan skubbes ned under den.
   *
   * Teksten følger signalpanelets regler: den vises kun, når panelet vises, og
   * kun når "Vis vurderingstekst" er slået til.
   */
  reserveAssessmentBanner(options: VisualUpdateOptions,
                          viewModel: viewModelClass,
                          inputSettings: settingsValueType): number {
    const settings = inputSettings.signal_panel;
    if (!this.showSignalPanel || !settings.panel_show_assessment_text) {
      return 0;
    }
    const assessment = viewModel.getLatestProcessAssessment();
    if (assessment === null) {
      return 0;
    }
    this.assessmentBanner = buildAssessmentBanner({
      text: assessmentIntro(assessment.text),
      size: Number(settings.panel_assessment_text_size) > 0 ? Number(settings.panel_assessment_text_size) : 26,
      viewportWidth: options.viewport.width,
      viewportHeight: options.viewport.height,
      left: inputSettings.canvas.left_padding,
      top: inputSettings.canvas.upper_padding,
      rightInset: inputSettings.canvas.left_padding,
      headless: viewModel.headless
    });
    return this.assessmentBanner?.height ?? 0;
  }

  update(options: VisualUpdateOptions, viewModel: viewModelClass): void {
    const plotPoints: plotData[] = viewModel.plotPoints[0] as plotData[] ?? [];
    const controlLimits: controlLimitsObject = viewModel.controlLimits[0];
    const inputData: dataObject = viewModel.inputData[0];
    const inputSettings: settingsValueType = viewModel.inputSettings.settings[0];
    const derivedSettings: derivedSettingsClass = viewModel.inputSettings.derivedSettings[0];
    const colorPalette: colourPaletteType = viewModel.colourPalette;

    this.displayPlot = plotPoints.length > 0;
    this.xInset = { left: 0, right: 0 };
    this.assessmentBanner = null;

    let xLowerLimit: number | undefined = inputSettings.x_axis.xlimit_l;
    let xUpperLimit: number | undefined = inputSettings.x_axis.xlimit_u;
    let yLowerLimit: number | undefined = inputSettings.y_axis.ylimit_l;
    let yUpperLimit: number | undefined = inputSettings.y_axis.ylimit_u;

    // Only update data-/settings-dependent plot aesthetics if they have changed
    if (inputData?.validationStatus?.status == 0 && controlLimits) {
      xUpperLimit = !isNullOrUndefined(xUpperLimit) ? xUpperLimit : max(controlLimits.keys.map(d => d.x))

      const limitMultiplier: number = inputSettings.y_axis.limit_multiplier;
      const values: number[] = controlLimits.values.filter(d => isValidNumber(d));
      const ul99: number[] = controlLimits?.ul99?.filter(d => isValidNumber(d)) ?? [];
      const ll99: number[] = controlLimits?.ll99?.filter(d => isValidNumber(d)) ?? [];
      const alt_targets: number[] = controlLimits.alt_targets?.filter(d => isValidNumber(d)) ?? [];
      const targets: number[] = controlLimits.targets?.filter(d => isValidNumber(d)) ?? [];

      const maxValue: number = max(values);
      const maxValueOrLimit: number = max((values.concat(ul99).concat(alt_targets)).filter(d => isValidNumber(d)));
      const minValueOrLimit: number = min((values.concat(ll99).concat(alt_targets)).filter(d => isValidNumber(d)));
      let maxTarget: number = max(targets);
      if (!isValidNumber(maxTarget)) {
        maxTarget = (maxValueOrLimit - minValueOrLimit) / 2 + minValueOrLimit;
      }
      let minTarget: number = min(targets);
      if (!isValidNumber(minTarget)) {
        minTarget = (maxValueOrLimit - minValueOrLimit) / 2 + minValueOrLimit;
      }

      // Skaleringsfaktoren må udvide aksen, men ikke skære kontrolgrænserne
      // væk. Under 1,0 landede udtrykket inde mellem centerlinjen og den
      // bredeste grænse, og drawLines dropper punkter uden for aksen — så
      // grænselinjen forsvandt, helt eller i stykker, uden nogen besked.
      //
      // Det ramte især I′: dér er grænserne punktvise (3·s̄/√dᵢ), så de er
      // brede ved små nævnere og smalle ved store. En akse, der ikke nåede de
      // bredeste, viste derfor grænserne i stykker — de var der for nogle
      // punkter og væk for andre.
      //
      // En eksplicit Nedre/Øvre grænse og loftet på 100 % for procentkort
      // gælder stadig; de er brugerens eller kortets bevidste valg.
      const upperLimitRaw: number = Math.max(maxTarget + (maxValueOrLimit - maxTarget) * limitMultiplier,
                                             maxValueOrLimit);
      const lowerLimitRaw: number = Math.min(minTarget - (minTarget - minValueOrLimit) * limitMultiplier,
                                             minValueOrLimit);
      const multiplier: number = derivedSettings.multiplier;

      // Assume that observed values > 100% are intentional, and do not truncate
      yUpperLimit ??= (derivedSettings.percentLabels && !(maxValue > (1 * multiplier)))
                      ? Math.min(upperLimitRaw, 1 * multiplier)
                      : upperLimitRaw;

      // Skaleringsfaktoren trækker nedre grænse ud fra centerlinjen. Med et
      // lavt datapunkt og en høj centerlinje havner grænsen under nul (fx
      // -680 for værdier mellem 7 og 1760 omkring en median på 1381), og
      // aksen viser et negativt område, som data aldrig kommer i.
      //
      // Er hverken værdier, nedre kontrolgrænse eller mållinje negative,
      // stopper aksen derfor ved 0. En negativ kontrolgrænse holder stadig
      // aksen åben, så grænselinjen ikke bliver skåret væk (se ovenfor).
      // En eksplicit nedre grænse fra brugeren gælder som altid.
      const noNegativeValues: boolean = minValueOrLimit >= 0;
      yLowerLimit ??= (derivedSettings.percentLabels || noNegativeValues)
                      ? Math.max(lowerLimitRaw, 0)
                      : lowerLimitRaw;

      const keysToPlot: number[] = controlLimits.keys.map(d => d.x);

      xLowerLimit = !isNullOrUndefined(xLowerLimit)
        ? xLowerLimit
        : min(keysToPlot);

      xUpperLimit = !isNullOrUndefined(xUpperLimit)
        ? xUpperLimit
        : max(keysToPlot);
    }

    const xTickSize: number = inputSettings.x_axis.xlimit_tick_size;
    const yTickSize: number = inputSettings.y_axis.ylimit_tick_size;

    const leftLabelPadding: number = inputSettings.y_axis.ylimit_label
                                      ? ptToPx(inputSettings.y_axis.ylimit_label_size)
                                      : 0;

    const lowerLabelPadding: number = inputSettings.x_axis.xlimit_label
                                      ? ptToPx(inputSettings.x_axis.xlimit_label_size)
                                      : 0;

    // The panel is only worth its width when the plot keeps a usable share
    // of the tile; below the threshold the tooltip carries the same counts.
    this.showSignalPanel = inputSettings.signal_panel.show_panel
      && options.viewport.width >= inputSettings.signal_panel.panel_hide_below_width
      && (viewModel.outliers[0]?.per_group_stats?.length ?? 0) > 0;
    const panelPadding: number = this.showSignalPanel ? inputSettings.signal_panel.panel_width : 0;
    this.panelLabelGap = 0;

    this.xAxis = {
      lower: !isNullOrUndefined(xLowerLimit) ? xLowerLimit : 0,
      upper: xUpperLimit as number,
      start_padding: inputSettings.canvas.left_padding + leftLabelPadding,
      end_padding: inputSettings.canvas.right_padding + panelPadding,
      colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.x_axis.xlimit_colour,
      ticks: inputSettings.x_axis.xlimit_ticks,
      tick_size: `${xTickSize}pt`,
      tick_font: inputSettings.x_axis.xlimit_tick_font,
      tick_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.x_axis.xlimit_tick_colour,
      tick_rotation: inputSettings.x_axis.xlimit_tick_rotation,
      tick_count: inputSettings.x_axis.xlimit_tick_count,
      label: inputSettings.x_axis.xlimit_label,
      label_size: `${inputSettings.x_axis.xlimit_label_size}pt`,
      label_font: inputSettings.x_axis.xlimit_label_font,
      label_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.x_axis.xlimit_label_colour,
      grid: inputSettings.x_axis.xlimit_grid,
      grid_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.x_axis.xlimit_grid_colour,
      grid_width: inputSettings.x_axis.xlimit_grid_width
    };

    this.yAxis = {
      lower: yLowerLimit as number,
      upper: yUpperLimit as number,
      start_padding: inputSettings.canvas.lower_padding + lowerLabelPadding,
      end_padding: inputSettings.canvas.upper_padding + this.reserveAssessmentBanner(options, viewModel, inputSettings),
      colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.y_axis.ylimit_colour,
      ticks: inputSettings.y_axis.ylimit_ticks,
      tick_size: `${yTickSize}pt`,
      tick_font: inputSettings.y_axis.ylimit_tick_font,
      tick_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.y_axis.ylimit_tick_colour,
      tick_rotation: inputSettings.y_axis.ylimit_tick_rotation,
      tick_count: inputSettings.y_axis.ylimit_tick_count,
      label: inputSettings.y_axis.ylimit_label,
      label_size: `${inputSettings.y_axis.ylimit_label_size}pt`,
      label_font: inputSettings.y_axis.ylimit_label_font,
      label_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.y_axis.ylimit_label_colour,
      grid: inputSettings.y_axis.ylimit_grid,
      grid_colour: colorPalette.isHighContrast ? colorPalette.foregroundColour : inputSettings.y_axis.ylimit_grid_colour,
      grid_width: inputSettings.y_axis.ylimit_grid_width
    };

    this.initialiseScale(options.viewport.width, options.viewport.height);
  }
}
