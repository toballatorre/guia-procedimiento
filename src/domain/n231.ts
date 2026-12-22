/**
 * Decodes Norma Técnica N°231 codes using the official lists (CSV).
 * The CSV files have a BOM, ";" as separator and a "Código;Valor" header row.
 */
import type { Address } from './types';

export type CodeTable = ReadonlyMap<number, string>;

export function parseCodeCsv(content: string): CodeTable {
  const table = new Map<number, string>();
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1);
  for (const line of lines) {
    if (!line.trim()) continue;
    const separator = line.indexOf(';');
    const code = Number(line.slice(0, separator));
    const value = line.slice(separator + 1).trim();
    if (separator > 0 && Number.isInteger(code)) table.set(code, value);
  }
  return table;
}

export interface AddressTables {
  streetType: CodeTable;
  commune: CodeTable;
  region: CodeTable;
}

export interface DecodedAddress {
  streetType: string;
  commune: string;
  region: string;
  /** "Avenida Ficticia 1234, Providencia" */
  streetAndCommune: string;
  /** "Región Metropolitana de Santiago" */
  regionLabel: string;
}

function decode(table: CodeTable, code: number, listName: string): string {
  const value = table.get(code);
  if (value === undefined) throw new Error(`Code ${code} is not in the N°231 ${listName} list.`);
  return value;
}

export function decodeAddress(address: Address, tables: AddressTables): DecodedAddress {
  const streetType = decode(tables.streetType, address.tipo_via_codigo, 'street type');
  const commune = decode(tables.commune, address.comuna_codigo, 'commune');
  const region = decode(tables.region, address.region_codigo, 'region');
  // In establecimiento.json, nombre_via already includes the type ("Avenida Ficticia"): do not repeat it.
  const alreadyTyped = address.nombre_via.toLowerCase().startsWith(`${streetType.toLowerCase()} `);
  const street = alreadyTyped ? address.nombre_via : `${streetType} ${address.nombre_via}`;
  return {
    streetType,
    commune,
    region,
    streetAndCommune: `${street} ${address.numero}, ${commune}`,
    regionLabel: `Región ${region}`,
  };
}
