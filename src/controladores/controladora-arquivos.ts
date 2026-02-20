import { MSG_CARREGADO_COM_SUCESSO, MSG_ERRO_NENHUM_ARQUIVO_SELECIONADO } from "../constantes/mensagens";
import { GestorArquivosMKT } from "../gestores/gestor-arquivos-mkt";
import { VisaoArquivosMKT } from '../visao/visao-arquivos-mkt';
import { GestorPlanilhaCusto } from '../gestores/gestor-planilha-custo';
import { ClienteError } from "../erros/cliente-error";

export class ControladoraArquivos {
    private gestorArquivosMkt: GestorArquivosMKT;
    private GestorPlanilhaCusto: GestorPlanilhaCusto;
    private visao: VisaoArquivosMKT;

    constructor(visao: VisaoArquivosMKT) {
        this.visao = visao;
        this.gestorArquivosMkt = new GestorArquivosMKT();
        this.GestorPlanilhaCusto = new GestorPlanilhaCusto();
    }

    async lidaComPlanilhaCustos() {
        const dado = this.visao.pegarPlanilhaCustosEnviada();
        if (!dado || dado.length === 0) {
            this.visao.mostrarErro(MSG_ERRO_NENHUM_ARQUIVO_SELECIONADO);
            return;
        }
        const dados = await this.GestorPlanilhaCusto.lidarComPlanilha(dado);
        this.visao.mostrarDadosProcessados(dados);

    }



    async lidaComArquivosMkt() {
        try {
            const arquivos = this.visao.pegaArquivosEnviados();
            const dados =  await this.gestorArquivosMkt.processarArquivos(arquivos);
            this.visao.mostrarDadosProcessados(dados);
            this.visao.mostrarSucesso(MSG_CARREGADO_COM_SUCESSO);
        } 
        catch (error) {
            if (error instanceof ClienteError) this.visao.mostrarErro(error.erros.join('\n'));{
            }
        }
    }
}