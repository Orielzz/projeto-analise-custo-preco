export const Status = {
    ACIMA_DO_IDEAL: 'Produto Vendido acima do preço ideal',
    ABAIXO_DO_IDEAL_ATENCAO: '(Atenção) Produto Vendido abaixo do preço ideal entre 90 e 99%',
    ABAIXO_DO_IDEAL_REVISAR:'Revisar Preço, vendido abaixo de 90%',
    IDEAL: 'Produto Vendido no preço ideal'
}


export type Status = typeof Status[keyof typeof Status];