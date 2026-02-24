import { Money } from "ts-money";
import { MSG_ERRO_VALOR_MOEDA_INVALIDO, MSG_ERRO_QUANTIDADE_INVALIDA } from "../constantes/mensagens";
import { CORRENCIA_MONETARIA_PADRAO, SHP_CAMPO_CODIGO_ANUNCIO, SHP_CAMPO_COMISSAO, SHP_CAMPO_DATA, SHP_CAMPO_DESCRICAO, SHP_CAMPO_PRECO_VENDA, SHP_CAMPO_QUANTIDADE, SHP_CAMPO_SKU, SHP_CAMPO_TAXA_DE_SERVICO, SHP_REGEX_KIT } from "../constantes/variaveis";
import type { ProdutoShopee } from "../model/produto-shopee";

export function mapearProdutosShopee(objetos:any): ProdutoShopee[] {
    const produtosShopee:ProdutoShopee[] = objetos.map((objeto:any) => {
        objeto = lidarComQuantidadeMaiorQueUm(objeto);
        const skuRaw = String(objeto[SHP_CAMPO_SKU]).replace(/-/g, '.');
        const ehKIT = verificarSeEhKIT(skuRaw);
        let skuNum: number;
        if (ehKIT) {
            // Exemplo: KIT.3.801.TAM.COER → pega o número após o segundo ponto
            const partes = skuRaw.split('.');
            skuNum = Number(partes[2]);
        } else {
            skuNum = Number(skuRaw.split('.')[0]);
        }
        const p:ProdutoShopee = {
            SKU: skuNum,
            codigo: objeto[SHP_CAMPO_CODIGO_ANUNCIO],
            descricao: objeto[SHP_CAMPO_DESCRICAO],
            precoDeVendaShopee: lidarComMoney(objeto[SHP_CAMPO_PRECO_VENDA]),
            comissaoShopee: lidarComMoney(objeto[SHP_CAMPO_COMISSAO]),
            taxaDeServicoShopee: lidarComMoney(objeto[SHP_CAMPO_TAXA_DE_SERVICO]),
            dataVenda: new Date(objeto[SHP_CAMPO_DATA]),
            isKIT: ehKIT ? true : false        };
        if (ehKIT) {
            // Exemplo: KIT.3.801.TAM.COER → pega o número após o primeiro ponto
            const partes = skuRaw.split('.');
            const qtd = Number(partes[1]);
            if (!Number.isNaN(qtd) && qtd > 0) {
                p.qtdKIT = qtd;
                p.precoDeVendaShopee = p.precoDeVendaShopee.divide(qtd);
            }
        }
        return p;
    });
    return produtosShopee;
}

function lidarComMoney(valor:string): Money {
    const valorNumerico = Number(valor);
    if (Number.isNaN(valorNumerico)) {
        throw new Error(MSG_ERRO_VALOR_MOEDA_INVALIDO);
    }
    const valorDecimal = Number(valorNumerico.toFixed(2));
    const money = Money.fromDecimal(valorDecimal, CORRENCIA_MONETARIA_PADRAO);
    return money;
}

function lidarComQuantidadeMaiorQueUm(objeto:any): any {
    const qtd = Number(objeto[SHP_CAMPO_QUANTIDADE]);
    if(Number.isNaN(qtd)) {
        throw new Error(MSG_ERRO_QUANTIDADE_INVALIDA);
    }
    if(qtd > 1) {
        objeto[SHP_CAMPO_COMISSAO] = String(Number(objeto[SHP_CAMPO_COMISSAO]) / qtd);
        objeto[SHP_CAMPO_TAXA_DE_SERVICO] = String(Number(objeto[SHP_CAMPO_TAXA_DE_SERVICO]) / qtd);
    }
    return objeto;
}

function verificarSeEhKIT(valor:string): boolean {
    const normalized = String(valor).replace(/-/g, '.');
    return SHP_REGEX_KIT.test(normalized);
}
