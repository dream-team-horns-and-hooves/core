module.exports = {
    printWidth: 120,
    parser: 'babel',
    semi: true,
    tabWidth: 4,
    singleQuote: true,
    endOfLine: 'auto',
    overrides: [
        {
            files: ['package.json', 'tsconfig.json'],
            options: {
                parser: 'json',
                tabWidth: 4,
            },
        },
        {
            files: ['*.ts', '*.tsx'],
            options: {
                parser: 'typescript',
                insertPragma: false,
                quoteProps: 'consistent',
                arrowParens: 'avoid',
            },
        },
    ],
};
