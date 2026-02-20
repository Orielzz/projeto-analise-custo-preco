import { Money } from 'ts-money';
import type { Produto } from './Produto';
export interface ProdutoTTK extends Produto{ 
    precoDeVendaSemDescontoTTK: Money;
    descontoDoTTK: Money;
    descontoDoVendedor: Money;
    /**
     * No caso do TTK esse atributo será uma porcentagem
     */
    tarifaPercentual?:Number
}