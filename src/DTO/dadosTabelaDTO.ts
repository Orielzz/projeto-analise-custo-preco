import type { Cor } from "../config/cores";

export interface LinhaTabelaDTO {
    dataVenda: string;
    anuncio:string;
    sku: string;
    produto: string;
    precoVendaReal: string;
    taxasNestaVenda: string;
    receitaLiquidaReal: string;
    precoIdealPromo: string;
    diferencaVsIdeal: {valor:string, cor:Cor};  
    percentVsIdeal: {valor:string, cor:Cor};
    custoUnitario: string;
    lucroLiquidoReal: {valor:string, cor:Cor};
    margemReal: {valor:string, cor:Cor};
    statusTexto: string;
}