import { MSG_ERRO_VALOR_SKU_INVALIDO, MSG_ERRO_VALOR_MOEDA_INVALIDO } from '../constantes/mensagens';
import { TTK_CAMPO_CODIGO_ANUNCIO, TTK_CAMPO_DATA, TTK_CAMPO_DESCONTO_PLATAFORMA, TTK_CAMPO_DESCONTO_VENDEDOR, TTK_CAMPO_DESCRICAO, TTK_CAMPO_PRECO_VENDA_SEM_DESCONTO, TTK_CAMPO_SKU } from '../constantes/variaveis';
import type { Produto } from '../model/Produto';
import type { ProdutoTTK } from '../model/produto-TTK';
import { Money } from 'ts-money';
export function mapearProdutosTTK(objetos:any): ProdutoTTK[] {
    const produtosTTK:ProdutoTTK[] = objetos.map((objeto:any) => {
        const produtoTTK:ProdutoTTK = {
            SKU: lidarComSKU(objeto[TTK_CAMPO_SKU]),
            codigo: objeto[TTK_CAMPO_CODIGO_ANUNCIO],
            descricao: objeto[TTK_CAMPO_DESCRICAO],
            precoDeVendaSemDescontoTTK: lidarComMoney(objeto[TTK_CAMPO_PRECO_VENDA_SEM_DESCONTO]),
            dataVenda: new Date(objeto[TTK_CAMPO_DATA]),
            descontoDoTTK: lidarComMoney(objeto[TTK_CAMPO_DESCONTO_PLATAFORMA]),
            descontoDoVendedor: lidarComMoney(objeto[TTK_CAMPO_DESCONTO_VENDEDOR])   
        }
        return produtoTTK;
    })
    return produtosTTK;
}


export function isTTK(p:Produto): p is ProdutoTTK {
    return 'precoDeVendaTTK' in p;
}

function lidarComSKU(valor:string): Number {
    const SKU = Number(valor.split('.')[0]);
    if(Number.isNaN(Number(SKU))) {
        throw new Error(MSG_ERRO_VALOR_SKU_INVALIDO);
    }
    return SKU;
}

function lidarComMoney(valor:string): Money {
    const moeda = valor.split(' ')[0];
    const valorNumerico = Number(valor.split(' ')[1].replace(',','.'));
    const money = Money.fromDecimal(valorNumerico, moeda);
    if(Number.isNaN(valorNumerico)) {
        throw new Error(MSG_ERRO_VALOR_MOEDA_INVALIDO);
    }
    return money;
}

