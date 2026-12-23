# NEWS

## Ikke udgivet

## 1.0.0.8

### Ændringer

* **Vurderingens forklaring står over grafen.** Teksten ("Diagrammet viser en
  stabil proces med naturlig variation …") stod i lille skrift i
  signalpanelet til højre. Den står nu øverst i visualen, over både grafen og
  panelet, så den er det første, man læser. Grafen og panelet starter under
  teksten. Statusfeltet (Reagér, Studér, Observér) og tallene står stadig i
  panelet.
* **Større tekst som standard.** Vurderingstekstens størrelse er hævet fra
  12 til 26 px, og den kan sættes fra 8 til 32 under Signalpanel → Vurdering
  → Vurderingstekstens størrelse. Panelets standarder er hævet, så det passer
  til: Talstørrelse fra 25 til 30 og Etiketstørrelse fra 9,5 til 12.
  Rapporter, der har gemt egne størrelser, beholder dem. Teksten brydes ud
  fra den faktiske bredde og skubber grafen ned med præcis den højde, den
  fylder.
* **Teksten tager aldrig grafens plads.** Er visualen så lav, at teksten ville
  fylde mere end 40 procent af højden, formindskes den trinvis (ned til
  10 px); passer den stadig ikke, udelades den, så grafen ikke bliver trængt
  ud. Teksten følger som før "Vis vurderingstekst" og vises kun, når
  signalpanelet vises.

## 1.0.0.7

### Ændringer

* **Månedsnavne og datoer på dansk.** Aksens månedsnavne ("juli", "oktober")
  blev skrevet på engelsk, fordi indstillingen Landestandard kun havde
  en-GB og en-US og stod på en-GB. Power BI's egne felter og diagrammer
  følger rapportens sprog, men visualen formaterer selv. Der er nu en
  dansk landestandard (da-DK), som er standarden, med danske ugedage og
  måneder også i tooltips og tabel. En rapport, der har gemt en
  landestandard, beholder den. En rapport, der aldrig har ændret den, får nu
  dansk.
* **Vurderingstekstens størrelse er en indstilling.** Forklaringsteksten
  under vurderingen var fast 12 px. Den kan nu sættes under Signalpanel →
  Vurdering → Vurderingstekstens størrelse (8-24, standard 12).

## 1.0.0.6

### Ændringer siden v1.0.0.5

* Add dynamic Power BI theme colours to DAPSPC
* Add independent assessment visibility settings

## 1.0.0.5

### Ændringer siden v1.0.0.4

* Knapper i Format til at slå vurderingen og dens forklaring fra og til

## 1.0.0.4

### Ændringer siden v1.0.0.3

* Improve hierarchical month and week axis labels
* Improve assessment panel and chart help
* Større forklaringstekst i vurderingen (12 px) og automatiske release-noter

## 1.0.0.3

### Akser

* **Samme skrift på dato, måned og år.** Måned og år var begrænset til
  højst 9 pt, mens datoerne fulgte Skriftstørrelse. Alle tre rækker bruger
  nu skrifttype og størrelse fra Aksemærker, og rækkernes højde følger
  skriften.
* **Månedsskel helt op til grafen.** De lodrette skel mellem månederne
  starter nu ved aksen og går ned gennem datoerne, som i Power BI's
  linjediagram, i stedet for først at begynde under datoerne.
* **Datoer står altid lodret.** På en datoakse er standarden nu lodrette
  datoer (-90 grader), uanset hvor meget plads der er. Før prøvede aksen
  vandret først. En eksplicit rotation under Aksemærker (fx -45) gælder
  stadig; kun standarden 0 betyder "lodret" for datoer.
* **Første og sidste dato holdes inden for grafen.** En datoetiket står ved
  sit mærke, så ved første og sidste punkt stak en del af den ud over
  grafen, også når datoen står lodret. Efter tegningen måles, hvor meget
  etiketterne stikker ud, og datapunkterne rykkes præcis så langt ind fra
  kanterne. Aksen og månedsinddelingen går stadig helt ud til kanten. Det
  gælder kun datoakser.
* **Y-aksen går ikke under nul uden negative værdier.** Skaleringsfaktoren
  trak nedre grænse ud fra centerlinjen, så et lavt punkt og en høj median
  kunne give en akse ned til omkring -600, selvom alle værdier var positive.
  Aksen stopper nu ved 0, når hverken værdier, nedre kontrolgrænse eller
  mållinje er negative. En negativ kontrolgrænse holder aksen åben, så
  grænselinjen ikke skæres væk, og en eksplicit Nedre grænse gælder som før.

## 1.0.0.2 — Vurdering: Reagér, Studér, Observér.


## 1.0.0.1 — Akser som i Power BI's egne diagrammer

* **Skriftstørrelser i point.** Aksemærker og aksetitler brugte størrelsen
  som `px`, så 12 gav 12 px (9 pt) i stedet for 12 pt som i Power BI's egne
  visuals. De bruger nu `pt`, og pladsen til aksetitlen er regnet om til
  pixels. Værdietiketter og linjeetiketter bruger stadig `px`.
* **Gitterlinjer.** Nye indstillinger under X-akse og Y-akse: Vis
  gitterlinjer, Gitterfarve (standard `#e3e2e1`) og Gitterlinjens tykkelse.
  Uden gitter tegnes ingen mærkestreger ved aksen. På X-aksen får kun
  mærker med synlig etiket en gitterlinje.
* **Aksefarve.** Standarden er ændret fra `#333333` til `#e3e2e1`, så
  aksestregen bliver en diskret kant. Gemte værdier i eksisterende
  rapporter er uændrede.
* **Tusindtalsseparator på Y-aksen.** 2000 vises som 2.000 og decimaler med
  komma. Værdietiketter er uændrede.

## 1.0.0.0 — SPC til DAP

Første udgivelse under det nye navn. Visualen har eget GUID (`DAPSPC`) og
kan derfor installeres side om side med den oprindelige AUS-DOH-visual.

### Om versionsnummeret

Versionen starter forfra på 1.0.0.0. Den tidligere `1.8.0.0` var upstreams
eget løbenummer, arvet fra AUS-DOH-commit `7fc0f5f`
(13. august 2026) — ikke et tal denne fork havde tildelt.

Efter fjernelsen af NHS-reglerne er SPC til DAP ikke en nyere udgave af
AUS-DOH-visualen, men et andet produkt med et andet regelsæt, eget navn og
eget GUID. En fælles nummerserie ville få de to til at se sammenlignelige ud
og ville kollidere ved fremtidige merges fra upstream. Repoet havde ingen tags
og ingen udgivelser på tidspunktet for skiftet, så ingen versionshistorik
brydes.

Kommende merges fra upstream noteres her med deres commit, så relationen kan
slås op uden at være bundet ind i versionsnummeret.

### Nye features

* **Normaliseret individkort (`i'`).** Anhøj/Taylors I′-kort
  (`qicharts2`: `chart = "ip"`) som ny diagramtype: et I-kort, hvor hver
  observation kan have sin egen nævner, og grænsebredden følger `1/√d_i`.
  Centerlinjen er `Σn/Σd`, sigma estimeres fra de normaliserede successive
  differencer med den eksakte konstant `√(π/2)`, og "Behold outliers i
  grænseberegning" screener store differencer som for de øvrige typer. Uden
  nævner reduceres kortet til I-kortet. Ingen automatisk afskæring ved 0
  eller 1. En leveret nævner skal være større end 0 — punkter med nul,
  negativ eller uendelig nævner udelades med en fejlbesked. Aggregerede
  gennemsnit indlæses som *tæller = gennemsnit × n, nævner = n*; se README.
  Verificeret mod `qicharts2` v0.8.1 på fem reference-datasæt.
* **Seriediagram er nu standard-diagramtypen.** `qicharts2` defaulter til
  `run`, og et seriediagram stiller ingen krav til fordelingen — det er derfor
  det sikre udgangspunkt, før brugeren aktivt vælger diagramtype. Rapporter,
  hvor diagramtypen allerede er valgt, er upåvirkede.
* **Signalpanel** (settings → Signal Panel): tallene bag signalerne vist
  permanent til højre for grafen — faktisk værdi over for forventet, én blok
  per periode. Rækkerne er `Serielængde (maksimum)`, `Antal kryds (minimum)`,
  `Antal brugbare obs.` og — kun når chart-typen har kontrolgrænser —
  `Obs. uden for kontrolgrænse`. Alle etiketter kan overskrives i
  formateringsruden.
* **Signaltal i tooltip**: samme tal som panelet, tilgængelige ved hover uden
  at panelet fylder i layoutet.
* Begge Anhøj-regler er nu slået **til** som default.
* **Dansk brugerflade**: formateringsruden, tooltips, oversigtstabellen,
  feltbrøndene og alle fejlbeskeder er oversat. Tal vises med decimalkomma.
* **Kontrolgrænse-bånd** (Linjer → 99%-kontrolgrænser): området mellem de to
  3σ-grænser kan udfyldes som en flade, der aflæses lettere end to streger
  alene. **Default fra** — en tilvalgt læsehjælp, ikke en ændring af
  `qicharts2`'s udtryk. Ét bånd per fase; ved et faseskift ændrer grænserne
  sig i et spring, og en sammenhængende flade ville ikke svare til nogen af
  faserne.
* **Nyt ikon** i visualiseringsruden: en serie med et fremhævet langt stræk på
  samme side af centerlinen — det, visualen er lavet for at opdage.

### Fjernet

Regelsættet er skåret ned til de to signaler, `qicharts2` rapporterer:
`runs.signal` (Anhøj-reglerne) og `sigma.signal` (`astronomical` — punkter
uden for kontrolgrænserne).

* `trend` (n stigende/faldende punkter i træk) — NHS-regel, ikke dansk praksis.
* `twoInThree` (2 af 3 uden for 2-sigma) — NHS-regel.
* `shift` (fast n punkter i træk på samme side af centerlinjen) — Anhøj-reglen
  om lange serier dækker samme fænomen, men med en tærskel der vokser med
  serielængden (`round(log2(n)) + 3`) frem for at være hardkodet.
* NHS' variations- og sikkerhedsikoner, deres indstillingskort, de tilhørende
  summary table-filtre (`table_variation_filter`, `table_assurance_filter`) og
  valideringsreglerne omkring dem.

`astronomical` er bevaret.

Grænsefladen er derudover skåret ned til centerlinje og 3σ, så det viste
svarer til det, metoden faktisk bygger på:

* **95%- og 68%-kontrolgrænser** (2σ og 1σ). `qicharts2` kender ét sæt
  grænser; 1σ har intet modstykke overhovedet, og 2σ vises ikke som default
  (`show.95 = FALSE`). To sæt grænser inviterer til at aflæse 2σ som et
  signal, hvilket hverken metoden eller `qicharts2` understøtter.
* **Valget af hvilken grænse `astronomical` måler imod.** Den måler nu altid
  mod 3σ, som `qicharts2`'s `sigma.signal`. En rapport med indstillingen gemt
  som `1 Sigma` eller `2 Sigma` flager derfor andre punkter end før.
* **Retningsfarverne.** Et punkt uden for kontrolgrænsen fik tidligere farve
  efter, om afvigelsen var en forbedring eller en forværring. Den vurdering
  hører ikke til i `sigma.signal`, som kun kender inden for og uden for. De
  fire farvevælgere er erstattet af én.
* **Specifikationsgrænser** og **trendlinjen** (regressionsoverlay) — begge
  uden modstykke i `qicharts2`. Trend*linjen* er ikke trend*reglen*; navnene
  ligner hinanden, men det er to forskellige ting, og begge er væk nu.
* **Download-knappen**, som gemte grafen som billede. Power BI har selv den
  funktion.
* **`i_m` og `i_mm`** er skjult i chart-type-listen. Beregningerne er urørte,
  så en rapport, der allerede bruger dem, renderer som før — de tilbydes bare
  ikke længere som et nyt valg.

**Opgradering:** rapporter, der brugte de fjernede indstillinger, mister dem i
formateringsruden. Selve dataene og de øvrige indstillinger er upåvirkede.

### Rettelser

* Indstillinger og grænseberegning blev sprunget over ved en del af Power BI's
  opdateringer. `VisualUpdateType` er et bit-flag, men koden sammenlignede med
  `=== 2` og ramte derfor kun en opdatering, hvor Data-bitten stod alene. Kom
  ændringen som `All` (62) eller `Data|Resize` (6), gentegnede visualen den
  forrige beregning. Synligt fx ved at skifte diagramtype fra `i` til `run` og
  tilbage: dropdownen sagde `i`, men grafen var stadig tegnet uden
  kontrolgrænser. En ren resize udløser fortsat ingen genberegning.
* Kontrolgrænser, der ikke er reelle tal, tælles ikke længere som brud. En
  konstant serie på et i-chart gav `0/0`-grænser, og hele serien blev talt som
  uden for kontrol.
* Guard mod manglende colour palette rettet, så høj kontrast-tilstand
  detekteres korrekt.
* Signalpanelets kolonnebredde skaleres nu efter det faktiske antal cifre, så
  store observationstal ikke løber ud over panelet ved høj skriftstørrelse.
* 1σ-rækken i tooltip kunne aldrig vises: koden slog `show_65` og
  `ttip_show_65` op, hvor indstillingerne hedder `_68`. En tastefejl arvet fra
  upstream. Moot her, hvor 1σ er fjernet, men den findes stadig opstrøms.
* Diagrammer med helt konstante værdier (fx 100 % i alle perioder) tegnes nu
  korrekt. En y-akse uden spænd gav division med nul i skalaen, og
  outlier-screeningen af moving ranges frasorterede alle ranges, når de alle
  var 0, så sigma blev `NaN`. p'- og u'-diagrammer med en centerlinje på 0
  (eller 1 for p') får nu grænser lig centerlinjen. Porteret fra upstream
  `d30efbf` og `2ece234`.
* "Antal punkter til grænseberegning" virker nu sammen med faseopdeling. Før
  blev udvalget beregnet som positioner i hele serien og derefter skåret ud
  per fase, så senere faser kunne få et tomt eller forkert udvalg og dermed
  manglende eller forkerte grænser. Udvalget beregnes nu inden for hver fase.
  Den nye indstilling **Anvend punktudvalg efter hver faseopdeling** (default
  fra) styrer, om udvalget kun gælder første fase, eller om hver fase får sit
  eget. Porteret fra upstream `89a691c`, `4bbdcf7` og `114e757`.

### Interne ændringer

* Testene kører på Vitest i headless Chromium (tidligere Karma/Jasmine).
* `anhojRunsAnalysis()` i `src/Outlier Flagging/anhojShared.ts` er nu den ene
  kilde til runs-aritmetikken; `anhojLongRun`/`anhojFewCrossings` er tynde
  wrappers om den. Panel og tooltip læser hele statistik-objektet.
* Runs-analysen undertrykkes på mr-charts, hvor på hinanden følgende
  observationer deler datapunkt og uafhængighedsantagelsen ikke holder.
  Tallene vises stadig; kun verdiktet holdes tilbage. Samme adfærd som
  `qicharts2`.
* `anhojFixturesSync.test.ts` sikrer, at TypeScript-kopien af fixtures ikke
  driver fra det, R-scriptet genererer.

## F1 — Anhøj-regler

*Udviklingsforløb, aldrig udgivet separat; indgår i 1.0.0.0. Stinavne i
formateringsruden nedenfor er dem, der gjaldt undervejs.*

### Nye features

* **Anhøj long-run-regel** (settings → Outlier Settings → Anhøj Rules): stipler
  centerline når længste run på samme side af centerline overstiger den
  dynamiske tærskel `round(log2(n_useful)) + 3`. Seriesignal per data-gruppe —
  ingen punktmarkering, eksakt som `qicharts2`'s `runs.analysis`.
* **Anhøj few-crossings-regel**: stipler centerline når antallet af median-
  krydsninger er under den binomialt-baserede tærskel
  `qbinom(0.05, n_useful - 1, 0.5)`.
* **Per-data-gruppe-signal-rendering**: i multi-group / rebaseline-charts dasher
  kun de centerline-segmenter hvis gruppe har Anhøj-signal — øvrige segmenter
  forbliver solid.

### Interne ændringer

* Ny statistisk helper `src/Functions/qbinom.ts` (kvantilfunktion for
  binomialfordelingen; inkrementel log-PMF-rekurrens, uden `lgamma`-kald i
  hot path).
* `outliersObject`-type udvidet med per-group-signal-array
  `per_group_signals: { long_run, few_crossings }[]` til centerline-rendering.
* Per-punkt-flagging af long-runs (NHS-stil udvidelse fra tidlig F1-iteration)
  fjernet igen efter empirisk qicharts2-review: Anhøj-metoden flagger ikke
  enkeltpunkter, kun seriesignal → stiplet centerline. Tilhørende
  colour-picker-settings fjernet fra settings + capabilities.
* `lineData`-type udvidet med `group_signal_dashed?: boolean`.
* Test-fixtures regenereret fra `qicharts2` v0.8.1
  (`test/Outlier Flagging/anhoj-fixtures-gen.R`).

### Reference

* Anhøj-rules implementeret iht. `qicharts2` v0.8.1 (Anhoej, Olesen).
* `qicharts2::qic` source: <https://github.com/anhoej/qicharts2>.
