// datatable.ts
import DataTable from 'datatables.net-bs5';
import 'datatables.net-buttons-bs5';

// módulos de exportação (ESM)
import 'datatables.net-buttons/js/buttons.html5.mjs';
import 'datatables.net-buttons/js/buttons.print.mjs';

import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import JSZip from 'jszip';

(pdfMake as any).vfs = pdfFonts;

// registra libs nos buttons
// @ts-ignore
(DataTable as any).Buttons.jszip(JSZip);
// @ts-ignore
(DataTable as any).Buttons.pdfMake(pdfMake);

export default DataTable ;
