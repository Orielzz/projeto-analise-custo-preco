import { Money } from "ts-money";
import { MSG_ERRO_VALOR_SKU_INVALIDO } from "../constantes/mensagens";
import { CORRENCIA_MONETARIA_PADRAO, ML_CAMPO_CODIGO_ANUNCIO, ML_CAMPO_DATA, ML_CAMPO_DESCRICAO, ML_CAMPO_PRECO_VENDA, ML_CAMPO_SKU, ML_CAMPO_TARIFA, ML_REGEX_KIT, SKU_PACOTE_DIF_PRODUTOS } from "../constantes/variaveis";
import { ValidacaoError } from "../erros/validacao-error";
import type { ProdutoML } from "../model/produto-ML";
import type { Produto } from "../model/Produto";



function mapearProdutoML(objetos:any[]): ProdutoML[] {
    const produtosML:ProdutoML[] = objetos.map(objeto => {
        const ehKIT = verificarSeEhKIT(objeto[ML_CAMPO_SKU]);
        if(!ehKIT) {
            const produtoML:ProdutoML = {
                SKU: extrairValorNumerico(objeto[ML_CAMPO_SKU]),// o SKU VEM COM CODIGO.COR.TAMANHO,
                codigo: objeto[ML_CAMPO_CODIGO_ANUNCIO],
                descricao: objeto[ML_CAMPO_DESCRICAO],
                dataVenda: converterDataPTBR(objeto[ML_CAMPO_DATA]),
                tarifa: lidarComMoney(objeto[ML_CAMPO_TARIFA]),
                precoDeVendaML: lidarComMoney(objeto[ML_CAMPO_PRECO_VENDA])
                }

                return produtoML;
        }
          const produtoML:ProdutoML = {
              SKU: extrairValorNumerico(objeto[ML_CAMPO_SKU]),// o SKU VEM COM CODIGO.COR.TAMANHO,
              codigo: objeto[ML_CAMPO_CODIGO_ANUNCIO],
              descricao: objeto[ML_CAMPO_DESCRICAO],
              dataVenda: new Date(objeto[ML_CAMPO_DATA]),
              tarifa: lidarComMoney(objeto[ML_CAMPO_TARIFA]),
              precoDeVendaML: lidarComMoney(objeto[ML_CAMPO_PRECO_VENDA]),
            isKIT: true,
            qtdKIT: retornaQTDKit(objeto[ML_CAMPO_SKU])
                }

                return produtoML;
    })
    
    return produtosML;
}

export function isML(p:Produto): p is ProdutoML {
    return 'precoDeVendaML' in p;
}



export function mapearProdutosLimposML(objetos:any[]): ProdutoML[] {
    const produtosML = mapearProdutoML(objetos);
    const produtosLimposML = produtosML.filter(p => {
        return !verificarSeEhPacoteDiferenteProdutos(String(p.SKU)); // removendo linhas que possuem campos em brancos por ser uma venda de produtos diferentes
    })
    const produtosSemCamposVazios = produtosLimposML.filter(p => {
        return !p.precoDeVendaML.equals(Money.fromDecimal(0, CORRENCIA_MONETARIA_PADRAO)); // removendo linhas que possuem campos em brancos, pois se referiam ao pacote de produtos diferentes, depois se necessário refaço para inclui-las
    })
    return produtosSemCamposVazios;
}

/**
 * 
 * @throws ValidacaoError
 * @returns 
 */
function extrairValorNumerico(valor:string): Number {
    let valorSplitado = String(valor).split('.')[0];
    if(!Number.isNaN(Number(valorSplitado))) {
        return Number(valorSplitado);
    }
    return lidarComKIT(valor);
}

function verificarSeEhPacoteDiferenteProdutos(valor:string): boolean {
    return valor === SKU_PACOTE_DIF_PRODUTOS;
}

/**
 * Verifica se é um kit, se tiver ele o kit vem antes do código do produto, separado por um ponto.
 * transformando o codigo do produto no segundo elemento do array, e o kit no primeiro elemento do array.
 * @param identificadorKIT 
 */
function lidarComKIT(valor:string): Number{
    verificarSeEhKIT(valor);
    return Number(valor.split('.')[1]);    
}

function retornaQTDKit(valor:string): Number {
    const kit = valor.split('.')[0];
    const match = kit.match(ML_REGEX_KIT);
    if (match && match[1]) {
        return Number(match[1]);
    }
    throw new ValidacaoError(MSG_ERRO_VALOR_SKU_INVALIDO);
}

function verificarSeEhKIT(valor:string): boolean {
    return ML_REGEX_KIT.test(valor);
}

function lidarComMoney(valor:string): Money {
    const money = Money.fromDecimal(Number(valor), CORRENCIA_MONETARIA_PADRAO);
    return money;
}

function converterDataPTBR(dataString:string):Date {
    const meses:Record<string, number> = {
        "janeiro": 0, "fevereiro": 1, "março": 2, "abril": 3,
        "maio": 4, "junho": 5, "julho": 6, "agosto": 7,
        "setembro": 8, "outubro": 9, "novembro": 10, "dezembro": 11
    };
    const partes = dataString.toLowerCase().replace("hs", "").split(/\s+|de\s+/);
    const dia = parseInt(partes[0]);
    const mes = meses[partes[2]];
    const ano = parseInt(partes[4]);
    const [hora, minuto] = partes[5].split(":").map(Number);
    const data = new Date(ano, mes, dia, hora, minuto);
    return data
}