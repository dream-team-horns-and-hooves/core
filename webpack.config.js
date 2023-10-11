const webpack = require('webpack');
const path = require('path');
const TsconfigPathsPlugin = require('tsconfig-paths-webpack-plugin');

const HTMLWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');

const isDev = process.env.NODE_ENV !== 'production';
const isProd = !isDev;

const filename = (extension) => (isDev ? `[name].${extension}` : `[name].[hash].${extension}`);

const plugins = [
    new HTMLWebpackPlugin({
        template: path.resolve(__dirname, 'example', 'index.html'),
        minify: {
            collapseWhitespace: isProd,
        },
    }),
    new CopyWebpackPlugin({
        patterns: [
            {
                from: path.resolve(__dirname, 'example', 'style.css'),
                to: path.resolve(__dirname, 'example', 'build'),
            },
        ],
    }),
];

const optimization = {
    /** оптимизация загрузки модулей */
    splitChunks: {
        chunks: 'all',
    },
};

const devServer = {
    // static: path.resolve(__dirname, 'example'),
    port: 8080,
    hot: isDev,
    open: true,
};

if (isDev) {
    plugins.push(new webpack.HotModuleReplacementPlugin());
}

module.exports = {
    mode: 'development',
    entry: {
        example: path.resolve(__dirname, 'example', 'index.ts'),
    },
    output: {
        filename: filename('js'),
        path: path.resolve(__dirname, 'example', 'build'),
        clean: true,
    },
    resolve: {
        extensions: ['.ts', '.tsx', '.js'],
        plugins: [new TsconfigPathsPlugin()],
    },
    devtool: isDev ? 'source-map' : '',
    optimization,
    devServer,
    plugins,
    module: {
        rules: [
            {
                test: /\.ts/,
                exclude: /node_modules/,
                use: 'ts-loader',
            },
        ],
    },
};
