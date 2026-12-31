// Countries on /nextsteps, those most Bulgarians apply to first. The steps are
// the same objects the application checklists use.

import { nationalRoute } from "@/lib/national-routes";
import { routes, type ApplicationRoute } from "@/lib/routes";

type ProcessCountry = { country: string; countryId: string; by: string; route: ApplicationRoute };

const national = (country: string, portal = "") => nationalRoute(country, portal)!;

export const processCountries: ProcessCountry[] = [
  { country: "Netherlands", countryId: "netherlands", by: "15 January for numerus fixus, 1 May for most others", route: routes.studielink },
  { country: "Germany", countryId: "germany", by: "Usually 15 July; some programmes 31 May or earlier", route: routes["uni-assist"] },
  { country: "Austria", countryId: "austria", by: "March to May for programmes with an entrance test, 5 September for most others", route: national("Austria") },
  { country: "United Kingdom", countryId: "united-kingdom", by: "13 January; Oxford, Cambridge and most medicine, dentistry and veterinary courses closed on 15 October", route: routes.ucas },
  { country: "Denmark", countryId: "denmark", by: "15 March at 12:00 noon Danish time", route: routes.optagelse },
  { country: "Italy", countryId: "italy", by: "Several rounds between January and summer, different at each university", route: routes.universitaly },
  { country: "Spain", countryId: "spain", by: "Early routes from February to April; public universities in June and July", route: national("Spain") },
  { country: "Poland", countryId: "poland", by: "From March to July, different at each university", route: national("Poland") },
  { country: "Hungary", countryId: "hungary", by: "From 30 April to 12 August, different at each university", route: national("Hungary") },
  { country: "Romania", countryId: "romania", by: "14 May for medicine in Iași; July and September for most others", route: national("Romania") },
  { country: "Czech Republic", countryId: "czech-republic", by: "From 28 February to 31 May for most programmes, different at each faculty", route: national("Czech Republic") },
  { country: "Sweden", countryId: "sweden", by: "15 April for students finishing school in 2027; 15 January with a diploma", route: national("Sweden") },
  { country: "Ireland", countryId: "ireland", by: "1 February at 17:00", route: national("Ireland") },
  { country: "Finland", countryId: "finland", by: "7 to 21 January for most programmes", route: national("Finland") },
  { country: "Switzerland", countryId: "switzerland", by: "Usually 30 April", route: national("Switzerland") },
  { country: "Slovenia", countryId: "slovenia", by: "18 February to 18 March at the University of Ljubljana", route: national("Slovenia") },
  { country: "Croatia", countryId: "croatia", by: "April to August, depending on the faculty", route: national("Croatia") },
  { country: "Portugal", countryId: "portugal", by: "Summer for public universities; private ones from January", route: national("Portugal", "DGES") },
  { country: "Malta", countryId: "malta", by: "21 July at 14:00 at the University of Malta", route: national("Malta", "University of Malta") },
  { country: "Estonia", countryId: "estonia", by: "1 March to 1 June, depending on the university", route: routes.dreamapply },
  { country: "Lithuania", countryId: "lithuania", by: "1 June to 23 July for state-funded places", route: national("Lithuania", "LAMA BPO") },
];
