import type { Money } from "ts-money";
import type { Produto } from "./Produto";

export interface ProdutoML extends Produto {
    tarifa:Money;
    precoDeVendaML: Money;
    dataVenda:Date
    isKIT?: boolean;
    qtdKIT?: Number;
}