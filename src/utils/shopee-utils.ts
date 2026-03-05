import { Money } from "ts-money";
import { MSG_ERRO_VALOR_MOEDA_INVALIDO, MSG_ERRO_QUANTIDADE_INVALIDA } from "../constantes/mensagens";
import { CORRENCIA_MONETARIA_PADRAO, SHP_CAMPO_CODIGO_ANUNCIO, SHP_CAMPO_COMISSAO, SHP_CAMPO_DATA, SHP_CAMPO_DESCRICAO, SHP_CAMPO_PRECO_VENDA, SHP_CAMPO_QUANTIDADE, SHP_CAMPO_SKU, SHP_CAMPO_TAXA_DE_SERVICO, SHP_REGEX_KIT } from "../constantes/variaveis";
import type { ProdutoShopee } from "../model/produto-shopee";
import type { Produto } from "../model/Produto";

export function mapearProdutosShopee(objetos:any): ProdutoShopee[] {
    const objetosPrepados = objetos.map(lidarComQuantidadeMaiorQueUm);
    
    const produtosShopee:ProdutoShopee[] = objetosPrepados.map((objeto:any) => {
        const skuNormalizado = normalizarSkuShopee(objeto[SHP_CAMPO_SKU]);
        const ehKIT = verificarSeEhKIT(skuNormalizado);
        const skuNum = extrairSKUNumerico(skuNormalizado, ehKIT);

        const p:ProdutoShopee = {
            SKU: skuNum,
            codigo: objeto[SHP_CAMPO_CODIGO_ANUNCIO],
            descricao: objeto[SHP_CAMPO_DESCRICAO],
            precoDeVendaShopee: lidarComMoney(objeto[SHP_CAMPO_PRECO_VENDA]),
            comissaoShopee: lidarComMoney(objeto[SHP_CAMPO_COMISSAO]),
            taxaDeServicoShopee: lidarComMoney(objeto[SHP_CAMPO_TAXA_DE_SERVICO]),
            dataVenda: new Date(objeto[SHP_CAMPO_DATA]),
            isKIT: ehKIT
        };
        
        if (ehKIT) {
            processarKit(p, skuNormalizado);
        }
        
        return p;
    });

    const semCancelados = produtosShopee.filter(p => !p.taxaDeServicoShopee.isZero());
    return mapearTaxasMultiplosItens(semCancelados);
}

export function isShopee(p:Produto): p is ProdutoShopee{
    return 'precoDeVendaShopee' in p;
}

function mapearTaxasMultiplosItens(produtos:ProdutoShopee[]): ProdutoShopee[]{
    
    const contagemCodigos = new Map<string, number>();
    
    for (const p of produtos){
        const codigo = p.codigo;
        contagemCodigos.set(codigo, (contagemCodigos.get(codigo) || 0) + 1);
    };
    
   
    const produtosMapeados = produtos.map(p => {
        const codigo = p.codigo;
        const quantidadeOcorrencias = contagemCodigos.get(codigo) || 1;
        
        // Se houver mais de uma ocorrência do mesmo código, dividir a taxa
        if (quantidadeOcorrencias > 1) {
            const taxaAjustada = p.taxaDeServicoShopee.divide(quantidadeOcorrencias);
            const comissaoAjustada = p.comissaoShopee.divide(quantidadeOcorrencias);
            
            return {
                ...p,
                taxaDeServicoShopee: taxaAjustada,
                comissaoShopee: comissaoAjustada
            };
        }
        
        return p;
    });
    
    return produtosMapeados;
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

function normalizarSkuShopee(sku: string): string {
    return String(sku)
        .replace(/[-_]/g, '.')      // Transforma hífen e underscore em ponto
        .replace(/KIT(\d)/i, 'KIT.$1')  // Separa KIT do número com ponto (KIT2 → KIT.2)
        .toUpperCase();
}

function verificarSeEhKIT(valor:string): boolean {
    return SHP_REGEX_KIT.test(valor);
}

function extrairSKUNumerico(skuRaw: string, ehKIT: boolean): number {
    const partes = skuRaw.split('.');
    
    if (ehKIT) {
        // Exemplo: KIT.3.801.TAM.COER → pega o número na posição 2
        return Number(partes[2]);
    } else {
        const sku = Number(partes[0]);
        if (Number.isNaN(sku)) {
            return 0; // valor padrão para indicar SKU inválido
        }
        return sku;
    }
}

function processarKit(produto: ProdutoShopee, skuRaw: string): void {
    // Exemplo: KIT.3.801.TAM.COER → pega o número após o primeiro ponto (quantidade)
    const partes = skuRaw.split('.');
    const qtd = Number(partes[1]);
    
    if (!Number.isNaN(qtd) && qtd > 0) {
        produto.qtdKIT = qtd;
        produto.precoDeVendaShopee = produto.precoDeVendaShopee.divide(qtd);
        produto.comissaoShopee = produto.comissaoShopee.divide(qtd);
        produto.taxaDeServicoShopee = produto.taxaDeServicoShopee.divide(qtd);
    }
}
