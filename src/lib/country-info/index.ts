// Everything the site shows about a destination added after the first 18, in one place per country.

import type { CostBreakdown } from "@/lib/costs";
import type { Country } from "@/lib/countries";
import type { DepartureItem } from "@/lib/departure";
import type { CountryDocRules } from "@/lib/documents";
import { info as pl } from "./pl";
import { info as hu } from "./hu";
import { info as gr } from "./gr";
import { info as pt } from "./pt";
import { info as no } from "./no";
import { info as ov } from "./ov";

export type CountryInfo = {
  facts: Country;
  /** Rough monthly EUR estimate for a student living frugally, from the source page. */
  costs: CostBreakdown & { source: string };
  /** EUR, one return trip from Sofia. */
  flight: number;
  documents: CountryDocRules;
  departure: DepartureItem[];
};

export const countryInfo: CountryInfo[] = [...pl, ...hu, ...gr, ...pt, ...no, ...ov];
