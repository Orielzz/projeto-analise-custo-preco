import { SELETOR_INPUT_ARQUIVOS_MKT, SELETOR_INPUT_PLANILHA_PRECOS } from "../constantes/seletores";
import { ControladoraArquivos } from "../controladores/controladora-arquivos";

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

    pegaArquivosEnviados():FileList|null{
        const input = document.getElementById(SELETOR_INPUT_ARQUIVOS_MKT) as HTMLInputElement;
        return input.files;
    }

    mostrarErro(mensagem: string) {
        alert(mensagem);
    }
    mostrarSucesso(mensagem: string) {
        alert(mensagem);
    }

    mostrarDadosProcessados(dados: any) {
        console.table("Dados processados:", dados);
    }
    pegarPlanilhaCustosEnviada(): FileList| null {
        const input = document.getElementById(SELETOR_INPUT_PLANILHA_PRECOS) as HTMLInputElement;
        return input.files;
    }
}