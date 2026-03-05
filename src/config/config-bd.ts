import Dexie, { type Table } from "dexie";
import type { Custo } from "../model/custo";
import { RepositorioEmDexie } from "../repositorio/repositorio-em-dexie";
import type { RepositorioCusto } from "../repositorio/repositorio-custo";


export const db = new Dexie('AnalisePrecos_v2');

db.version(1).stores({
  custos: `
    ++id,
    sku,
    tipoPreco,
    plataforma,
    [sku+plataforma]
  `
});


export function repositorioPadraoCusto():RepositorioCusto{
  return new RepositorioEmDexie();
}

export type CustoTable = Table<Custo, number>;

export default db;