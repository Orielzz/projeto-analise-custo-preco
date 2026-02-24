
import { VisaoArquivosMKT } from "./visao/visao-arquivos-mkt";
import 'bootstrap/dist/css/bootstrap.min.css'
import 'datatables.net-bs5/css/dataTables.bootstrap5.min.css';  
import 'datatables.net-buttons-bs5'; 
import 'datatables.net-buttons/js/buttons.html5.min.js';  
import 'datatables.net-buttons/js/buttons.colVis.min.js';  


const visao = new VisaoArquivosMKT();
visao.iniciar();


