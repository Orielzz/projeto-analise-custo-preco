import { MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA, MSG_ERRO_NENHUM_ARQUIVO_SELECIONADO } from "../constantes/mensagens";
import type { LinhaTabelaDTO } from "../DTO/dadosTabelaDTO";
import { ClienteError } from "../erros/cliente-error";
import type { Produto } from "../model/Produto";

export class GestorDados {
    private dadosArquivos:Produto[];

    constructor() {
        this.dadosArquivos = [];
    }

    salvarArquivosEmMemoria(dadosArquivos: Produto[]) {
        this.dadosArquivos = [];
        this.dadosArquivos = dadosArquivos;
    }

    // fazer funcoes que cruzem dados pra cada tipo de instancia de produto, assim como verificacao
    //retornar daqui amanha
    cruzarDados(custos:Custo):LinhaTabelaDTO[] {
        const linhas:LinhaTabelaDTO = [];
        if(this.dadosArquivos.length <= 0) {
            throw ClienteError.com(MSG_ERRO_NENHUM_ARQUIVO_EM_MEMORIA);
        }
        for (const obj of this.dadosArquivos) {
            const linha:LinhaTabelaDTO = {
                
            }
        }


        return linhas;
    }
}