import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const reactPlugin = () => react({ exclude: [/\/node_modules\//, /\/src\/pdf\//, /\/src\/worker\//] });

export default defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: './index.html',
        app: './create.html',
        features: './features.html',
        faq: './faq.html',
      },
    },
  },
  plugins: [reactPlugin()],
  resolve: {
    tsconfigPaths: true,
  },
  worker: {
    format: 'es',
    plugins: () => [reactPlugin()],
  },
});
