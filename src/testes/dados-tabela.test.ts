import {expect,it, describe} from 'vitest';
import { CORRENCIA_MONETARIA_PADRAO } from '../constantes/variaveis';
import { Money } from 'ts-money';
import { calcularCorLucroLiquidoReal, calcularCorMargemReal, calcularCorPercentVsIdeal, calcularDiferencaVsIdeal, calcularLucroReal, calcularMargemReal, calcularPercentVsIdeal, calcularReceita, calcularTaxasNestaVenda, getStatus } from '../utils/dados-tabela';
import { cores } from '../config/cores';
import { Status } from '../config/status';



const precoCem = new Money(100, CORRENCIA_MONETARIA_PADRAO);
const precoCinquenta = new Money(50, CORRENCIA_MONETARIA_PADRAO);
const DUZENTOS = 200;
const CINQUENTA = 50;
const CEM = 100;
const CINQUENTA_MENOS_CEM = -50;
const ZERO = 0;
const QUARENTA = 40;
const VINTE = 20;

const CUSTO = new Money(50, CORRENCIA_MONETARIA_PADRAO);
const PRECO_DE_VENDA_CEM = new Money(100, CORRENCIA_MONETARIA_PADRAO);
const TAXAS_DEZ = new Money(10, CORRENCIA_MONETARIA_PADRAO);
const TAXAS_ALTAS_SESSENTA = new Money(60, CORRENCIA_MONETARIA_PADRAO);
const TAXAS_ALTAS_CEM = new Money(100, CORRENCIA_MONETARIA_PADRAO);
const RESULTADO_ESPERADO_TAXAS_ALTAS = -10;


const MARGEM_VERDE = 21;
const MARGEM_AMARELA = 20.5;
const MARGEM_VERMELHA = 19.4;
const PERCENT_VERMELHO = 94;        
const PERCENT_AMARELO = 96;     
const PERCENT_CIANO_START = 100;
const PERCENT_CIANO_END = 105;
const PERCENT_GREEN = 106;      // above 105
const LUCRO_VERDE = new Money(900,CORRENCIA_MONETARIA_PADRAO);
const LUCRO_AMARELA = new Money(750,CORRENCIA_MONETARIA_PADRAO);
const LUCRO_VERMELHA = new Money(650,CORRENCIA_MONETARIA_PADRAO);

describe('Dados Tabela', () => {

    /**
     * Testes para o metodo calcularPercentVsIdeal
     */
    describe('calcularPercentVsIdeal', () => {
        it('deve calcular corretamente o percent vs ideal para valores maiores que o ideal', () => {
        const percentVsIdeal = calcularPercentVsIdeal(precoCem, precoCinquenta);
        expect(percentVsIdeal).toBe(DUZENTOS);
    })
    it('deve calcular corretamente o percent vs ideal para valores menores que o ideal', () => {
        const percentVsIdeal = calcularPercentVsIdeal(precoCinquenta, precoCem);
        expect(percentVsIdeal).toBe(CINQUENTA);
    })
    it('deve calcular corretamente o percent vs ideal para valores iguais ao ideal', () => {
        const percentVsIdeal = calcularPercentVsIdeal(precoCinquenta, precoCinquenta);
        expect(percentVsIdeal).toBe(CEM);
    })
    })

    describe("calcularDiferencaVsIdeal", () => {
        it("deve calcular corretamente a diferenca para valores maiores que o ideal", () => {
            const diferenca = calcularDiferencaVsIdeal(precoCinquenta, precoCem);
            expect(diferenca.getAmount()).toBe(CINQUENTA_MENOS_CEM);
        });
        it("deve calcular corretamente a diferenca para valores menores que o ideal", () => {
            const diferenca = calcularDiferencaVsIdeal(precoCem, precoCinquenta);
            expect(diferenca.getAmount()).toBe(CINQUENTA);
        });
        it("deve calcular corretamente a diferenca para valores iguais ao ideal", () => {
            const diferenca = calcularDiferencaVsIdeal(precoCinquenta, precoCinquenta);
            expect(diferenca.getAmount()).toBe(ZERO);
        });
    })

    describe("calcularMargemReal", () => {
        it("deve calcular corretamente a margem real para valores maiores que o ideal", () => {
            const margem = calcularMargemReal(CUSTO, PRECO_DE_VENDA_CEM,TAXAS_DEZ);
            expect(margem).toBe(QUARENTA);
        });
        it("deve calcular corretamente a margem real para valores menores que o ideal", () => {
            const margem = calcularMargemReal(CUSTO, PRECO_DE_VENDA_CEM, TAXAS_ALTAS_SESSENTA);
            expect(margem).toBe(RESULTADO_ESPERADO_TAXAS_ALTAS);
        });
        it("deve calcular corretamente a margem real para valores iguais ao ideal", () => {
            const margem = calcularMargemReal(precoCinquenta, PRECO_DE_VENDA_CEM, precoCinquenta);
            expect(margem).toBe(ZERO);
        });
    })
    

    describe ('calcularReceita' , () => {
        it("deve calcular corretamente a receita para valores maiores que o ideal", () => {
            const receita = calcularReceita(PRECO_DE_VENDA_CEM, TAXAS_ALTAS_SESSENTA);
            expect(receita.getAmount()).toBe(QUARENTA);
        });
        it("deve calcular corretamente a receita para valores menores que o ideal", () => {
            const receita = calcularReceita(precoCinquenta, TAXAS_ALTAS_SESSENTA);
            expect(receita.getAmount()).toBe(RESULTADO_ESPERADO_TAXAS_ALTAS);
        });
        it("deve calcular corretamente a receita para valores iguais ao ideal", () => {
            const receita = calcularReceita(PRECO_DE_VENDA_CEM, TAXAS_ALTAS_CEM);
            expect(receita.getAmount()).toBe(ZERO);
        });
    })

    describe('calcularTaxasNestaVenda', () => {
        it("deve calcular corretamente as taxas para valores maiores que o ideal", () => {
            const taxas = calcularTaxasNestaVenda(TAXAS_DEZ, TAXAS_DEZ);
            expect(taxas.getAmount()).toBe(VINTE);
        })
    })

    describe('calcularLucroReal', () => {
        it("deve calcular corretamente o lucro real para valores maiores que o ideal", () => {
            const lucro = calcularLucroReal(CUSTO, PRECO_DE_VENDA_CEM, TAXAS_DEZ);
            expect(lucro.getAmount()).toBe(QUARENTA);
        })
        it("deve calcular corretamente o lucro real para valores menores que o ideal", () => {
            const lucro = calcularLucroReal(CUSTO, PRECO_DE_VENDA_CEM, TAXAS_ALTAS_SESSENTA);
            expect(lucro.getAmount()).toBe(RESULTADO_ESPERADO_TAXAS_ALTAS);
        })
        it("deve calcular corretamente o lucro real para valores iguais ao ideal", () => {
            const lucro = calcularLucroReal(CUSTO, PRECO_DE_VENDA_CEM, precoCinquenta);
            expect(lucro.getAmount()).toBe(ZERO);
        })
    })

    describe("calcularCorMargemReal", () => {
        it("deve calcular corretamente a cor da margem real para valores maiores que o ideal", () => {
            const cor = calcularCorMargemReal(MARGEM_VERDE);
            expect(cor).toBe(cores.bom);
        })
        it("deve calcular corretamente a cor da margem real para valores dentro do ideal", () => {
            const cor = calcularCorMargemReal(MARGEM_AMARELA);
            expect(cor).toBe(cores.atencao);
        })
        it("deve calcular corretamente a cor da margem real para valores menores que o ideal", () => {
            const cor = calcularCorMargemReal(MARGEM_VERMELHA);
            expect(cor).toBe(cores.vermelho);
        })
    })


    describe('calculaCorLucroLiquidoReal', () => {
        it("deve calcular corretamente a cor verde do lucro liquido real para valores maiores que o ideal", () => {
            const cor = calcularCorLucroLiquidoReal(LUCRO_VERDE);
            expect(cor).toBe(cores.bom);
        })
        it("deve calcular corretamente a cor amarela do lucro liquido real para valores dentro do ideal", () => {
            const cor = calcularCorLucroLiquidoReal(LUCRO_AMARELA);
            expect(cor).toBe(cores.atencao);
        })
        it("deve calcular corretamente a cor vermelha do lucro liquido real para valores menores que o ideal", () => {
            const cor = calcularCorLucroLiquidoReal(LUCRO_VERMELHA);
            expect(cor).toBe(cores.vermelho);
        })
    })

    describe('calcularCorPercentVsIdeal', () => {
        it("deve retornar vermelho para percentual abaixo do mínimo", () => {
            const cor = calcularCorPercentVsIdeal(PERCENT_VERMELHO);
            expect(cor).toBe(cores.vermelho);
        })
        it("deve retornar amarelo para percentual entre mínimo e meio", () => {
            const cor = calcularCorPercentVsIdeal(PERCENT_AMARELO);
            expect(cor).toBe(cores.atencao);
        })
        it("deve retornar ciano para 100 e 105 (intervalo central)", () => {
            expect(calcularCorPercentVsIdeal(PERCENT_CIANO_START)).toBe(cores.azulEscuro);
            expect(calcularCorPercentVsIdeal(PERCENT_CIANO_END)).toBe(cores.azulEscuro);
        })
        it("deve retornar verde para percentual acima do máximo", () => {
            const cor = calcularCorPercentVsIdeal(PERCENT_GREEN);
            expect(cor).toBe(cores.bom);
        })
    })

    describe('getStatus', () => {
        it('deve indicar revisão quando percentual estiver abaixo do mínimo', () => {
            const status = getStatus(PERCENT_VERMELHO);
            expect(status).toBe(Status.ABAIXO_DO_IDEAL_REVISAR);
        });
        it('deve indicar atenção quando percentual estiver entre mínimo e meio', () => {
            const status = getStatus(PERCENT_AMARELO);
            expect(status).toBe(Status.ABAIXO_DO_IDEAL_ATENCAO);
        });
        it('deve retornar IDEAL para valores dentro do intervalo ideal (100 a 105)', () => {
            expect(getStatus(PERCENT_CIANO_START)).toBe(Status.IDEAL);
            expect(getStatus(PERCENT_CIANO_END)).toBe(Status.IDEAL);
        });
        it('deve indicar acima do ideal para valores maiores que o máximo', () => {
            const status = getStatus(PERCENT_GREEN);
            expect(status).toBe(Status.ACIMA_DO_IDEAL);
        });
    })



});