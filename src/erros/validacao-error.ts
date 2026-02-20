export class ValidacaoError extends Error {
    erros:string[] = [];
    constructor(erros:string| string[]) {
       if (Array.isArray(erros)) {
            super(erros.join('\n'));
            this.erros = erros;
        } else {
            super(erros);
            this.erros = [erros];
        }
        this.name = "ValidacaoError";
    }

    static com(mensagens:string[] | string): ValidacaoError {
        return new ValidacaoError(mensagens);
    }
}