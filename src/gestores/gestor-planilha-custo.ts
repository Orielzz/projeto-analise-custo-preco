import { read, utils } from "xlsx";
import type { Custo } from "../model/custo";
import { Money } from "ts-money";
import { CORRENCIA_MONETARIA_PADRAO, PLANILHA_CUSTO_CAMPO_CUSTO, PLANILHA_CUSTO_CAMPO_KIT2, PLANILHA_CUSTO_CAMPO_KIT3, PLANILHA_CUSTO_CAMPO_KIT4, PLANILHA_CUSTO_CAMPO_KIT5, PLANILHA_CUSTO_CAMPO_PLATAFORMA, PLANILHA_CUSTO_CAMPO_SKU, PLANILHA_CUSTO_CAMPO_TIPO_PRECO, TIPO_PRECO_CADASTRO } from "../constantes/variaveis";
import { Plataforma } from "../config/plataforma";
import db from "../config/config-bd";
import { MSG_ERRO_PLANILHA_CUSTO_VAZIA } from "../constantes/mensagens";
import { ClienteError } from "../erros/cliente-error";

export class GestorPlanilhaCusto {

    async salvarPlanilhaCustos(dados: Custo[]) {
        const custoTable = db.table<Custo>("custos");
        await custoTable.clear();
        await custoTable.bulkAdd(dados); 
    }

    async carregarPlanilhaCustos() {
        const custoTable = db.table<Custo>("custos");
        return await custoTable.toArray();
    }
    async lidarComPlanilha(a: FileList|null):Promise<void> {
        if (a && a.length > 0) {
                const arrayBuffer = await a.item(0)?.arrayBuffer();
                const arquivo = read(arrayBuffer);
                const primeiraSheet = arquivo.Sheets[arquivo.SheetNames[0]];
                const header = utils.sheet_to_json(primeiraSheet,{header:1,range:2})[0] as string[];
                const x = utils.sheet_to_json(primeiraSheet,{header,range:3});
                const xFiltrado = this.filtrarLinhas(x);
                const produtosCusto = this.mapearProdutosCusto(xFiltrado);
                this.validaItens(produtosCusto);
                await this.salvarPlanilhaCustos(produtosCusto);
                return 
        }else{
            throw ClienteError.com(MSG_ERRO_PLANILHA_CUSTO_VAZIA);
        }
    }


    private filtrarLinhas(objetos:any[]): any[] {
        const semLinhasSemRef = objetos.filter(objeto => objeto[PLANILHA_CUSTO_CAMPO_SKU] !== undefined && objeto[PLANILHA_CUSTO_CAMPO_SKU] !== '');
        const semLinhasDeMetaDados = semLinhasSemRef.filter(objeto => {
            return objeto[PLANILHA_CUSTO_CAMPO_SKU] !== PLANILHA_CUSTO_CAMPO_SKU
        })
        return semLinhasDeMetaDados;
    }

   

    private validaItens(objetos:Custo[]): void {
        const erros:string[] = [];
        if(!(objetos.length > 0)) {
                erros.push(MSG_ERRO_PLANILHA_CUSTO_VAZIA);  
            }
        if (erros.length > 0) {
            throw ClienteError.com(erros)
        }
        //no futuro fazer mais validações, que não sejam de modelo
        
    }


    private filtrarProdutos(produtos:Custo[]): Custo[] {
        const inutilizadas = [Plataforma.AMAZON, Plataforma.TEMU, Plataforma.MAGALU]
        const semPlataformasInutilizadas =  produtos.filter(p => 
                !inutilizadas.some(nome => 
                p.plataforma.includes(nome)
                )
            );
        const semPrecoCadastro = semPlataformasInutilizadas.filter(p => p.tipoPreco !== TIPO_PRECO_CADASTRO);
        return semPrecoCadastro;
    }

    private mapearProdutosCusto(objetos:any[]): Custo[] {
            const custos: Custo[] = objetos.map((objeto:any) => {
                const custo: Custo = {
                    custo: this.lidarComMoney(objeto[PLANILHA_CUSTO_CAMPO_CUSTO]),
                    sku: objeto[PLANILHA_CUSTO_CAMPO_SKU],
                    plataforma: objeto[PLANILHA_CUSTO_CAMPO_PLATAFORMA],
                    tipoPreco: objeto[PLANILHA_CUSTO_CAMPO_TIPO_PRECO],
                    kit2: this.lidarComMoneyKIT(objeto[PLANILHA_CUSTO_CAMPO_KIT2] || undefined),
                    kit3: this.lidarComMoneyKIT(objeto[PLANILHA_CUSTO_CAMPO_KIT3] || undefined),
                    kit4: this.lidarComMoneyKIT(objeto[PLANILHA_CUSTO_CAMPO_KIT4] || undefined),
                    kit5: this.lidarComMoneyKIT(objeto[PLANILHA_CUSTO_CAMPO_KIT5] || undefined)
                }
                return custo;
            });
            const filtrados = this.filtrarProdutos(custos);
            return filtrados
    }
    private lidarComMoneyKIT(valor:string): Money | undefined {
        const valorNumerico = Number(valor);
        if (Number.isNaN(valorNumerico)) {
            return undefined;
        }
        const valorDecimal = Number(valorNumerico.toFixed(2));
        return Money.fromDecimal(valorDecimal, CORRENCIA_MONETARIA_PADRAO);
    }
    private lidarComMoney(valor:string): Money {
        const valorNumerico = Number(valor);
        if (Number.isNaN(valorNumerico)) {
            return Money.fromDecimal(0, CORRENCIA_MONETARIA_PADRAO);
        }
        const valorDecimal = Number(valorNumerico.toFixed(2));
        return Money.fromDecimal(valorDecimal, CORRENCIA_MONETARIA_PADRAO);
    }
}