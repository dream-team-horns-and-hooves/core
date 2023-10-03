export namespace optimization {
    namespace splitChunks {
        let chunks: string;
    }
}
export namespace devServer {
    export let port: number;
    export { isDev as hot };
    export let open: boolean;
}
declare const plugins_1: (HTMLWebpackPlugin | CopyWebpackPlugin)[];
declare const isDev: boolean;
import HTMLWebpackPlugin = require("html-webpack-plugin");
import CopyWebpackPlugin = require("copy-webpack-plugin");
export declare let mode: string;
export declare namespace entry {
    let example: string;
}
export declare namespace output {
    let filename: string;
    let path: string;
    let clean: boolean;
}
export declare namespace resolve {
    let extensions: string[];
    let plugins: any[];
}
export declare let devtool: string;
export declare namespace module {
    let rules: {
        test: RegExp;
        exclude: RegExp;
        use: string;
    }[];
}
export { plugins };
