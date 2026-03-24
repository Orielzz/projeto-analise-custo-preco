import { read, utils } from "xlsx";
import type { Produto } from "../model/Produto";
import slugify from "@sindresorhus/slugify";
import { mapearProdutosShopee } from "../utils/shopee-utils";
import type { ProdutoShopee } from "../model/produto-shopee";
import type { ProdutoML } from "../model/produto-ML";
import { mapearProdutosLimposML } from "../utils/ml-utils";
import type { ProdutoTTK } from "../model/produto-TTK";
import { mapearProdutosTTK } from "../utils/ttk-utils";
import { ClienteError } from "../erros/cliente-error";
import {
  MSG_ERRO_ARQUIVO_NAO_COMPATIVEL,
  MSG_ERRO_NENHUM_ARQUIVO_SELECIONADO,
} from "../constantes/mensagens";
import type { ProdutoShein } from "../model/produto-shein";
import { mapearProdutosShein } from "../utils/shein-utils";

export class GestorArquivosMKT {
  async processarArquivos(arquivos: FileList | null): Promise<Array<Produto>> {
    const resultados: Array<Produto> = [];
    if (!arquivos) throw ClienteError.com(MSG_ERRO_NENHUM_ARQUIVO_SELECIONADO);
    for (const a of arquivos) {
      if (this.analisaNomesDosArquivos(a.name, ["shopee", "shp"])) {
        const shopee = await this.processarArquivoShopee(a);
        resultados.push(...shopee);
      }
      if (
        this.analisaNomesDosArquivos(a.name, [
          "mercado livre",
          "ml",
          "mercadolivre",
        ])
      ) {
        const mercadoLivre = await this.processarArquivoMercadoLivre(a);
        resultados.push(...mercadoLivre);
      }
      if (this.analisaNomesDosArquivos(a.name, ["ttk", "tiktok"])) {
        const tikTok = await this.processarArquivoTikTok(a);
        resultados.push(...tikTok);
      }
      if (this.analisaNomesDosArquivos(a.name, ["shein"])) {
        const shein = await this.processarArquivoShein(a);
        resultados.push(...shein);
      }
      if (resultados.length === 0) {
        throw ClienteError.com(MSG_ERRO_ARQUIVO_NAO_COMPATIVEL);
      }
    }
    return resultados;
  }

  private async processarArquivoMercadoLivre(
    a: File,
  ): Promise<Array<ProdutoML>> {
    const arrayBuffer = await a.arrayBuffer();
    const arquivo = read(arrayBuffer);
    const primeiraSheet = arquivo.Sheets[arquivo.SheetNames[0]];
    const x = utils.sheet_to_json(primeiraSheet, { header: 5, range: 5 });
    const produtosML = mapearProdutosLimposML(x);
    return produtosML;
  }

  private async processarArquivoShein(a: File): Promise<Array<ProdutoShein>> {
    const arrayBuffer = await a.arrayBuffer();
    const arquivo = read(arrayBuffer);
    const primeiraSheet = arquivo.Sheets[arquivo.SheetNames[0]];
    const rows = utils.sheet_to_json(primeiraSheet, {
      header: 1,
      raw: true,
      range: 1,
    });
    const header = rows[0] as string[];
    const headerSlugificado = header.map((h) => slugify(h));
    const dados = utils.sheet_to_json(primeiraSheet, {
      header: headerSlugificado,
      range: 2,
    });
    const produtosShein = mapearProdutosShein(dados);
    return produtosShein;
  }

  private async processarArquivoTikTok(a: File): Promise<Array<ProdutoTTK>> {
    const arrayBuffer = await a.arrayBuffer();
    const arquivo = read(arrayBuffer);
    const primeiraSheet = arquivo.Sheets[arquivo.SheetNames[0]];
    const header = utils.sheet_to_json(primeiraSheet, {
      header: 1,
      range: 0,
      raw: true,
    })[0] as string[];
    const x = utils.sheet_to_json(primeiraSheet, { header, range: 2 });
    const produtosTTK = mapearProdutosTTK(x);
    return produtosTTK;
  }

  private async processarArquivoShopee(a: File): Promise<Array<ProdutoShopee>> {
    const arrayBuffer = await a.arrayBuffer();
    const arquivo = read(arrayBuffer);
    const primeiraSheet = arquivo.Sheets[arquivo.SheetNames[0]];
    const header = utils.sheet_to_json(primeiraSheet, {
      header: 1,
      range: 0,
      raw: true,
    })[0] as string[];
    const headerSlugificado = header.map((h) => slugify(h));
    const x = utils.sheet_to_json(primeiraSheet, {
      header: headerSlugificado,
      range: 1,
    });
    const produtosShopee = mapearProdutosShopee(x);
    return produtosShopee;
  }

  private analisaNomesDosArquivos(nome: string, prefixo: string[]): boolean {
    const nomeMinusculo = nome.toLocaleLowerCase();
    return prefixo.some((p) => nomeMinusculo.includes(p));
  }
}
