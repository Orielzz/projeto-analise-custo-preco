import type { Plataforma } from "../config/plataforma";
import type { Custo } from "../model/custo";

export interface RepositorioCusto {
    salvar(custos: Custo[]): Promise<void>;
    carregar(): Promise<Custo[]>
    buscarPorSKU(sku: number, plataforma: Plataforma): Promise<Custo|null>
}