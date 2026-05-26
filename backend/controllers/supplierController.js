import Supplier from '../models/Supplier.js';

export const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({ business: req.user.business }).sort({ name: 1 });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const createSupplier = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden crear proveedores' });
    }
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ message: 'El nombre es requerido' });

    const supplier = await Supplier.create({ name, phone, email, address, business: req.user.business });
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const updateSupplier = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden editar proveedores' });
    }
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Proveedor no encontrado' });
    if (supplier.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });

    const { name, phone, email, address } = req.body;
    supplier.name = name || supplier.name;
    supplier.phone = phone ?? supplier.phone;
    supplier.email = email ?? supplier.email;
    supplier.address = address ?? supplier.address;
    const updated = await supplier.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const deleteSupplier = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden eliminar proveedores' });
    }
    const supplier = await Supplier.findById(req.params.id);
    if (!supplier) return res.status(404).json({ message: 'Proveedor no encontrado' });
    if (supplier.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });
    await supplier.deleteOne();
    res.json({ message: 'Proveedor eliminado' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};