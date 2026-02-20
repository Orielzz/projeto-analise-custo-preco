import type { Money } from "ts-money";

export interface Produto {
    /**
     * Codigo do anuncio, pode ser ID ou outro tipo de identificador
     * MERCADO LIVRE -> # de anúncio
     * TIK TOK -> id do pedido
     * SHOPEE -> id do pedido
     */
    codigo: string;
    /**
     * IDENTIFICADOR UNICO DO PRODUTO
     */
    SKU:Number;
    descricao:string;
    precoDeCusto?:Money;
    precoDeVendaIdeal?:Money;

}