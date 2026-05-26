import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'http://localhost:5000/api';
let token = '';
let userId = '';
let businessId = '';
let productId = '';
let categoryId = '';
let supplierId = '';

const random = Math.random().toString(36).substring(2, 8);
const testUser = {
  name: `Test User ${random}`,
  email: `test${random}@test.com`,
  password: 'test123456',
};

const json = (url, opts = {}) => {
  const headers = { 'Content-Type': 'application/json', ...opts.headers };
  return fetch(url, { ...opts, headers, body: opts.body }).then(async r => {
    const data = await r.json();
    if (!r.ok) throw new Error(data.message || `HTTP ${r.status}`);
    return data;
  });
};

describe('API Tests', () => {
  // ── Health ──────────────────────────────────────────────
  it('GET /api/health — servidor funcionando', async () => {
    const res = await fetch(`${BASE.replace('/api', '')}/api/health`);
    const data = await res.json();
    assert.equal(res.status, 200);
    assert.ok(data.message || data.status);
  });

  // ── Auth ────────────────────────────────────────────────
  it('POST /api/auth/register — registrar usuario', async () => {
    const data = await json(`${BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify(testUser),
    });
    assert.ok(data.token);
    assert.equal(data.role, 'admin');
    token = data.token;
    userId = data._id;
  });

  it('POST /api/auth/login — iniciar sesión', async () => {
    const data = await json(`${BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email: testUser.email, password: testUser.password }),
    });
    assert.ok(data.token);
    assert.equal(data.role, 'admin');
    token = data.token;
  });

  it('GET /api/auth/profile — obtener perfil', async () => {
    const data = await json(`${BASE}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(data.email, testUser.email);
  });

  // ── Business ────────────────────────────────────────────
  it('POST /api/business — crear negocio', async () => {
    const data = await json(`${BASE}/business`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: `Mi Negocio ${random}`,
        address: 'Calle Test 123',
        phone: '555-1234',
        email: testUser.email,
      }),
    });
    assert.ok(data._id);
    businessId = data._id;
  });

  it('GET /api/business — obtener negocio', async () => {
    const data = await json(`${BASE}/business`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(data._id, businessId);
  });

  it('PUT /api/business — actualizar negocio', async () => {
    const data = await json(`${BASE}/business`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: `Negocio Actualizado ${random}` }),
    });
    assert.ok(data.name.includes('Actualizado'));
  });

  // ── Categories ──────────────────────────────────────────
  it('POST /api/categories — crear categoría', async () => {
    const data = await json(`${BASE}/categories`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name: `Categoría Test ${random}`, description: 'Test' }),
    });
    assert.ok(data._id);
    categoryId = data._id;
  });

  it('GET /api/categories — listar categorías', async () => {
    const data = await json(`${BASE}/categories`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);
  });

  // ── Products ────────────────────────────────────────────
  it('POST /api/products — crear producto', async () => {
    const data = await json(`${BASE}/products`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: `Producto Test ${random}`,
        codigoSKU: `SKU-${random}`,
        descripcion: 'Producto de prueba',
        price: 99.99,
        precioCosto: 50.00,
        stock: 100,
        stockMinimo: 10,
        category: categoryId,
        proveedor: 'Proveedor Test',
        ubicacion: 'Almacén A',
      }),
    });
    assert.ok(data._id);
    assert.equal(data.stock, 100);
    productId = data._id;
  });

  it('GET /api/products — listar productos', async () => {
    const data = await json(`${BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
    assert.ok(data.some(p => p._id === productId));
  });

  it('PUT /api/products/:id — actualizar producto', async () => {
    const data = await json(`${BASE}/products/${productId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ price: 79.99, stock: 80 }),
    });
    assert.equal(data.precio, 79.99);
    assert.equal(data.stock, 80);
  });

  // ── Suppliers ───────────────────────────────────────────
  it('POST /api/suppliers — crear proveedor', async () => {
    const data = await json(`${BASE}/suppliers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: `Proveedor Test ${random}`,
        phone: '555-9999',
        email: `proveedor${random}@test.com`,
        address: 'Calle Proveedor 456',
      }),
    });
    assert.ok(data._id);
    supplierId = data._id;
  });

  it('GET /api/suppliers — listar proveedores', async () => {
    const data = await json(`${BASE}/suppliers`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);
  });

  // ── Movements ───────────────────────────────────────────
  it('POST /api/movements — crear movimiento entrada', async () => {
    const data = await json(`${BASE}/movements`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        negocioId: businessId,
        productoId: productId,
        tipo: 'entrada',
        cantidad: 20,
        nota: 'Test entrada',
      }),
    });
    assert.ok(data._id);
    assert.equal(data.tipo, 'entrada');
  });

  it('GET /api/movements — listar movimientos', async () => {
    const data = await json(`${BASE}/movements`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
  });

  it('POST /api/movements — crear movimiento salida', async () => {
    const data = await json(`${BASE}/movements`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        negocioId: businessId,
        productoId: productId,
        tipo: 'salida',
        cantidad: 5,
        nota: 'Test salida',
      }),
    });
    assert.ok(data._id);
    // verificar que el stock se actualizó (era 80+20=100, ahora -5 = 95)
    const prod = await json(`${BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const updated = prod.find(p => p._id === productId);
    assert.equal(updated.stock, 95);
  });

  // ── Sales ───────────────────────────────────────────────
  it('POST /api/sales — crear venta', async () => {
    const data = await json(`${BASE}/sales`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        customerName: 'Cliente Test',
        items: [{ product: productId, quantity: 3, price: 79.99 }],
        paymentMethod: 'efectivo',
      }),
    });
    assert.ok(data._id);
    assert.strictEqual(Math.round(data.total * 100) / 100, 239.97);
    // verificar stock descontado (95-3=92)
    const prod = await json(`${BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const updated = prod.find(p => p._id === productId);
    assert.equal(updated.stock, 92);
  });

  it('GET /api/sales — listar ventas', async () => {
    const data = await json(`${BASE}/sales`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
    assert.ok(data.length > 0);
  });

  // ── Simulation (antes de borrar producto) ────────────────
  it('POST /api/simulate — simular producto', async () => {
    const data = await json(`${BASE}/simulate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        productoId: productId,
        diasRetraso: 0,
        cantidadReponer: 10,
      }),
    });
    assert.ok(data.montecarlo);
    assert.ok(data.markov);
    assert.ok(Array.isArray(data.montecarlo.probabilidadesPorDia));
    assert.equal(data.montecarlo.probabilidadesPorDia.length, 30);
    assert.ok(Array.isArray(data.markov.probabilidadesPorDia));
    assert.equal(data.markov.probabilidadesPorDia.length, 30);
    assert.ok(data.recomendacion.diaRecomendado > 0);
  });

  // ── Delete (cleanup) ────────────────────────────────────
  it('DELETE /api/products/:id — eliminar producto', async () => {
    const data = await json(`${BASE}/products/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(data.message);
    // verificar que se eliminó
    const products = await json(`${BASE}/products`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(products.some(p => p._id === productId), false);
  });

  it('DELETE /api/categories/:id — eliminar categoría', async () => {
    const data = await json(`${BASE}/categories/${categoryId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(data.message);
  });

  it('DELETE /api/suppliers/:id — eliminar proveedor', async () => {
    const data = await json(`${BASE}/suppliers/${supplierId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(data.message);
  });

  // ── Role check ──────────────────────────────────────────
  it('GET /api/users — admin puede ver usuarios', async () => {
    const data = await json(`${BASE}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.ok(Array.isArray(data));
  });

  it('POST /api/auth/change-password — cambiar contraseña', async () => {
    const data = await json(`${BASE}/auth/change-password`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        currentPassword: testUser.password,
        newPassword: 'newpass123456',
      }),
    });
    assert.ok(data.message);
    // restaurar contraseña original
    await json(`${BASE}/auth/change-password`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        currentPassword: 'newpass123456',
        newPassword: testUser.password,
      }),
    });
  });

  it('PUT /api/users/:id/role — admin cambia roles', async () => {
    await json(`${BASE}/users/create`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: `Temp User ${random}`,
        email: `temp${random}@test.com`,
        password: 'temp123456',
      }),
    });
    const users = await json(`${BASE}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const tempUser = users.find(u => u.email === `temp${random}@test.com`);
    assert.ok(tempUser);
    const result = await json(`${BASE}/users/${tempUser._id}/role`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ role: 'admin' }),
    });
    assert.ok(result.message);
  });
});
