export let printWidth: number;
export let parser: string;
export let semi: boolean;
export let tabWidth: number;
export let singleQuote: boolean;
export let endOfLine: string;
export let overrides: ({
    files: string[];
    options: {
        parser: string;
        tabWidth: number;
        insertPragma?: undefined;
        quoteProps?: undefined;
        arrowParens?: undefined;
    };
} | {
    files: string[];
    options: {
        parser: string;
        insertPragma: boolean;
        quoteProps: string;
        arrowParens: string;
        tabWidth?: undefined;
    };
})[];
