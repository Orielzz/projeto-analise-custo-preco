import { Money } from "ts-money";
import {
  MSG_ERRO_CUSTO_NAO_ENCONTRADO,
  MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA,
} from "../constantes/mensagens";
import type { LinhaTabelaDTO } from "../DTO/dadosTabelaDTO";
import { ClienteError } from "../erros/cliente-error";
import type { Custo } from "../model/custo";
import type { Produto } from "../model/Produto";
import type { ProdutoShopee } from "../model/produto-shopee";
import type { RepositorioCusto } from "../repositorio/repositorio-custo";
import { isShopee } from "../utils/shopee-utils";
import {
  calcularCorDiferencaVsIdeal,
  calcularCorLucroLiquidoReal,
  calcularCorMargemReal,
  calcularCorPercentVsIdeal,
  calcularDiferencaVsIdeal,
  calcularLucroReal,
  calcularMargemReal,
  calcularPercentVsIdeal,
  calcularReceita,
  calcularTaxasNestaVenda,
  getStatus,
} from "../utils/dados-tabela";
import { Plataforma } from "../config/plataforma";
import { isML } from "../utils/ml-utils";
import type { ProdutoML } from "../model/produto-ML";
import { isShein } from "../utils/shein-utils";
import type { ProdutoShein } from "../model/produto-shein";

export class GestorDados {
  private dadosArquivos: Produto[];
  private repo: RepositorioCusto;

  constructor(repo: RepositorioCusto) {
    this.dadosArquivos = [];
    this.repo = repo;
  }

  salvarArquivosEmMemoria(dadosArquivos: Produto[]) {
    this.dadosArquivos = [];
    this.dadosArquivos = dadosArquivos;
  }

  async cruzarDados(): Promise<LinhaTabelaDTO[]> {
    const linhas: LinhaTabelaDTO[] = [];
    if (this.dadosArquivos.length <= 0) {
      throw ClienteError.com(MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA);
    }
    for (const obj of this.dadosArquivos) {
      if (isShopee(obj)) {
        const custo = await this.repo.buscarPorSKU(
          Number(obj.SKU),
          Plataforma.SHOPEE,
        );
        if (!custo) throw new ClienteError(MSG_ERRO_CUSTO_NAO_ENCONTRADO); // trocar o tipo de erro depois
        linhas.push(this.cruzarShopee(obj, custo));
      }
      if (isShein(obj)) {
        const custo = await this.repo.buscarPorSKU(
          Number(obj.SKU),
          Plataforma.SHEIN,
        );
        if (!custo) throw new ClienteError(MSG_ERRO_CUSTO_NAO_ENCONTRADO); // trocar o tipo de erro depois
        linhas.push(this.cruzarShein(obj, custo));
      }

      if (isML(obj)) {
        const custoClassico = await this.repo.buscarPorSKU(
          Number(obj.SKU),
          Plataforma.MERCADO_LIVRE_CLASSICO,
        );
        const custoPremium = await this.repo.buscarPorSKU(
          Number(obj.SKU),
          Plataforma.MERCADO_LIVRE_PREMIUM,
        );
        if (!custoClassico && !custoPremium)
          throw new ClienteError(MSG_ERRO_CUSTO_NAO_ENCONTRADO); // trocar o tipo de erro depois
        if (custoClassico) {
          linhas.push(this.cruzarML(obj, custoClassico));
          continue;
        }
        if (custoPremium) linhas.push(this.cruzarML(obj, custoPremium));
      }
    }

    return linhas;
  }

  private cruzarShein(shein: ProdutoShein, custo: Custo): LinhaTabelaDTO {
    const {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    } = this.calcularShein(shein, custo);
    const linha: LinhaTabelaDTO = {
      anuncio: shein.codigo,
      sku: String(shein.SKU),
      dataVenda: shein.dataVenda.toDateString(),
      custoUnitario: custo.custo.toString(),
      lucroLiquidoReal: {
        valor: lucroLiquidoReal.toString(),
        cor: calcularCorLucroLiquidoReal(lucroLiquidoReal),
      },
      margemReal: {
        valor: String(margemReal),
        cor: calcularCorMargemReal(margemReal),
      },
      precoIdealPromo: custo.precoIdeal.toString(),
      precoVendaReal: shein.precoDeVenda.toString(),
      receitaLiquidaReal: receitaLiquidaReal.toString(),
      statusTexto: getStatus(percentVsIdeal),
      taxasNestaVenda: taxasNestaVenda.toString(),
      diferencaVsIdeal: {
        valor: diferencaVsIdeal.toString(),
        cor: calcularCorDiferencaVsIdeal(diferencaVsIdeal),
      },
      percentVsIdeal: {
        valor: String(percentVsIdeal),
        cor: calcularCorPercentVsIdeal(percentVsIdeal),
      },
      produto: shein.descricao,
    };
    return linha;
  }

  private calcularShein(
    shein: ProdutoShein,
    custo: Custo,
  ): {
    lucroLiquidoReal: Money;
    margemReal: number;
    receitaLiquidaReal: Money;
    taxasNestaVenda: Money;
    diferencaVsIdeal: Money;
    percentVsIdeal: number;
  } {
    const taxasNestaVenda = shein.taxas;
    const lucroLiquidoReal = calcularLucroReal(
      custo.custo,
      shein.precoDeVenda,
      taxasNestaVenda,
    );
    const receitaLiquidaReal = shein.receitaEstimada;
    const margemReal = calcularMargemReal(
      custo.custo,
      shein.precoDeVenda,
      taxasNestaVenda,
    );
    const diferencaVsIdeal = calcularDiferencaVsIdeal(
      shein.precoDeVenda,
      custo.precoIdeal,
    );
    const percentVsIdeal = calcularPercentVsIdeal(
      custo.precoIdeal,
      shein.precoDeVenda,
    );
    return {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    };
  }

  private cruzarML(ml: ProdutoML, custo: Custo): LinhaTabelaDTO {
    const {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    } = this.calcularML(ml, custo);
    const linha: LinhaTabelaDTO = {
      anuncio: ml.codigo,
      sku: String(ml.SKU),
      dataVenda: ml.dataVenda.toDateString(),
      custoUnitario: custo.custo.toString(),
      lucroLiquidoReal: {
        valor: lucroLiquidoReal.toString(),
        cor: calcularCorLucroLiquidoReal(lucroLiquidoReal),
      },
      margemReal: {
        valor: String(margemReal),
        cor: calcularCorMargemReal(margemReal),
      },
      precoIdealPromo: custo.precoIdeal.toString(),
      precoVendaReal: ml.precoDeVendaML.toString(),
      receitaLiquidaReal: receitaLiquidaReal.toString(),
      statusTexto: getStatus(percentVsIdeal),
      taxasNestaVenda: taxasNestaVenda.toString(),
      diferencaVsIdeal: {
        valor: diferencaVsIdeal.toString(),
        cor: calcularCorDiferencaVsIdeal(diferencaVsIdeal),
      },
      percentVsIdeal: {
        valor: String(percentVsIdeal),
        cor: calcularCorPercentVsIdeal(percentVsIdeal),
      },
      produto: ml.descricao,
    };
    return linha;
  }

  private calcularML(
    ml: ProdutoML,
    custo: Custo,
  ): {
    lucroLiquidoReal: Money;
    margemReal: number;
    receitaLiquidaReal: Money;
    taxasNestaVenda: Money;
    diferencaVsIdeal: Money;
    percentVsIdeal: number;
  } {
    const taxasNestaVenda = calcularTaxasNestaVenda(
      ml.tarifa,
      Money.fromDecimal(0, "BRL"),
    ); // o ML tem apenas a tarifa, nao tem taxa de servico
    const lucroLiquidoReal = calcularLucroReal(
      custo.custo,
      ml.precoDeVendaML,
      taxasNestaVenda,
    );
    const margemReal = calcularMargemReal(
      custo.custo,
      ml.precoDeVendaML,
      taxasNestaVenda,
    );
    const receitaLiquidaReal = calcularReceita(
      ml.precoDeVendaML,
      taxasNestaVenda,
    );
    const diferencaVsIdeal = calcularDiferencaVsIdeal(
      ml.precoDeVendaML,
      custo.precoIdeal,
    );
    const percentVsIdeal = calcularPercentVsIdeal(
      ml.precoDeVendaML,
      custo.precoIdeal,
    );
    return {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda: taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    };
  }

  private cruzarShopee(shopee: ProdutoShopee, custo: Custo): LinhaTabelaDTO {
    const {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    } = this.calcularShopee(shopee, custo);
    const linha: LinhaTabelaDTO = {
      anuncio: shopee.codigo,
      sku: String(shopee.SKU),
      dataVenda: shopee.dataVenda.toDateString(),
      custoUnitario: custo.custo.toString(),
      lucroLiquidoReal: {
        valor: lucroLiquidoReal.toString(),
        cor: calcularCorLucroLiquidoReal(lucroLiquidoReal),
      },
      margemReal: {
        valor: String(margemReal),
        cor: calcularCorMargemReal(margemReal),
      },
      precoIdealPromo: custo.precoIdeal.toString(),
      precoVendaReal: shopee.precoDeVendaShopee.toString(),
      receitaLiquidaReal: receitaLiquidaReal.toString(),
      statusTexto: getStatus(percentVsIdeal),
      taxasNestaVenda: taxasNestaVenda.toString(),
      diferencaVsIdeal: {
        valor: diferencaVsIdeal.toString(),
        cor: calcularCorDiferencaVsIdeal(diferencaVsIdeal),
      },
      percentVsIdeal: {
        valor: String(percentVsIdeal),
        cor: calcularCorPercentVsIdeal(percentVsIdeal),
      },
      produto: shopee.descricao,
    };
    return linha;
  }
  private calcularShopee(
    shopee: ProdutoShopee,
    custo: Custo,
  ): {
    lucroLiquidoReal: Money;
    margemReal: number;
    receitaLiquidaReal: Money;
    taxasNestaVenda: Money;
    diferencaVsIdeal: Money;
    percentVsIdeal: number;
  } {
    const taxasNestaVenda = calcularTaxasNestaVenda(
      shopee.comissaoShopee,
      shopee.taxaDeServicoShopee,
    ); // se nao me engano so tem duas taxas para a shopee, as outras terão apenas uma
    const lucroLiquidoReal = calcularLucroReal(
      custo.custo,
      shopee.precoDeVendaShopee,
      taxasNestaVenda,
    );
    const margemReal = calcularMargemReal(
      custo.custo,
      shopee.precoDeVendaShopee,
      taxasNestaVenda,
    );
    const receitaLiquidaReal = calcularReceita(
      shopee.precoDeVendaShopee,
      taxasNestaVenda,
    );
    const diferencaVsIdeal = calcularDiferencaVsIdeal(
      shopee.precoDeVendaShopee,
      custo.precoIdeal,
    );
    const percentVsIdeal = calcularPercentVsIdeal(
      shopee.precoDeVendaShopee,
      custo.precoIdeal,
    );
    return {
      lucroLiquidoReal,
      margemReal,
      receitaLiquidaReal,
      taxasNestaVenda: taxasNestaVenda,
      diferencaVsIdeal,
      percentVsIdeal,
    };
  }
}
