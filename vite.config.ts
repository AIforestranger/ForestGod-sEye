import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { spawn } from 'child_process';

const startServerPlugin = () => {
  let serverProcess: any;
  return {
    name: 'start-node-server',
    configureServer() {
      // Start the node server locally when vite starts
      serverProcess = spawn('node', ['server.js'], { stdio: 'inherit', shell: true });
    },
    closeBundle() {
      if (serverProcess) {
        serverProcess.kill();
      }
    }
  };
};

export default defineConfig({
  plugins: [react(), startServerPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    host: true,
    allowedHosts: true,
  }
});