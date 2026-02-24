export const cores =  {
    vermelho: "#ff0000", 
    vermelhoEscuro: "#c00", 
    verde: "#00ff00",
    verdeEscuro: "#0c0",
    amarelo: "#ffff00",
    amareloEscuro: "#ff0",
    laranja: "#ff7f00",
} as const;

export type Cor = typeof cores[keyof typeof cores];