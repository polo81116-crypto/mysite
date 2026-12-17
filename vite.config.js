import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function gameCatalog() {
  function catalog() {
    const data = JSON.parse(fs.readFileSync('src/admin-products.json', 'utf8'))
    const app = fs.readFileSync('src/App.jsx', 'utf8')
    const discountMatch = app.match(/const globalDiscountRate = ([\d.]+);/)
    const globalDiscountRate = discountMatch ? Number(discountMatch[1]) : 0

    return JSON.stringify({
      products: data.products.filter((product) => product.status !== 'hidden'),
      globalDiscountRate,
    })
  }

  return {
    name: 'game-catalog',
    configureServer(server) {
      server.middlewares.use('/mysite/game-catalog.json', (_req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(catalog())
      })
    },
    closeBundle() {
      fs.writeFileSync('dist/game-catalog.json', catalog())
    },
  }
}

function imgeaAssets() {
  return {
    name: 'imgea-assets',
    configureServer(server) {
      server.middlewares.use('/mysite/Imgea', (req, res, next) => {
        const filePath = path.resolve('Imgea', decodeURIComponent(req.url.replace(/^\/+/, '')))
        if (!filePath.startsWith(path.resolve('Imgea')) || !fs.existsSync(filePath)) {
          next()
          return
        }
        fs.createReadStream(filePath).pipe(res)
      })
    },
    closeBundle() {
      const source = path.resolve('Imgea')
      const target = path.resolve('dist', 'Imgea')
      if (fs.existsSync(source)) {
        fs.cpSync(source, target, { recursive: true })
      }
    },
  }
}

export default defineConfig({
  base: '/mysite/',
  plugins: [react(), tailwindcss(), imgeaAssets(), gameCatalog()],
})
