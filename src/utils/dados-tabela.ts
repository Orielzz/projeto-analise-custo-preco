import { Money } from "ts-money";
import { CORRENCIA_MONETARIA_PADRAO, MARGEM_MINIMA_PADRAO_EM_PORCENTAGEM, MARGEM_MINIMA_PADRAO_EM_REAIS, UM_REAL } from "../constantes/variaveis";
import { cores, type Cor } from "../config/cores";
import { Status } from "../config/status";



const PERCENTUAL_MINIMO = 95;
const PERCENTUAL_MEIO = 100;
const PERCENTUAL_MAXIMO= 105;

 export function calcularLucroReal(custo:Money, precoDeVenda:Money,taxas:Money):Money {
        const valor = precoDeVenda.subtract(custo).subtract(taxas);
        return valor;
    }

/**
 * Calcula a porcentagem da margem real, ou seja, o quanto lucrou com a venda, em porcentagem
 * @param custo 
 * @param precoDeVenda 
 * @param taxas 
 * @returns 
 */
export function calcularMargemReal(custo:Money, precoDeVenda:Money, taxas:Money):number {
        const custoValor = custo.getAmount();
        const precoDeVendaValor = precoDeVenda.getAmount();
        const taxasValor = taxas.getAmount();
        const valor = (((precoDeVendaValor - custoValor - taxasValor) / precoDeVendaValor ) * 100).toFixed(2);
        return parseFloat(valor);
    }
    export function calcularReceita(precoDeVendaShopee:Money, taxas:Money):Money {
        const valor = precoDeVendaShopee.subtract(taxas);
        return valor;
    }
    export function calcularTaxasNestaVenda(comissao:Money, taxaDeServico:Money):Money {
        if (comissao.isNegative() && taxaDeServico.isNegative()) {
            comissao.multiply(-1);
            taxaDeServico.multiply(-1);
        }
        const valor = comissao.add(taxaDeServico)
        return valor;
    }

    export function calcularDiferencaVsIdeal(precoDeVenda:Money, precoIdeal:Money):Money {
        const valor = precoDeVenda.subtract(precoIdeal);
        return valor;
    }
    /**
     * Este método calcula quanto o valor vendido está em relação ao preço ideal
     * e retorna uma porcentagem
     * @param precoDeVenda 
     * @param precoIdeal 
     * @returns 
     */
    export function calcularPercentVsIdeal(precoDeVenda:Money, precoIdeal:Money):number {
        const venda = precoDeVenda.getAmount();
        const ideal = precoIdeal.getAmount();
        const valor = (venda / ideal * 100 ).toFixed(2);
        return parseFloat(valor);
    }

    export function calcularCorMargemReal(margemReal:number):Cor {
            const margemMinima = MARGEM_MINIMA_PADRAO_EM_PORCENTAGEM;
            const menoscinco = margemMinima - 0.5;
            const maiscinco = margemMinima + 0.5;
            if(margemReal < menoscinco) {
                return cores.vermelho;
            }
            if(margemReal >= menoscinco && margemReal <= maiscinco) {
                return cores.atencao;
            }
            return cores.bom;
        }


    export function  calcularCorLucroLiquidoReal(lucroLiquidoReal:Money):Cor {
            const margemMinima = new Money(MARGEM_MINIMA_PADRAO_EM_REAIS,CORRENCIA_MONETARIA_PADRAO);
            const menosum = margemMinima.subtract(new Money(UM_REAL,CORRENCIA_MONETARIA_PADRAO));
            const maisum = margemMinima.add(new Money(UM_REAL,CORRENCIA_MONETARIA_PADRAO));
            if(lucroLiquidoReal.lessThan(menosum)) {
                return cores.vermelho;
            }
            if(lucroLiquidoReal.greaterThan(menosum) && lucroLiquidoReal.lessThan(maisum)) {
                return cores.atencao;
            }
            return cores.bom;
        }

        /**
         * abaixo de 0 é vermelho restante é verde
         * @param diferencaVsIdeal 
         * @returns 
         */
    export function calcularCorDiferencaVsIdeal(diferencaVsIdeal:Money):Cor {
            if(diferencaVsIdeal.isNegative()) {
                return cores.vermelho;
            }
            return cores.bom;
        }
    export function calcularCorPercentVsIdeal(percentVsIdeal:number):Cor {
            if(percentVsIdeal < PERCENTUAL_MINIMO) {
                return cores.vermelho;
            }
            if(percentVsIdeal >= PERCENTUAL_MINIMO && percentVsIdeal < PERCENTUAL_MEIO) {
                return cores.atencao;
            }
            if(percentVsIdeal > PERCENTUAL_MAXIMO) {
                return cores.bom;
            }
            return cores.azulEscuro;
        }

    export function getStatus(percentVsIdeal:number):Status{
        if(percentVsIdeal < PERCENTUAL_MINIMO) {
                return Status.ABAIXO_DO_IDEAL_REVISAR
            }
            if(percentVsIdeal >= PERCENTUAL_MINIMO && percentVsIdeal < PERCENTUAL_MEIO) {
                return Status.ABAIXO_DO_IDEAL_ATENCAO
            }
            if(percentVsIdeal > PERCENTUAL_MAXIMO) {
                return Status.ACIMA_DO_IDEAL
            }
            return Status.IDEAL
    }