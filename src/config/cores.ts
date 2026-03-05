export const cores =  {
    vermelho: "#ff0000", 
    vermelhoEscuro: "#c00", 
    bom: "rgb(7, 165, 7)",
    verdeEscuro: "#0c0",
    atencao: "#cea810",
    amareloEscuro: "rgba(194, 194, 46, 0.99)",
    laranja: "#ff7f00",
    azul: "#0000ff",
    azulEscuro: "#00c",
} as const;

export type Cor = typeof cores[keyof typeof cores];