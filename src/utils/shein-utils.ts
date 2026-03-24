import { Money } from "ts-money";
import type { ProdutoShein } from "../model/produto-shein";
import {
  CORRENCIA_MONETARIA_PADRAO,
  SHEIN_CAMPO_CODIGO_PEDIDO,
  SHEIN_CAMPO_DATA,
  SHEIN_CAMPO_DESCRICAO,
  SHEIN_CAMPO_PRECO_VENDA,
  SHEIN_CAMPO_RECEITA_ESTIMADA,
  SHEIN_CAMPO_SKU,
  SHEIN_CAMPO_SKU_COMPLETO,
  SHEIN_CAMPO_STATUS,
} from "../constantes/variaveis";
import { MSG_ERRO_CONVERTER_DATA } from "../constantes/mensagens";

export function mapearProdutosShein(objetos: any[]): Array<ProdutoShein> {
  const produtosShein: ProdutoShein[] = objetos.map((objeto) => {
    const produtoShein: ProdutoShein = {
      codigo: objeto[SHEIN_CAMPO_CODIGO_PEDIDO],
      descricao: objeto[SHEIN_CAMPO_DESCRICAO],
      dataVenda: converterDataPTBR(objeto[SHEIN_CAMPO_DATA]),
      precoDeVenda: lidarComMoney(objeto[SHEIN_CAMPO_PRECO_VENDA]),
      skuCompleto: objeto[SHEIN_CAMPO_SKU_COMPLETO],
      receitaEstimada: lidarComMoney(objeto[SHEIN_CAMPO_RECEITA_ESTIMADA]),
      SKU: objeto[SHEIN_CAMPO_SKU],
      status: objeto[SHEIN_CAMPO_STATUS],
      taxas: lidarComMoney(objeto[SHEIN_CAMPO_PRECO_VENDA]).subtract(
        lidarComMoney(objeto[SHEIN_CAMPO_RECEITA_ESTIMADA]),
      ),
    };
    return produtoShein;
  });
  return filtrarProdutosShein(produtosShein);
}

export function isShein(obj: any): obj is ProdutoShein {
  return "receitaEstimada" in obj;
}

function filtrarProdutosShein(produtos: ProdutoShein[]): Array<ProdutoShein> {
  return produtos.filter(
    (produto) => produto.status !== "Reembolsado por cliente",
  );
}

/** depois transformar em funcoes gerais e genericas */

function lidarComMoney(valor: string): Money {
  const money = Money.fromDecimal(Number(valor), CORRENCIA_MONETARIA_PADRAO);
  return money;
}

function converterDataPTBR(dataString: string): Date {
  const meses: Record<string, number> = {
    jan: 0,
    fev: 1,
    mar: 2,
    marco: 2,
    abr: 3,
    mai: 4,
    jun: 5,
    jul: 6,
    ago: 7,
    set: 8,
    out: 9,
    nov: 10,
    dez: 11,
  };

  const partes = dataString
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(",", " ")
    .replace("hs", "")
    .trim()
    .split(/\s+/)
    .filter((parte) => parte !== "de");

  const [diaTexto, mesTexto, anoTexto, horarioTexto = "00:00"] = partes;
  const dia = parseInt(diaTexto, 10);
  const mesNormalizado = mesTexto.replace(/[^a-z]/g, "");
  const mes = meses[mesNormalizado.slice(0, 3)] ?? meses[mesNormalizado];
  const ano = parseInt(anoTexto, 10);
  const [hora, minuto] = horarioTexto.split(":").map(Number);

  if (
    Number.isNaN(dia) ||
    mes === undefined ||
    Number.isNaN(ano) ||
    Number.isNaN(hora) ||
    Number.isNaN(minuto)
  ) {
    throw new Error(MSG_ERRO_CONVERTER_DATA);
  }

  const data = new Date(ano, mes, dia, hora, minuto);
  return data;
}
