import type { Money } from "ts-money";
import type { Produto } from "./Produto";

export interface ProdutoShopee extends Produto{
    precoDeVendaShopee: Money;
    comissaoShopee: Money;
    taxaDeServicoShopee: Money;
    dataVenda:Date
    isKIT?: boolean;
    qtdKIT?: number;
}
