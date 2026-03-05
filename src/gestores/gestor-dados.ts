import { Money } from "ts-money";
import { MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA } from "../constantes/mensagens";
import type { LinhaTabelaDTO } from "../DTO/dadosTabelaDTO";
import { ClienteError } from "../erros/cliente-error";
import type { Custo } from "../model/custo";
import type { Produto } from "../model/Produto";
import  type {ProdutoShopee } from "../model/produto-shopee";   
import type { RepositorioCusto } from "../repositorio/repositorio-custo";
import { isShopee } from "../utils/shopee-utils";
import { calcularCorDiferencaVsIdeal, calcularCorLucroLiquidoReal, calcularCorMargemReal, calcularCorPercentVsIdeal, calcularDiferencaVsIdeal, calcularLucroReal, calcularMargemReal, calcularPercentVsIdeal, calcularReceita, calcularTaxasNestaVenda, getStatus } from "../utils/dados-tabela";
import { Plataforma } from "../config/plataforma";

export class GestorDados {
    private dadosArquivos:Produto[];
    private repo:RepositorioCusto;

    constructor(repo:RepositorioCusto) {
        this.dadosArquivos = [];
        this.repo = repo;
    }

    salvarArquivosEmMemoria(dadosArquivos: Produto[]) {
        this.dadosArquivos = [];
        this.dadosArquivos = dadosArquivos;
        
    }

    async cruzarDados():Promise<LinhaTabelaDTO[]> {
        const linhas:LinhaTabelaDTO[] = [];
        if(this.dadosArquivos.length <= 0) {
            throw ClienteError.com(MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA);
        }
        for (const obj of this.dadosArquivos) {
            
            if(isShopee(obj)){
                const custo = await this.repo.buscarPorSKU(Number(obj.SKU),Plataforma.SHOPEE);
                if(!custo) throw new ClienteError("Custo não encontrado"); // trocar o tipo de erro depois
                linhas.push(this.cruzarShopee(obj,custo));
            }
            
        }

        return linhas;
    }



    private cruzarShopee(shopee:ProdutoShopee, custo:Custo):LinhaTabelaDTO {
        const {lucroLiquidoReal, margemReal, receitaLiquidaReal, taxasNestaVenda, diferencaVsIdeal, percentVsIdeal} = this.calcularShopee(shopee,custo);
        const linha:LinhaTabelaDTO = {
            anuncio:shopee.codigo,
            sku:String(shopee.SKU),
            dataVenda:shopee.dataVenda.toDateString(),
            custoUnitario:custo.custo.toString(),
            lucroLiquidoReal: {valor:lucroLiquidoReal.toString(), cor:calcularCorLucroLiquidoReal(lucroLiquidoReal)},
            margemReal:{valor:String(margemReal), cor:calcularCorMargemReal(margemReal)},
            precoIdealPromo:custo.precoIdeal.toString(),
            precoVendaReal:shopee.precoDeVendaShopee.toString(),
            receitaLiquidaReal:receitaLiquidaReal.toString(),
            statusTexto:getStatus(percentVsIdeal),
            taxasNestaVenda:taxasNestaVenda.toString(),
            diferencaVsIdeal:{valor:diferencaVsIdeal.toString(), cor:calcularCorDiferencaVsIdeal(diferencaVsIdeal)},
            percentVsIdeal:{valor:String(percentVsIdeal), cor:calcularCorPercentVsIdeal(percentVsIdeal)},
            produto:shopee.descricao,
        }
        return linha;
    }

    


    private calcularShopee(shopee:ProdutoShopee,custo:Custo): { 
        lucroLiquidoReal: Money, 
        margemReal: number,
        receitaLiquidaReal: Money , 
        taxasNestaVenda: Money, 
        diferencaVsIdeal: Money, 
        percentVsIdeal: number} {
            const taxasNestaVenda = calcularTaxasNestaVenda(shopee.comissaoShopee, shopee.taxaDeServicoShopee);// se nao me engano so tem duas taxas para a shopee, as outras terão apenas uma
            const lucroLiquidoReal = calcularLucroReal(custo.custo,shopee.precoDeVendaShopee,taxasNestaVenda);
            const margemReal = calcularMargemReal(custo.custo, shopee.precoDeVendaShopee, taxasNestaVenda);
            const receitaLiquidaReal = calcularReceita(shopee.precoDeVendaShopee, taxasNestaVenda);
            const diferencaVsIdeal = calcularDiferencaVsIdeal(shopee.precoDeVendaShopee, custo.precoIdeal);
            const percentVsIdeal = calcularPercentVsIdeal(shopee.precoDeVendaShopee, custo.precoIdeal);
            return { lucroLiquidoReal, margemReal, receitaLiquidaReal,taxasNestaVenda: taxasNestaVenda,diferencaVsIdeal,percentVsIdeal  };

    }
   
}