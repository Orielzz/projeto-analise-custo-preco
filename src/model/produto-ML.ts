import type { Money } from "ts-money";
import type { Produto } from "./Produto";

export interface ProdutoML extends Produto {
    tarifa:Money;
    precoDeVendaML: Money;
    isKIT?: boolean;
    qtdKIT?: Number;
}