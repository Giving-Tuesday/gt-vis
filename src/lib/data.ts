import rawCsv from '@/assets/data.csv?raw';

export interface CountryEntry {
  name: string;
  year: number;
  longitude: number;
  latitude: number;
}

export const countries: CountryEntry[] = rawCsv
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [name, year, lng, lat] = line.split(',');
    return {
      name,
      year: +year,
      longitude: +lng,
      latitude: +lat,
    };
  })
  .filter(Boolean);
