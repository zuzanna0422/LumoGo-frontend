const POLISH_REGION_NAMES: Record<string, string> = {
  dolnoslaskie: 'Lower Silesia',
  kujawsko_pomorskie: 'Kuyavia-Pomerania',
  lubelskie: 'Lublin',
  lubuskie: 'Lubusz',
  lodzkie: 'Lodz',
  malopolska: 'Lesser Poland',
  malopolskie: 'Lesser Poland',
  mazowieckie: 'Masovia',
  opolskie: 'Opole',
  podkarpackie: 'Subcarpathia',
  podlaskie: 'Podlaskie',
  pomorskie: 'Pomerania',
  slaskie: 'Silesia',
  swietokrzyskie: 'Holy Cross',
  warminsko_mazurskie: 'Warmia-Masuria',
  wielkopolskie: 'Greater Poland',
  zachodniopomorskie: 'West Pomerania',
};

function transliteratePolish(value: string) {
  return value
    .replaceAll('Ł', 'L')
    .replaceAll('ł', 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function regionKey(value: string) {
  return transliteratePolish(value)
    .toLocaleLowerCase('en')
    .replace(/^wojewodztwo\s+/, '')
    .trim()
    .replace(/[\s-]+/g, '_');
}

export function locationNamesInEnglish(city?: string | null, region?: string | null) {
  const englishCity = city ? transliteratePolish(city) : '';
  const englishRegion = region
    ? POLISH_REGION_NAMES[regionKey(region)] ?? transliteratePolish(region)
    : '';

  return { city: englishCity, region: englishRegion };
}

export function locationLabelInEnglish(city?: string | null, region?: string | null) {
  const english = locationNamesInEnglish(city, region);

  return [english.city, english.region].filter(Boolean).join(', ');
}
