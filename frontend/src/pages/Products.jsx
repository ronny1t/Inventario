import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getTheme, stockBadge } from '../theme';
import api from '../services/api';
import {
  FiPlus, FiEdit2, FiTrash2, FiSave, FiX, FiSearch, FiChevronLeft, FiChevronRight,
  FiChevronUp, FiChevronDown, FiChevronsUp, FiChevronsDown, FiPlusCircle, FiMinusCircle,
  FiCamera, FiImage,
} from 'react-icons/fi';

const PAGE_SIZE = 10;

export default function Products() {
  const { user } = useAuth();
  const { mode } = useTheme();
  const theme = getTheme(mode);
  const { colors, radius, font, isDark } = theme;
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', codigoSKU: '', descripcion: '', price: '', precioCosto: '', stock: '', stockMinimo: '', category: '', proveedor: '', ubicacion: '' });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newSupplier, setNewSupplier] = useState('');
  const [showNewCat, setShowNewCat] = useState(false);
  const [showNewSup, setShowNewSup] = useState(false);

  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const [stockModal, setStockModal] = useState(null);
  const [stockQty, setStockQty] = useState('');
  const [stockNote, setStockNote] = useState('');
  const [stockLoading, setStockLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchProducts();
    fetchCategories();
    fetchSuppliers();
  }, [user]);

  useEffect(() => {
    const onEsc = (e) => { if (e.key === 'Escape') { resetForm(); setStockModal(null); } };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, []);

  const fetchProducts = async () => {
    try { const { data } = await api.get('/products'); setProducts(data); }
    catch (err) { console.error(err); }
  };

  const fetchCategories = async () => {
    try { const { data } = await api.get('/categories'); setCategories(data); }
    catch {}
  };

  const fetchSuppliers = async () => {
    try { const { data } = await api.get('/suppliers'); setSuppliers(data); }
    catch {}
  };

  const uniqueCats = useMemo(() => {
    const s = new Set(products.map(p => p.category).filter(Boolean));
    return [...s].sort();
  }, [products]);

  const filtered = useMemo(() => {
    let arr = [...products];
    if (search) {
      const q = search.toLowerCase();
      arr = arr.filter(p => p.name.toLowerCase().includes(q) || (p.codigoSKU || '').toLowerCase().includes(q));
    }
    if (filterCat) arr = arr.filter(p => (p.category || '') === filterCat);
    if (filterStatus === 'normal') arr = arr.filter(p => p.stock > (p.stockMinimo || 0));
    else if (filterStatus === 'bajo') arr = arr.filter(p => p.stock > 0 && p.stock <= (p.stockMinimo || 0));
    else if (filterStatus === 'agotado') arr = arr.filter(p => p.stock === 0);
    if (sortKey) {
      arr.sort((a, b) => {
        let va = a[sortKey], vb = b[sortKey];
        if (sortKey === 'margen') {
          va = a.precio && a.precioCosto ? ((a.precio - a.precioCosto) / a.precioCosto) * 100 : -Infinity;
          vb = b.precio && b.precioCosto ? ((b.precio - b.precioCosto) / b.precioCosto) * 100 : -Infinity;
        }
        if (typeof va === 'string') va = va.toLowerCase();
        if (typeof vb === 'string') vb = vb.toLowerCase();
        if (va < vb) return sortDir === 'asc' ? -1 : 1;
        if (va > vb) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return arr;
  }, [products, search, filterCat, filterStatus, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);

  const clearFilters = () => { setSearch(''); setFilterCat(''); setFilterStatus(''); setPage(1); setSortKey(''); setSortDir('asc'); };

  const toggleSort = (key) => {
    if (sortKey === key) { setSortDir(d => d === 'asc' ? 'desc' : 'asc'); }
    else { setSortKey(key); setSortDir('asc'); }
  };

  const sortIcon = (key) => {
    if (sortKey !== key) return null;
    return sortDir === 'asc' ? <FiChevronUp size={12} style={{ marginLeft: 2 }} /> : <FiChevronDown size={12} style={{ marginLeft: 2 }} />;
  };

  const thS = (key) => ({
    textAlign: 'left', padding: '0.75rem 1rem', fontSize: '0.7rem', fontWeight: 600,
    color: colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.06em',
    borderBottom: `1px solid ${colors.borde}`,
    background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
    cursor: key ? 'pointer' : 'default', userSelect: 'none', whiteSpace: 'nowrap',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    if (errors[name]) setErrors({ ...errors, [name]: '' });
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try {
      const { data } = await api.post('/categories', { name: newCategory.trim() });
      setCategories(prev => [...prev, data]);
      setForm(f => ({ ...f, category: data.name }));
      setNewCategory('');
      setShowNewCat(false);
    } catch (err) { setSubmitError(err.response?.data?.message || 'Error al crear categoría'); }
  };

  const handleAddSupplier = async () => {
    if (!newSupplier.trim()) return;
    try {
      const { data } = await api.post('/suppliers', { name: newSupplier.trim() });
      setSuppliers(prev => [...prev, data]);
      setForm(f => ({ ...f, proveedor: data.name }));
      setNewSupplier('');
      setShowNewSup(false);
    } catch (err) { setSubmitError(err.response?.data?.message || 'Error al crear proveedor'); }
  };

  const validateForm = (f) => {
    const e = {};
    if (f.price !== '' && parseFloat(f.price) < 0) e.price = 'No puede ser negativo';
    if (f.precioCosto !== '' && parseFloat(f.precioCosto) < 0) e.precioCosto = 'No puede ser negativo';
    if (f.stock !== '' && parseInt(f.stock) < 0) e.stock = 'No puede ser negativo';
    if (f.stockMinimo !== '' && parseInt(f.stockMinimo) < 0) e.stockMinimo = 'No puede ser negativo';
    if (f.stock !== '' && f.stockMinimo !== '' && parseInt(f.stockMinimo) > parseInt(f.stock)) e.stockMinimo = 'No puede superar al stock actual';
    return e;
  };

  const resetForm = () => {
    setForm({ name: '', codigoSKU: '', descripcion: '', price: '', precioCosto: '', stock: '', stockMinimo: '', category: '', proveedor: '', ubicacion: '' });
    setEditing(null); setShowForm(false); setErrors({}); setSubmitError(''); setSubmitSuccess('');
    setShowNewCat(false); setShowNewSup(false);
    setImageFile(null); setImagePreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateForm(form);
    if (Object.keys(v).length > 0) { setErrors(v); return; }
    try {
      if (editing) await api.put(`/products/${editing}`, form);
      else {
        const { data } = await api.post('/products', form);
        if (imageFile) {
          const fd = new FormData();
          fd.append('imagen', imageFile);
          await api.post(`/products/${data._id}/imagen`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        }
      }
      setSubmitSuccess('Producto guardado'); setSubmitError('');
      resetForm(); fetchProducts();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Error al guardar');
      setSubmitSuccess('');
    }
  };

  const openEditModal = (product) => {
    setForm({
      name: product.name, codigoSKU: product.codigoSKU || '', descripcion: product.descripcion || '',
      price: product.precio, precioCosto: product.precioCosto,
      stock: product.stock, stockMinimo: product.stockMinimo,
      category: product.category || '', proveedor: product.proveedor || '', ubicacion: product.ubicacion || '',
    });
    setEditing(product._id);
    setErrors({});
    setSubmitError(''); setSubmitSuccess('');
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar producto?')) return;
    try { await api.delete(`/products/${id}`); setSubmitSuccess('Producto eliminado'); setSubmitError(''); fetchProducts(); }
    catch (err) { setSubmitError(err.response?.data?.message || 'Error al eliminar'); setSubmitSuccess(''); }
  };

  const openStockModal = (product, tipo) => {
    setStockModal({ product, tipo });
    setStockQty('');
    setStockNote('');
  };

  const handleStockSubmit = async () => {
    if (!stockModal || !stockQty || parseInt(stockQty) <= 0) return;
    setStockLoading(true);
    try {
      await api.post('/movements', {
        productoId: stockModal.product._id,
        tipo: stockModal.tipo,
        cantidad: parseInt(stockQty),
        nota: stockNote || `Ajuste rápido de stock`,
      });
      const { data } = await api.get('/products');
      setProducts(data);
      setStockModal(null);
      setSubmitSuccess(`Stock ${stockModal.tipo === 'entrada' ? 'agregado' : 'descontado'} correctamente`);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Error al ajustar stock');
    }
    setStockLoading(false);
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('imagen', file);
      await api.post(`/products/${editing}/imagen`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      fetchProducts();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Error al subir imagen');
    }
    setUploadingImage(false);
  };

  const handleDeleteImage = async () => {
    if (!editing) return;
    try {
      await api.delete(`/products/${editing}/imagen`);
      fetchProducts();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Error al eliminar imagen');
    }
  };

  const isAdmin = user?.role === 'admin';
  const editingProduct = useMemo(() => products.find(p => p._id === editing), [products, editing]);

  const inputS = {
    width: '100%', padding: '0.55rem 0.75rem',
    background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
    border: `1px solid ${colors.borde}`,
    borderRadius: 12, fontSize: '0.8rem', color: colors.text, outline: 'none',
    boxSizing: 'border-box', transition: 'all 0.3s ease',
  };

  const marginBadge = (p) => {
    if (!p.precio || !p.precioCosto || p.precioCosto === 0) return { bg: 'transparent', text: colors.textMuted, label: '—' };
    const m = ((p.precio - p.precioCosto) / p.precioCosto) * 100;
    let c;
    if (m > 30) c = { bg: colors.exitoLight, text: colors.exito };
    else if (m >= 10) c = { bg: colors.warningLight, text: colors.warning };
    else c = { bg: colors.errorLight, text: colors.error };
    return { ...c, label: `${m.toFixed(0)}%` };
  };

  if (!user) return null;

  const modalOverlay = {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.55)', zIndex: 200,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
  };

  const modalBox = {
    background: colors.superficie, borderRadius: radius.lg,
    border: `1px solid ${colors.borde}`,
    boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
    width: '100%', maxWidth: 560, maxHeight: '85vh', overflowY: 'auto',
    padding: '1.5rem',
    animation: 'modalIn 0.2s ease',
  };

  return (
    <div>
      <style>{`
        @keyframes modalIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        select option { background: ${isDark ? '#1e2535' : '#fff'} !important; color: ${isDark ? '#f1f5f9' : '#0f172a'} !important; }
        select option:first-child { color: ${isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)'} !important; }
      `}</style>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: colors.text }}>Productos</h1>
        {isAdmin && (
          <button onClick={() => { resetForm(); setShowForm(!showForm); }} style={{
            width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: colors.accent, color: '#fff', border: 'none', borderRadius: radius.md, cursor: 'pointer',
            transition: 'transform 0.2s', transform: showForm ? 'rotate(45deg)' : 'rotate(0deg)',
          }} title={showForm ? 'Cancelar' : 'Nuevo Producto'}>
            <FiPlus size={18} />
          </button>
        )}
      </div>

      {submitError && (
        <div style={{ padding: '0.55rem 0.8rem', borderRadius: 12, marginBottom: '1rem', fontSize: '0.8rem', backdropFilter: 'blur(8px)', background: colors.errorLight, color: colors.error, border: `1px solid ${colors.error}33` }}>
          {submitError}
          <button onClick={() => setSubmitError('')} style={{ float: 'right', background: 'none', border: 'none', color: colors.error, cursor: 'pointer' }}><FiX size={14} /></button>
        </div>
      )}
      {submitSuccess && (
        <div style={{ padding: '0.55rem 0.8rem', borderRadius: 12, marginBottom: '1rem', fontSize: '0.8rem', backdropFilter: 'blur(8px)', background: colors.exitoLight, color: colors.exito, border: `1px solid ${colors.exito}33` }}>
          {submitSuccess}
          <button onClick={() => setSubmitSuccess('')} style={{ float: 'right', background: 'none', border: 'none', color: colors.exito, cursor: 'pointer' }}><FiX size={14} /></button>
        </div>
      )}

      {/* ── NEW/EDIT PRODUCT MODAL ── */}
      {showForm && (
        <div style={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) resetForm(); }}>
          <div style={modalBox} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: colors.text }}>{editing ? 'Editar Producto' : 'Nuevo Producto'}</h3>
              <button onClick={resetForm} style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', color: colors.textMuted, cursor: 'pointer' }}><FiX size={15} /></button>
            </div>
            {submitError && (
              <div style={{ padding: '0.5rem 0.75rem', borderRadius: radius.sm, marginBottom: '0.75rem', fontSize: '0.78rem', background: colors.errorLight, color: colors.error, border: `1px solid ${colors.error}33` }}>
                {submitError}
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.7rem' }}>
                <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Nombre *</label><input name="name" value={form.name} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>SKU *</label><input name="codigoSKU" value={form.codigoSKU} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Categoría</label>
                  <select name="category" value={form.category} onChange={handleChange} style={{ ...inputS, color: colors.text, background: isDark ? 'rgba(255,255,255,0.06)' : '#fff', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${encodeURIComponent(colors.textMuted)}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '32px' }}>
                    <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Sin categoría</option>
                    {categories.map(c => <option key={c._id} value={c.name} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{c.name}</option>)}
                  </select>
                </div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Proveedor</label>
                  <select name="proveedor" value={form.proveedor} onChange={handleChange} style={{ ...inputS, color: colors.text, background: isDark ? 'rgba(255,255,255,0.06)' : '#fff', appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${encodeURIComponent(colors.textMuted)}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', paddingRight: '32px' }}>
                    <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Sin proveedor</option>
                    {suppliers.map(s => <option key={s._id} value={s.name} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{s.name}</option>)}
                  </select>
                </div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Precio venta *</label><input name="price" type="number" step="0.01" value={form.price} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} />{errors.price && <span style={{ color: colors.error, fontSize: '0.65rem' }}>{errors.price}</span>}</div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Precio costo *</label><input name="precioCosto" type="number" step="0.01" value={form.precioCosto} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} />{errors.precioCosto && <span style={{ color: colors.error, fontSize: '0.65rem' }}>{errors.precioCosto}</span>}</div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Stock *</label><input name="stock" type="number" value={form.stock} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} />{errors.stock && <span style={{ color: colors.error, fontSize: '0.65rem' }}>{errors.stock}</span>}</div>
                <div><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Stock mínimo *</label><input name="stockMinimo" type="number" value={form.stockMinimo} onChange={handleChange} required style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} />{errors.stockMinimo && <span style={{ color: colors.error, fontSize: '0.65rem' }}>{errors.stockMinimo}</span>}</div>
                <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Ubicación</label><input name="ubicacion" value={form.ubicacion} onChange={handleChange} style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} /></div>
                <div style={{ gridColumn: '1 / -1' }}><label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Descripción</label><input name="descripcion" value={form.descripcion} onChange={handleChange} style={{ ...inputS, padding: '0.5rem 0.7rem', fontSize: '0.78rem' }} /></div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Imagen</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {editing && editingProduct?.imagen ? (
                      <div style={{ width: 72, height: 72, borderRadius: radius.sm, overflow: 'hidden', border: `1px solid ${colors.borde}`, flexShrink: 0 }}>
                        <img src={editingProduct.imagen} alt="Producto" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : imagePreview ? (
                      <div style={{ width: 72, height: 72, borderRadius: radius.sm, overflow: 'hidden', border: `1px solid ${colors.borde}`, flexShrink: 0 }}>
                        <img src={imagePreview} alt="Vista previa" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                    ) : (
                      <div style={{ width: 72, height: 72, borderRadius: radius.sm, border: `1px dashed ${colors.borde}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <FiImage size={22} color={colors.textMuted} />
                      </div>
                    )}
                    {editing ? (
                      <>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.4rem 0.8rem', border: `1px solid ${colors.borde}`, borderRadius: radius.sm, background: colors.superficie2, color: colors.textSecondary, fontSize: '0.72rem', fontWeight: 500, cursor: 'pointer' }}>
                          <FiCamera size={13} />
                          {uploadingImage ? 'Subiendo…' : 'Subir imagen'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleUploadImage} style={{ display: 'none' }} disabled={uploadingImage} />
                        </label>
                        {editingProduct?.imagen && (
                          <button type="button" onClick={handleDeleteImage} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.4rem 0.7rem', border: 'none', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, fontSize: '0.72rem', fontWeight: 500, cursor: 'pointer' }}>
                            <FiTrash2 size={12} /> Eliminar
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.4rem 0.8rem', border: `1px solid ${colors.borde}`, borderRadius: radius.sm, background: colors.superficie2, color: colors.textSecondary, fontSize: '0.72rem', fontWeight: 500, cursor: 'pointer' }}>
                          <FiCamera size={13} />
                          {imagePreview ? 'Cambiar imagen' : 'Subir imagen'}
                          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
                          }} style={{ display: 'none' }} />
                        </label>
                        {imagePreview && (
                          <button type="button" onClick={() => { setImageFile(null); setImagePreview(''); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.4rem 0.7rem', border: 'none', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, fontSize: '0.72rem', fontWeight: 500, cursor: 'pointer' }}>
                            <FiTrash2 size={12} /> Quitar
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
                <button type="submit" style={theme.glass.btnPrimary}><FiSave size={14} /> {editing ? 'Guardar' : 'Crear'}</button>
                <button type="button" onClick={resetForm} style={theme.glass.btnSecondary}><FiX size={14} /> Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{
        display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center',
        marginBottom: '1rem', padding: '0.65rem 1rem',
        borderRadius: radius.md, border: `1px solid ${colors.borde}`,
        background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 160 }}>
          <FiSearch size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: colors.textMuted, pointerEvents: 'none' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Buscar nombre o SKU…" style={{ ...inputS, paddingLeft: 30, marginBottom: 0 }} />
        </div>
        <select value={filterCat} onChange={e => { setFilterCat(e.target.value); setPage(1); }} style={{ ...inputS, width: 'auto', minWidth: 130, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${encodeURIComponent(colors.textMuted)}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 28 }}>
          <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Todas las categorías</option>
          {uniqueCats.map(c => <option key={c} value={c} style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>{c}</option>)}
        </select>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} style={{ ...inputS, width: 'auto', minWidth: 110, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${encodeURIComponent(colors.textMuted)}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center', paddingRight: 28 }}>
          <option value="" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)' }}>Todos</option>
          <option value="normal" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Normal</option>
          <option value="bajo" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Bajo</option>
          <option value="agotado" style={{ background: isDark ? '#1e2535' : '#fff', color: isDark ? '#f1f5f9' : '#0f172a' }}>Agotado</option>
        </select>
        {(search || filterCat || filterStatus) && (
          <button onClick={clearFilters} style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.45rem 0.8rem',
            border: `1px solid ${colors.borde}`, borderRadius: radius.sm,
            background: 'transparent', color: colors.textSecondary, fontSize: '0.72rem', cursor: 'pointer', whiteSpace: 'nowrap',
          }}><FiX size={12} /> Limpiar</button>
        )}
        <span style={{ fontSize: '0.7rem', color: colors.textMuted, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
          Mostrando {paginated.length} de {filtered.length} producto{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div style={{
        overflow: 'hidden', marginBottom: 0,
        background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        border: `1px solid ${colors.borde}`, borderRadius: 14,
        boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.15)' : '0 2px 12px rgba(0,0,0,0.04)',
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
            <thead><tr>
              {[
                { key: 'name', label: 'Nombre' },
                { key: 'codigoSKU', label: 'SKU' },
                { key: 'category', label: 'Categoría' },
                { key: 'proveedor', label: 'Proveedor' },
                { key: 'precio', label: 'Precio Venta' },
                { key: 'precioCosto', label: 'Precio Costo' },
                { key: 'margen', label: 'Margen' },
                { key: 'stock', label: 'Stock' },
                { key: '', label: 'Estado' },
                { key: '', label: 'Acciones' },
              ].map(col => (
                <th key={col.label} onClick={col.key ? () => toggleSort(col.key) : undefined} style={thS(col.key)}>
                  {col.label} {col.key ? sortIcon(col.key) : null}
                </th>
              ))}
            </tr></thead>
            <tbody>
              {paginated.map(p => {
                const mb = marginBadge(p);
                return (
                  <tr key={p._id} style={{ transition: 'background 0.12s' }}>
                    <td style={{ padding: '0.65rem 1rem', color: colors.text, borderBottom: `1px solid ${colors.borde}` }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {p.imagen ? (
                          <img src={p.imagen} alt="" style={{ width: 28, height: 28, borderRadius: radius.sm, objectFit: 'cover', border: `1px solid ${colors.bordeLight}`, flexShrink: 0 }} />
                        ) : (
                          <div style={{ width: 28, height: 28, borderRadius: radius.sm, background: colors.superficie2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <FiImage size={13} color={colors.textMuted} />
                          </div>
                        )}
                        <span style={{ fontWeight: 600 }}>{p.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.textSecondary, borderBottom: `1px solid ${colors.borde}` }}>
                      <code style={{ background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', padding: '2px 6px', borderRadius: radius.sm, fontSize: '0.72rem', color: colors.textMuted }}>{p.codigoSKU || '—'}</code>
                    </td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.textSecondary, borderBottom: `1px solid ${colors.borde}` }}>{p.category || '—'}</td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.textSecondary, borderBottom: `1px solid ${colors.borde}` }}>{p.proveedor || '—'}</td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.text, borderBottom: `1px solid ${colors.borde}`, fontWeight: 600 }}>${(p.precio || 0).toFixed(2)}</td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.textSecondary, borderBottom: `1px solid ${colors.borde}` }}>${(p.precioCosto || 0).toFixed(2)}</td>
                    <td style={{ padding: '0.65rem 1rem', borderBottom: `1px solid ${colors.borde}` }}>
                      <span style={{ background: mb.bg, color: mb.text, fontWeight: 600, padding: '2px 8px', borderRadius: radius.sm, fontSize: '0.7rem', display: 'inline-block' }}>{mb.label}</span>
                    </td>
                    <td style={{ padding: '0.65rem 1rem', color: colors.text, borderBottom: `1px solid ${colors.borde}`, fontWeight: 600 }}>{p.stock}</td>
                    <td style={{ padding: '0.65rem 1rem', borderBottom: `1px solid ${colors.borde}` }}>
                      <span style={stockBadge(p.stock, p.stockMinimo, theme)}>{p.stock === 0 ? 'Agotado' : p.stock <= (p.stockMinimo || 0) ? 'Bajo' : 'Normal'}</span>
                    </td>
                    <td style={{ padding: '0.65rem 1rem', borderBottom: `1px solid ${colors.borde}` }}>
                      {isAdmin ? (
                        <div style={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                          <button onClick={() => openStockModal(p, 'entrada')} style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: colors.exitoLight, color: colors.exito, cursor: 'pointer' }} title="Entrada rápida"><FiPlusCircle size={12} /></button>
                          <button onClick={() => openStockModal(p, 'salida')} style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, cursor: 'pointer' }} title="Salida rápida"><FiMinusCircle size={12} /></button>
                          <button onClick={() => openEditModal(p)} style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${colors.borde}`, borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', color: colors.textSecondary, cursor: 'pointer' }} title="Editar"><FiEdit2 size={12} /></button>
                          <button onClick={() => handleDelete(p._id)} style={{ width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: colors.errorLight, color: colors.error, cursor: 'pointer' }} title="Eliminar"><FiTrash2 size={12} /></button>
                        </div>
                      ) : <span style={{ color: colors.textMuted, fontSize: '0.72rem' }}>—</span>}
                    </td>
                  </tr>
                );
              })}
              {paginated.length === 0 && (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '2rem', color: colors.textMuted }}>
                  {search || filterCat || filterStatus ? 'Sin resultados con los filtros actuales' : 'No hay productos registrados'}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: '1rem' }}>
          <button disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.4rem 0.8rem',
            border: `1px solid ${colors.borde}`, borderRadius: radius.sm,
            background: safePage <= 1 ? 'transparent' : colors.superficie2,
            color: safePage <= 1 ? colors.textMuted : colors.textSecondary,
            fontSize: '0.75rem', cursor: safePage <= 1 ? 'default' : 'pointer', opacity: safePage <= 1 ? 0.4 : 1,
          }}><FiChevronLeft size={13} /> Anterior</button>
          <span style={{ fontSize: '0.75rem', color: colors.textMuted, padding: '0 4px' }}>{safePage} / {totalPages}</span>
          <button disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '0.4rem 0.8rem',
            border: `1px solid ${colors.borde}`, borderRadius: radius.sm,
            background: safePage >= totalPages ? 'transparent' : colors.superficie2,
            color: safePage >= totalPages ? colors.textMuted : colors.textSecondary,
            fontSize: '0.75rem', cursor: safePage >= totalPages ? 'default' : 'pointer', opacity: safePage >= totalPages ? 0.4 : 1,
          }}>Siguiente <FiChevronRight size={13} /></button>
        </div>
      )}

      {/* ── STOCK MODAL ── */}
      {stockModal && (
        <div style={modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) setStockModal(null); }}>
          <div style={{ ...modalBox, maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: colors.text, display: 'flex', alignItems: 'center', gap: 8 }}>
                {stockModal.tipo === 'entrada' ? <FiPlusCircle size={16} color={colors.exito} /> : <FiMinusCircle size={16} color={colors.error} />}
                {stockModal.tipo === 'entrada' ? 'Entrada rápida' : 'Salida rápida'}
              </h3>
              <button onClick={() => setStockModal(null)} style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', borderRadius: radius.sm, background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', color: colors.textMuted, cursor: 'pointer' }}><FiX size={15} /></button>
            </div>
            <p style={{ margin: '0 0 0.75rem', fontSize: '0.82rem', color: colors.textSecondary }}>
              <strong style={{ color: colors.text }}>{stockModal.product.name}</strong> — Stock actual: <strong style={{ color: colors.text }}>{stockModal.product.stock}</strong>
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Cantidad</label>
                <input type="number" min="1" value={stockQty} onChange={e => setStockQty(e.target.value)} style={inputS} placeholder="1" autoFocus />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.2rem', fontSize: '0.72rem', fontWeight: 600, color: colors.textSecondary }}>Nota (opcional)</label>
                <input value={stockNote} onChange={e => setStockNote(e.target.value)} style={inputS} placeholder="Ej: Reposición semanal" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: '1rem' }}>
              <button onClick={handleStockSubmit} disabled={stockLoading || !stockQty || parseInt(stockQty) <= 0} style={{
                ...theme.glass.btnPrimary, opacity: (stockLoading || !stockQty || parseInt(stockQty) <= 0) ? 0.5 : 1,
                background: stockModal.tipo === 'entrada' ? colors.exito : colors.error,
                boxShadow: 'none',
              }}>{stockLoading ? 'Procesando…' : 'Confirmar'}</button>
              <button onClick={() => setStockModal(null)} style={theme.glass.btnSecondary}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
