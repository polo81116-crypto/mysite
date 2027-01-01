import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

function responsiveImages() {
  const id = 'virtual:store-images'
  let building = false
  return {
    name: 'store-images',
    configResolved(config) { building = config.command === 'build' },
    resolveId(name) { if (name === id) return '\0' + id },
    async load(name) {
      if (name !== '\0' + id) return
      const images = {}
      if (building) {
        for (const file of fs.readdirSync('public/images').filter(f => /\.(png|jpe?g)$/i.test(f))) {
          const source = sharp(path.join('public/images', file))
          const {width, height} = await source.metadata()
          const variants = []
          for (const size of [192, 400, 768, 1280]) {
            const w = Math.min(width, size)
            const bytes = await source.clone().resize(w).webp({quality: 86}).toBuffer()
            const filename = 'assets/' + file + '-' + w + '.webp'
            this.emitFile({type: 'asset', fileName: filename, source: bytes})
            variants.push([filename, w])
            if (w === width) break
          }
          images['images/' + file] = {width, height, variants}
        }
      }
      return 'export default ' + JSON.stringify(images)
    },
  }
}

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
  plugins: [react(), tailwindcss(), responsiveImages(), imgeaAssets(), gameCatalog()],
})
