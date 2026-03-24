import type { Money } from "ts-money";
import type { Produto } from "./Produto";

export interface ProdutoShein extends Produto {
  skuCompleto: string;
  precoDeVenda: Money;
  dataVenda: Date;
  receitaEstimada: Money;
  taxas: Money;
  status: string;
  isKIT?: boolean;
  qtdKIT?: number;
}
