import { Toast } from "bootstrap";
import  { type Api } from "datatables.net-bs5";
import DataTable from "../config/config-data-table"
import pdfmake, { type TableCell } from 'pdfmake';
import { SELETOR_BOTAO_PROCESSAR, SELETOR_DIV_TABELA, SELETOR_INPUT_ARQUIVOS_MKT, SELETOR_INPUT_PLANILHA_PRECOS, SELETOR_MENSAGEM_ERRO, SELETOR_MENSAGEM_SUCESSO, SELETOR_TABELA_DADOS, SELETOR_TOAST_ERRO, SELETOR_TOAST_SUCESSO } from "../constantes/seletores";
import { ControladoraArquivos } from "../controladores/controladora-arquivos";
import { TEMPO_FADEOUT_TOAST_ERRO, TEMPO_FADEOUT_TOAST_SUCESSO } from "../constantes/variaveis";
import type { LinhaTabelaDTO } from "../DTO/dadosTabelaDTO";

export class VisaoArquivosMKT {
    private controladora: ControladoraArquivos
    private tabela?: Api
    
    private arroz ='se o chat fazer errado so voltar aki' 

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


    montarTabela(linhas: LinhaTabelaDTO[]): void {
        this.toggleTabela(linhas.length > 0);
        
        if (linhas.length === 0) return;

        if (this.tabela) {
            this.tabela.destroy();
            this.tabela = undefined;
        }

        this.tabela = new DataTable(`#${SELETOR_TABELA_DADOS}`, {
            data: linhas,
            paging: true,
            pageLength: 25,
            searching: true,
            ordering: true,
            order: [[8, 'asc']],
            layout: {
                topStart:  {
                    buttons: [{ extend: 'pdfHtml5',
                    text: 'Exportar PDF',
                    title: 'Análise de Preços',
                    orientation: 'landscape',
                    pageSize: 'A4',
                    exportOptions: {
                        columns: ':visible'       // só colunas visíveis
                    },
                    customize: this.customizarPdfEstilizado.bind(this)
                    }, 'colvis']
                }
            },
            responsive: true,
            autoWidth: false,
            scrollX: true,
            scrollCollapse: true,
            columns: [
                { data: 'dataVenda', title: 'Data da Venda', render: this.renderData.bind(this) },
                { data: 'anuncio', title: '# da Venda' },
                { data: 'sku', title: 'SKU' },
                { data: 'produto', title: 'Produto' , visible: false},
                { data: 'precoVendaReal', title: 'Preço Venda Real', render: this.renderValoresMonetarios.bind(this) },
                { data: 'taxasNestaVenda', title: 'Taxas', render: this.renderValoresMonetarios.bind(this) },
                { data: 'receitaLiquidaReal', title: 'Receita Líquida', render: this.renderValoresMonetarios.bind(this) },
                { data: 'precoIdealPromo', title: 'Preço Ideal Promo', render: this.renderValoresMonetarios.bind(this) },
                { data: 'diferencaVsIdeal', title: 'Diferença', render: (data: any) => this.renderValorComCor(data) },
                { data: 'percentVsIdeal', title: '% vs Ideal', render: (data: any) => this.renderValorComCorPorcentagem(data)  },
                { data: 'custoUnitario', title: 'Custo', render: this.renderValoresMonetarios.bind(this) },
                { data: 'lucroLiquidoReal', title: 'Lucro Líquido', render: (data: any) => this.renderValorComCor(data) },
                { data: 'margemReal', title: 'Margem Real', render: (data: any) => this.renderValorComCorPorcentagem(data) },
                { data: 'statusTexto', title: 'Status', render: this.renderBadgeStatus.bind(this) }
            ]
        });
    }

    /**
     * Função simplificada para estilizar o PDF - apenas visual
     */
    private customizarPdfEstilizado(doc: any): void {
        // Configurações da página
        doc.pageMargins = [20, 60, 20, 40];
        doc.defaultStyle = {
            fontSize: 9,
            font: 'Roboto'
        };

        // Cabeçalho profissional
        const cabecalho = {
            stack: [
                {
                    text: 'Relatório de Análise de Preços',
                    style: 'tituloPrincipal',
                    margin: [0, 0, 0, 5]
                },
                {
                    text: `Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
                    style: 'subtitulo',
                    alignment: 'center'
                }
            ],
            margin: [0, 0, 0, 15]
        };

        if (!doc.content) doc.content = [];
        doc.content.unshift(cabecalho);

        // Estiliza a tabela
        if (doc.content.length >= 2) {
            const tabela = doc.content[1];
            if (tabela && tabela.table && tabela.table.body) {
                const body = tabela.table.body;
                const numCols = body[0].length;

                // Cabeçalho da tabela
                body[0].forEach((cell: any) => {
                    if (typeof cell === 'object' && cell !== null) {
                        cell.fillColor = '#0d6efd'; // azul bootstrap
                        cell.color = 'white';
                        cell.bold = true;
                        cell.alignment = 'center';
                        cell.fontSize = 10;
                        cell.margin = [5, 5, 5, 5];
                    }
                });

                // Linhas de dados
                body.slice(1).forEach((linha: any[], index: number) => {
                    // Aplica cores do back-end
                    this.aplicarCoresBackEnd(linha[8]); // Diferença
                    this.aplicarCoresBackEnd(linha[9]); // % vs Ideal
                    this.aplicarCoresBackEnd(linha[11]); // Lucro Líquido
                    this.aplicarCoresBackEnd(linha[12]); // Margem Real
                    this.aplicarCoresBackEnd(linha[13]); // Status

                    // Linhas alternadas
                    if (index % 2 === 0) {
                        linha.forEach((cell: any) => {
                            if (typeof cell === 'object' && cell !== null) {
                                cell.fillColor = '#f8f9fa';
                            }
                        });
                    }
                });

                // Largura das colunas
                tabela.table.widths = Array(numCols).fill('*');
            }
        }

        // Rodapé
        doc.footer = (page: number, pageCount: number) => ({
            columns: [
                { 
                    text: 'Sistema de Análise de Preços', 
                    alignment: 'left', 
                    fontSize: 8,
                    margin: [20, 5, 0, 0]
                },
                { 
                    text: `Página ${page} de ${pageCount}`, 
                    alignment: 'right', 
                    fontSize: 8,
                    margin: [0, 5, 20, 0]
                }
            ]
        });

        // Estilos avançados
        if (!doc.styles) doc.styles = {};

        doc.styles = {
            ...doc.styles,
            tituloPrincipal: {
                fontSize: 16,
                bold: true,
                color: '#0d6efd',
                alignment: 'center'
            },
            subtitulo: {
                fontSize: 10,
                color: '#666',
                alignment: 'center'
            },
            tabelaHeader: {
                bold: true,
                fontSize: 10,
                color: 'white',
                fillColor: '#0d6efd',
                alignment: 'center'
            },
            tabelaCell: {
                fontSize: 9,
                margin: [5, 3, 5, 3]
            }
        };
    }

    private aplicarCoresBackEnd(celula: any): void {
        if (typeof celula === 'object' && celula.text) {
            const styleMatch = celula.text.match(/color:\s*([^;]+);?/);
            
            if (styleMatch) {
                const corExtraida = styleMatch[1].trim();
                celula.fillColor = corExtraida;
                celula.color = 'white';
                celula.bold = true;
            }
        }
    }

    private renderData(data: string): string {
        const date = new Date(data);
        const dia = String(date.getDate()).padStart(2, '0');
        const mes = String(date.getMonth() + 1).padStart(2, '0');
        const ano = date.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }

    private renderValoresMonetarios(data: string): string {
        return `<span class="text-monospace">R$ ${data}</span>`;
    }

    private renderValorComCor(data: any): string {
        if (!data || typeof data !== 'object') return '';
        
        const valor = data.valor || '';
        const cor = data.cor || '#000';
        
        return `<span style="color: ${cor}; font-weight: bold;">R$ ${valor}</span>`;
    }

      private renderValorComCorPorcentagem(data: any): string {
        if (!data || typeof data !== 'object') return '';
        
        const valor = data.valor || '';
        const cor = data.cor || '#000';
        
        return `<span style="color: ${cor}; font-weight: bold;">${valor} %</span>`;
    }

    private renderBadgeStatus(status: string): string {
        const classesBadge: Record<string, string> = {
            'Ótimo': 'bg-success',
            'Bom': 'bg-info',
            'Atenção': 'bg-warning text-dark',
            'Crítico': 'bg-danger'
        };
        const classe = classesBadge[status] || 'bg-secondary';
        return `<span class="badge ${classe}" style="font-weight: bold;">${status}</span>`;
    }

    private toggleTabela(deveMostrar: boolean): void {
        const div = document.getElementById(SELETOR_DIV_TABELA) as HTMLDivElement;
        div.hidden = !deveMostrar;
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
        // console.table("Dados processados:", dados);
    }
    pegarPlanilhaCustosEnviada(): FileList| null {
        const input = document.getElementById(SELETOR_INPUT_PLANILHA_PRECOS) as HTMLInputElement;
        return input.files;
    }
}