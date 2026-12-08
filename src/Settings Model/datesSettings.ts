import { dropdownOption } from "./common";

const datesSettings = {
  description: "Datoformat",
  displayName: "Datoformat",
  settingsGroups: {
    "all": {
      date_format_day: dropdownOption("Dagformat", "DD", ["DD", "Thurs DD", "Thursday DD", "(blank)"]),
      date_format_month: dropdownOption("Månedsformat", "MM", ["MM", "Mon", "Month", "(blank)"]),
      date_format_year: dropdownOption("Årsformat", "YYYY", ["YYYY", "YY", "(blank)"]),
      date_format_delim: dropdownOption("Skilletegn", "/", ["/", "-", " "]),
      // Månedsnavne og datoer står på det sprog, der vælges her. Power BI's egne
      // felter følger rapportens sprog, men visualen formaterer selv.
      date_format_locale: dropdownOption("Landestandard", "da-DK", ["da-DK", "en-GB", "en-US"],
                                         "none", ["Dansk (da-DK)", "Engelsk (en-GB)", "Engelsk (en-US)"])
    }
  }
};

export default datesSettings;
