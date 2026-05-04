import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  // 开发服务器配置
  server: {
    port: 5173,              // 前端服务器端口
    host: '0.0.0.0',         // 允许外部访问
    open: true,              // 启动时自动打开浏览器
    // API 代理配置（解决跨域问题）
    proxy: {
      '/api': {
        target: 'http://localhost:8080',  // 后端服务器地址
        changeOrigin: true,                // 允许跨域
        // rewrite: (path) => path.replace(/^\/api/, '') // 如果需要重写路径，可启用此项
      }
    }
  },
  // 构建配置
  build: {
    outDir: 'dist',          // 输出目录
    assetsDir: 'assets',     // 静态资源目录
    sourcemap: false,        // 不生成 sourcemap（生产环境）
    // 分块策略
    rollupOptions: {
      output: {
        // 手动分块
        manualChunks: {
          'vue-vendor': ['vue', 'vue-router'],
          'element-plus': ['element-plus', '@element-plus/icons-vue'],
          'axios': ['axios']
        },
        // 静态资源分类
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: '[ext]/[name]-[hash].[ext]'
      }
    },
    // 分块大小警告限制
    chunkSizeWarningLimit: 1000
  },
  // 优化配置
  optimizeDeps: {
    include: ['vue', 'vue-router', 'axios', 'element-plus']
  }
})
