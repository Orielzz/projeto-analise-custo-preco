import type { Money } from "ts-money";
import type { Plataforma } from "../config/plataforma";

export interface Custo {
  sku: string;
  custo: Money;
  plataforma: Plataforma;  
  tipoPreco: 'CADASTRO' | 'PROMOÇÃO';
  kit2?: Money;
  kit3?: Money;
  kit4?: Money;
  kit5?: Money;
}