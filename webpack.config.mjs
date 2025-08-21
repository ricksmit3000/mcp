import path from 'path';
import webpack from 'webpack';
import nodeExternals from 'webpack-node-externals';
import dotenv from 'dotenv';

const util = {
    env: dotenv.config(),
    isProduction: process.env.NODE_ENV === 'production',
  },
  __dirname = path.resolve();

export default {
  mode: util.isProduction ? 'production' : 'development',
  devtool: util.isProduction ? false : 'inline-source-map',
  entry: './src/index.ts',
  output: {
    filename: 'index.cjs',
    path: path.resolve(__dirname, 'dist'),
  },
  plugins: [],
  externals: [
    nodeExternals({
      allowlist: ['webpack/hot/poll?100', /^@chargetrip/],
      modulesFromFile: true,
      additionalModuleDirs: [path.join(__dirname, '..', 'node_modules')],
    }),
  ],
  externalsPresets: { node: true },
  module: {
    rules: [
      {
        test: /\.ts$/,
        use: 'ts-loader',
        exclude: /node_modules/,
      },
      {
        test: /\.js$/,
        include: [path.resolve(__dirname, 'src')],
        loader: 'babel-loader',
        options: {
          presets: [
            [
              '@babel/preset-env',
              {
                modules: false,
              },
            ],
          ],
        },
      },
    ],
  },
  resolve: {
    extensions: ['.ts', '.js'],
    alias: {},
    fallback: {
      crypto: false,
      util: false,
      buffer: false,
      path: false,
    },
  },
  watchOptions: {
    ignored: /node_modules/,
    aggregateTimeout: 800,
    poll: 1000,
  },
  performance: {
    hints: false,
    maxEntrypointSize: 512000,
    maxAssetSize: 512000,
  },
};
