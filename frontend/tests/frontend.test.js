import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, '..', 'dist');
const srcDir = join(__dirname, '..', 'src');

describe('Frontend — Build output', () => {
  let html = '';

  before(() => {
    if (!existsSync(distDir)) {
      throw new Error('No existe dist/. Ejecutá "npm run build" primero');
    }
    if (!existsSync(join(distDir, 'index.html'))) {
      throw new Error('No existe dist/index.html');
    }
    html = readFileSync(join(distDir, 'index.html'), 'utf-8');
  });

  it('index.html existe y tiene contenido', () => {
    assert.ok(html.length > 0);
  });

  it('contiene meta theme-color', () => {
    assert.ok(html.includes('theme-color'));
    assert.ok(html.includes('#1a1a2e'));
  });

  it('contiene viewport meta', () => {
    assert.ok(html.includes('viewport'));
    assert.ok(html.includes('width=device-width'));
  });

  it('tiene title "Sistema de Inventario"', () => {
    assert.ok(html.includes('Sistema de Inventario'));
  });

  it('carga el manifest.json', () => {
    assert.ok(html.includes('manifest.json'));
  });

  it('tiene el div#root para React', () => {
    assert.ok(html.includes('<div id="root">'));
  });

  it('tiene un archivo JS bundle', () => {
    const match = html.match(/src="\/assets\/([^"]+\.js)"/);
    assert.ok(match, 'No se encontró referencia al bundle JS');
    const jsPath = join(distDir, 'assets', match[1]);
    assert.ok(existsSync(jsPath), `No existe el bundle: ${match[1]}`);
    const jsSize = readFileSync(jsPath).length;
    assert.ok(jsSize > 10000, `Bundle JS muy pequeño: ${jsSize} bytes`);
  });
});

describe('Frontend — Source files', () => {
  it('main.jsx existe', () => {
    assert.ok(existsSync(join(srcDir, 'main.jsx')));
  });

  it('App.jsx existe con rutas definidas', () => {
    const app = readFileSync(join(srcDir, 'App.jsx'), 'utf-8');
    const pages = ['Dashboard', 'Products', 'Movements', 'Sales', 'Alerts', 'Profile', 'Categories', 'Suppliers', 'Users'];
    for (const page of pages) {
      assert.ok(app.includes(page), `App.jsx no importa/usa ${page}`);
    }
  });

  it('vite.config.js proxea /api a localhost:5000', () => {
    const config = readFileSync(join(__dirname, '..', 'vite.config.js'), 'utf-8');
    assert.ok(config.includes('localhost:5000'));
  });

  it('sw.js service worker existe', () => {
    assert.ok(existsSync(join(__dirname, '..', 'public', 'sw.js')));
  });

  it('manifest.json existe con configuración PWA', () => {
    const manifest = readFileSync(join(__dirname, '..', 'public', 'manifest.json'), 'utf-8');
    assert.ok(manifest.includes('standalone'));
    assert.ok(manifest.includes('Inventario'));
  });
});

describe('Frontend — Dev server (opcional)', { skip: true }, () => {
  // Este test requiere que el frontend esté corriendo en puerto 3000
  it('dev server responde con HTML', async () => {
    const res = await fetch('http://localhost:3000');
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('Sistema de Inventario'));
    assert.ok(text.includes('root'));
  });

  it('dev server sirve manifest.json', async () => {
    const res = await fetch('http://localhost:3000/manifest.json');
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.display, 'standalone');
  });
});

describe('Frontend — PWA', () => {
  it('sw.js tiene estrategia de caché', () => {
    const sw = readFileSync(join(__dirname, '..', 'public', 'sw.js'), 'utf-8');
    assert.ok(sw.includes('CACHE') || sw.includes('cache'));
    assert.ok(sw.includes('install') || sw.includes('activate') || sw.includes('fetch'));
  });

  it('icono SVG de 192x192 existe en manifest', () => {
    const manifest = JSON.parse(readFileSync(join(__dirname, '..', 'public', 'manifest.json'), 'utf-8'));
    const icon = manifest.icons.find(i => i.sizes === '192x192');
    assert.ok(icon, 'No hay icono 192x192 en manifest');
    const iconPath = join(__dirname, '..', 'public', icon.src.replace(/^\//, ''));
    assert.ok(existsSync(iconPath), `No existe el archivo de icono: ${icon.src}`);
  });
});
