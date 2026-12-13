import type { Tool } from "./tools";
import type { DataFamilyConfig } from "@/components/tools/families/DataFamily";

const dt = (slug: string, name: string, icon: string, desc: string, keywords: string[], config: DataFamilyConfig): Tool => ({ slug, name, category: "data", icon, desc, keywords, family: { type: "data", config } });

export const DATA_TOOLS: Tool[] = [
  dt("json-minify", "JSON Minifier", "Jm", "Remove all whitespace from JSON.", ["minify","json"], { op: "json-minify" }),
  dt("json-sort-keys", "JSON Sort Keys", "Js", "Alphabetise every key, at every depth.", ["sort keys","canonical"], { op: "json-sort" }),
  dt("json-flatten", "JSON Flatten", "Jf", "Turn nested objects into dot paths.", ["flatten","dot"], { op: "json-flatten" }),
  dt("json-unflatten", "JSON Unflatten", "Ju", "Rebuild nesting from dot paths.", ["unflatten","nest"], { op: "json-unflatten" }),
  dt("json-escape", "JSON String Escape", "Je", "Turn text into a JSON string literal.", ["escape","string"], { op: "json-escape" }),
  dt("json-unescape", "JSON String Unescape", "Jd", "Turn a JSON literal back into text.", ["unescape"], { op: "json-unescape" }),
  dt("json-keys", "JSON Key Lister", "Jk", "List every top-level key.", ["keys"], { op: "json-keys" }),
  dt("json-values", "JSON Value Lister", "Jv", "List every top-level value.", ["values"], { op: "json-values" }),
  dt("json-stats", "JSON Stats", "Jt", "Entry count, size and nesting depth.", ["json stats"], { op: "json-count" }),
  dt("json-to-csv", "JSON to CSV", "Jc", "Flatten a JSON array into CSV.", ["json to csv"], { op: "json-to-csv" }),
  dt("csv-to-json", "CSV to JSON", "Cj", "Turn CSV rows into JSON objects.", ["csv to json"], { op: "csv-to-json" }),
  dt("json-to-typescript", "JSON to TypeScript", "Jts", "Generate an interface from JSON.", ["json to ts"], { op: "json-to-ts" }),
  dt("json-to-sql", "JSON to SQL Insert", "Jq", "INSERT statements from JSON.", ["json to sql"], { op: "json-to-sql" }),
  dt("csv-to-sql", "CSV to SQL Insert", "Cq", "INSERT statements from CSV.", ["csv to sql"], { op: "csv-to-sql" }),
  dt("csv-to-tsv", "CSV to TSV", "Ct", "Comma to tab separated.", ["csv to tsv"], { op: "csv-to-tsv" }),
  dt("tsv-to-csv", "TSV to CSV", "Tc", "Tab to comma separated.", ["tsv to csv"], { op: "tsv-to-csv" }),
  dt("csv-to-pipe", "CSV to Pipe Delimited", "Cp", "Comma to pipe separated.", ["pipe"], { op: "csv-to-pipe" }),
  dt("pipe-to-csv", "Pipe Delimited to CSV", "Pc", "Pipe to comma separated.", ["pipe to csv"], { op: "pipe-to-csv" }),
  dt("json-to-yaml", "JSON to YAML", "Jy", "Convert JSON into YAML.", ["json to yaml"], { op: "json-to-yaml" }),
  dt("yaml-to-json", "YAML to JSON", "Yj", "Convert simple YAML into JSON.", ["yaml to json"], { op: "yaml-to-json" }),
  dt("csv-semicolon-to-comma", "Semicolon CSV to Comma", "Sc", "Swap semicolons for commas.", ["semicolon"], { op: "csv-to-tsv", sep: ";" }),
  dt("json-to-csv-tab", "JSON to Tab CSV", "Jct", "JSON array into tab separated rows.", ["json to tsv"], { op: "json-to-csv", sep: "\t" }),
];
