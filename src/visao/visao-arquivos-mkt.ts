import { Toast } from "bootstrap";
import { SELETOR_BOTAO_PROCESSAR, SELETOR_INPUT_ARQUIVOS_MKT, SELETOR_INPUT_PLANILHA_PRECOS, SELETOR_MENSAGEM_ERRO, SELETOR_MENSAGEM_SUCESSO, SELETOR_TOAST_ERRO, SELETOR_TOAST_SUCESSO } from "../constantes/seletores";
import { ControladoraArquivos } from "../controladores/controladora-arquivos";
import { TEMPO_FADEOUT_TOAST_ERRO, TEMPO_FADEOUT_TOAST_SUCESSO } from "../constantes/variaveis";

export class VisaoArquivosMKT {
    private controladora: ControladoraArquivos


    constructor() {
        this.controladora = new ControladoraArquivos(this);
    }

    iniciar(){
        this.registrarEventoLoad()
    }

    private registrarEventoLoad() {
        document.addEventListener('DOMContentLoaded', () => {
            this.registrarEventoAlteracaoArquivosMkt();
            this.registrarEventoAlteracaoPlanilhaPrecos();
            this.registrarEventoClickBotaoProcessar();
        });
    }
    private registrarEventoAlteracaoArquivosMkt() {
         const mktFilesInput = document.getElementById('mktFiles') as HTMLInputElement;
         mktFilesInput.addEventListener('change', this.controladora.lidaComArquivosMkt.bind(this.controladora));
    }
    private registrarEventoAlteracaoPlanilhaPrecos() {
        const custosFileInput = document.getElementById(SELETOR_INPUT_PLANILHA_PRECOS) as HTMLInputElement;
        custosFileInput.addEventListener('change', this.controladora.lidaComPlanilhaCustos.bind(this.controladora));
    }
    private registrarEventoClickBotaoProcessar() {
        const botaoProcessar = document.getElementById(SELETOR_BOTAO_PROCESSAR) as HTMLButtonElement;
        botaoProcessar.addEventListener('click', this.controladora.processar.bind(this.controladora));
    }

    pegaArquivosEnviados():FileList|null{
        const input = document.getElementById(SELETOR_INPUT_ARQUIVOS_MKT) as HTMLInputElement;
        return input.files;
    }

    mostrarErro(mensagem: string) {
        const toastEl = document.getElementById(SELETOR_TOAST_ERRO) as HTMLElement;
        const messageEl = document.getElementById(SELETOR_MENSAGEM_ERRO) as HTMLElement;
        if (toastEl && messageEl) {
            messageEl.textContent = mensagem;
            const toast = new Toast(toastEl, { delay: TEMPO_FADEOUT_TOAST_ERRO }); 
            toast.show();
  }
    }
    mostrarSucesso(mensagem: string) {
        const toastElemento = document.getElementById(SELETOR_TOAST_SUCESSO) as HTMLElement;
        const msgElemento = document.getElementById(SELETOR_MENSAGEM_SUCESSO) as HTMLElement;
        if (toastElemento && msgElemento) {
            msgElemento.textContent = mensagem;
            const toast = new Toast(toastElemento, { delay: TEMPO_FADEOUT_TOAST_SUCESSO });
            toast.show();
        }
    }

    mostrarDadosProcessados(dados: any) {
        console.table("Dados processados:", dados);
    }
    pegarPlanilhaCustosEnviada(): FileList| null {
        const input = document.getElementById(SELETOR_INPUT_PLANILHA_PRECOS) as HTMLInputElement;
        return input.files;
    }
}