import Dexie, { type Table } from "dexie";
import type { Custo } from "../model/custo";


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

export type CustoTable = Table<Custo, number>;

export default db;