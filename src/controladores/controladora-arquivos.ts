import { MSG_CARREGADO_COM_SUCESSO, MSG_ERRO_PADRAO } from "../constantes/mensagens";
import { GestorArquivosMKT } from "../gestores/gestor-arquivos-mkt";
import { VisaoArquivosMKT } from '../visao/visao-arquivos-mkt';
import { GestorPlanilhaCusto } from '../gestores/gestor-planilha-custo';
import { ClienteError } from "../erros/cliente-error";
import { GestorDados } from "../gestores/gestor-dados";

export class ControladoraArquivos {
    private gestorArquivosMkt: GestorArquivosMKT;
    private gestorPlanilhaCusto: GestorPlanilhaCusto;
    private gestorDados: GestorDados;
    private visao: VisaoArquivosMKT;

    constructor(visao: VisaoArquivosMKT) {
        this.visao = visao;
        this.gestorArquivosMkt = new GestorArquivosMKT();
        this.gestorPlanilhaCusto = new GestorPlanilhaCusto();
        this.gestorDados = new GestorDados();
    }

    async lidaComPlanilhaCustos() {
        try {
        const dado = this.visao.pegarPlanilhaCustosEnviada();
        await this.gestorPlanilhaCusto.lidarComPlanilha(dado);
        this.visao.mostrarSucesso(MSG_CARREGADO_COM_SUCESSO);
        } catch (error) {
            if (error instanceof ClienteError) {
                this.visao.mostrarErro(error.erros.join('\n'))
                return;
            };
            if( error instanceof Error) this.visao.mostrarErro(MSG_ERRO_PADRAO);
        }
        
    }

    async processar() {
        try {
            const dados =  await this.gestorDados.cruzarDados();
            this.visao.mostrarDadosProcessados(dados);
            this.visao.mostrarSucesso(MSG_CARREGADO_COM_SUCESSO);
        } 
        catch (error) {
            if (error instanceof ClienteError) {
                this.visao.mostrarErro(error.erros.join('\n'))
                return;
            };{
            }
            if( error instanceof Error) this.visao.mostrarErro(MSG_ERRO_PADRAO);
        }
    }



    async lidaComArquivosMkt() {
        try {
            const arquivos = this.visao.pegaArquivosEnviados();
            const dados =  await this.gestorArquivosMkt.processarArquivos(arquivos);
            this.gestorDados.salvarArquivosEmMemoria(dados);
            this.visao.mostrarSucesso(MSG_CARREGADO_COM_SUCESSO);
        } 
        catch (error) {
            if (error instanceof ClienteError) {
                this.visao.mostrarErro(error.erros.join('\n'))
                return;
            };
            if( error instanceof Error) this.visao.mostrarErro(MSG_ERRO_PADRAO);
        }
    }
}