const HOLIDAYS_API_BASE = 'https://tallyfy.com/national-holidays/api';

export interface Country {
  code: string;
  name: string;
}

export interface Holiday {
  date: string;
  name: string;
  local_name?: string;
}

interface CountriesResult {
  countries: Country[];
  yearsCovered: number[];
}

interface CountriesResponse {
  countries?: Country[];
  years_covered?: number[];
}

interface HolidaysResponse {
  holidays?: Holiday[];
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request to ${url} failed with status ${response.status}`);
  }

  return response.json();
}

let countriesPromise: Promise<CountriesResult> | null = null;

export function fetchCountries(): Promise<CountriesResult> {
  if (!countriesPromise) {
    countriesPromise = fetchJson<CountriesResponse>(`${HOLIDAYS_API_BASE}/index.json`)
      .then((data) => ({
        countries: data.countries || [],
        yearsCovered: data.years_covered || [],
      }))
      .catch((error) => {
        countriesPromise = null;
        throw error;
      });
  }

  return countriesPromise;
}

export async function fetchHolidays(code: string, year: number): Promise<Holiday[]> {
  const data = await fetchJson<HolidaysResponse>(`${HOLIDAYS_API_BASE}/${code}/${year}.json`);
  return data.holidays || [];
}
