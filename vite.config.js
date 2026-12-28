import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SIGNATURE_B64, readSignature } from './src/signature.js';

// Stamps the maker's mark on everything a build produces, after minification so nothing strips it
function signatureStamp() {
  const stamp = `/*! ${readSignature()} | ${SIGNATURE_B64} */\n`;
  return {
    name: 'signature-stamp',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { name: 'author', content: readSignature() }, injectTo: 'head' },
      { tag: 'meta', attrs: { name: 'signature', content: SIGNATURE_B64 }, injectTo: 'head' },
    ],
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        Object.values(bundle).forEach((file) => {
          if (file.type === 'chunk') file.code = stamp + file.code;
          else if (file.fileName.endsWith('.css')) file.source = stamp + file.source;
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), signatureStamp()],
  server: {
    port: 5173,
    host: true,
  },
});
