import { Money } from "ts-money";
import db from "../config/config-bd";
import type { Plataforma } from "../config/plataforma";
import type { Custo } from "../model/custo";
import type { RepositorioCusto } from "./repositorio-custo";
import { CORRENCIA_MONETARIA_PADRAO } from "../constantes/variaveis";

export class RepositorioEmDexie implements RepositorioCusto{
    constructor() { }

    async salvar(custos: Custo[]): Promise<void> {
        const custoTable = db.table<Custo>("custos");
                await custoTable.clear();
                await custoTable.bulkAdd(custos); 
    }
    async carregar(): Promise<Custo[]> {
        const custoTable = db.table<Custo>("custos");
                return await custoTable.toArray();
    }
    async buscarPorSKU(sku: number, plataforma:Plataforma): Promise<Custo|null> {
        const table = db.table<Custo>("custos");
        const custo = await table.where("sku").equals(sku)
                            .filter(custo => custo.plataforma === plataforma).first() ?? null
        return this.instanciarMoneys(custo);
        
    }

    /**
     * 
     * @param custo 
     * @returns um novo objeto Custo com os campos do tipo Money instanciados, para evitar erros de tipo em tempo de execução
     *
     */
    private instanciarMoneys(custo:Custo|null):Custo| null {
        if(!custo) return null
        const instanciado:Custo = {
            sku:custo.sku,
            custo:new Money(custo.custo.amount, custo.custo.currency),
            plataforma:custo.plataforma,
            tipoPreco:custo.tipoPreco,
            precoIdeal:new Money(custo.precoIdeal.amount, custo.precoIdeal.currency),
            kit2:new Money(custo.kit2?.amount ?? 0, custo.kit2?.currency ??     CORRENCIA_MONETARIA_PADRAO),
            kit3:new Money(custo.kit3?.amount ?? 0, custo.kit3?.currency ??     CORRENCIA_MONETARIA_PADRAO),
            kit4:new Money(custo.kit4?.amount ?? 0, custo.kit4?.currency ??     CORRENCIA_MONETARIA_PADRAO),
            kit5:new Money(custo.kit5?.amount ?? 0, custo.kit5?.currency ??     CORRENCIA_MONETARIA_PADRAO)
        }
        return instanciado
    }
}