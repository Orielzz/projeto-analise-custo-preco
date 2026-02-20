export class ClienteError extends Error {
        erros:string[] = [];
    constructor(erros:string| string[]) {
       if (Array.isArray(erros)) {
            super(erros.join('\n'));
            this.erros = erros;
        } else {
            super(erros);
            this.erros = [erros];
        }
        this.name = "ClienteError";
    }

    static com(mensagens:string[] | string): ClienteError {
        return new ClienteError(mensagens);
    }
}