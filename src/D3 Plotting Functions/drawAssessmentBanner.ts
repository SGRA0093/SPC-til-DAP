import type * as d3 from "./D3 Modules";
import type { Visual } from "../visual";
import { BANNER_FONT, BANNER_LINE_HEIGHT } from "../Functions/assessmentBanner";

type SvgSelection = d3.Selection<SVGSVGElement, unknown, null, undefined>;

// Samme mørke grå som panelets overskrifter: teksten skal kunne læses først,
// uden at være sort mod en hvid flade.
const TEXT_COLOUR: string = "#252525";

/**
 * Tegner vurderingens forklaring øverst i visualen, over grafen og
 * signalpanelet. Pladsen er allerede reserveret i plotPropertiesClass, så
 * grafen starter under teksten.
 */
export default function drawAssessmentBanner(selection: SvgSelection, visualObj: Visual): void {
  selection.select(".assessment-banner").remove();
  const banner = visualObj.plotProperties.assessmentBanner;
  if (!banner) {
    return;
  }
  const palette = visualObj.viewModel.colourPalette;
  const colour: string = palette.isHighContrast ? palette.foregroundColour : TEXT_COLOUR;

  const text = selection.append("g")
    .classed("assessment-banner", true)
    .append("text")
    .classed("assessment-description", true)
    .attr("data-wrap-width", banner.width)
    .attr("x", banner.x)
    .attr("y", banner.top + banner.size)
    .style("font-family", BANNER_FONT)
    .style("font-size", `${banner.size}px`)
    .style("fill", colour);

  banner.lines.forEach((line, index) => text.append("tspan")
    .attr("x", banner.x)
    .attr("dy", index === 0 ? 0 : banner.size * BANNER_LINE_HEIGHT)
    .text(line));
}
