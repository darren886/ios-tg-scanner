import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
    base: '/',
    plugins: [
        vue(),
        VitePWA({
            registerType: 'autoUpdate',
            injectRegister: 'auto',
            workbox: {
                maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            },
            manifest: {
                name: 'Scanner',
                short_name: 'Scanner',
                description: 'Scanner',
                theme_color: '#0f172a',
                background_color: '#0f172a',
                display: 'standalone',
                orientation: 'portrait',
                start_url: '/',
                icons: [
                    {
                        src: '/pwa-192x192.png',
                        sizes: '192x192',
                        type: 'image/png'
                    },
                    {
                        src: '/pwa-512x512.png',
                        sizes: '512x512',
                        type: 'image/png'
                    }
                ]
            }
        })
    ],
    resolve: {
        alias: {
            '@components': path.resolve(__dirname, 'src/components'),
            '@stores': path.resolve(__dirname, 'src/stores'),
            '@js': path.resolve(__dirname, 'src/js'),
        },
    },
    build: {
        rollupOptions: {
            input: {
                main: path.resolve(__dirname, 'index.html'),
            },
        },
    },
    server: {
        host: '0.0.0.0',
        proxy: {

            // '/access': 'https://uat.fitsapp.me',
            // '/indexdoc': 'https://indexdoc.fitsapp.me',
            '/scanner/v1': 'https://scanner.fitsapp.me',
            '/order': 'https://order.fitsapp.me',
            '/menu': 'https://menu.fitsapp.me',
            '/api2': 'https://api.ocard.co/api2',
            '/bk35': 'http://192.168.68.83:3040',
            '/tgserv': 'http://127.0.0.1:4230',
            // '/scanner': {
            //     target: 'https://scanner.fitsapp.me',
            //     changeOrigin: true,
            //     secure: true
            // }
        },

        rollupOptions: {
            input: {
                main: path.resolve(__dirname, 'index.html'),
            },
        },
        // host: '127.0.0.1',
        // host: '192.168.68.50'
        // host: '192.168.1.151'
    }
})