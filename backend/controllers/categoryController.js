import Category from '../models/Category.js';

export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ business: req.user.business }).sort({ name: 1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const createCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden crear categorías' });
    }
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'El nombre es requerido' });

    const exists = await Category.findOne({ name, business: req.user.business });
    if (exists) return res.status(400).json({ message: 'Ya existe una categoría con ese nombre' });

    const category = await Category.create({ name, description, business: req.user.business });
    res.status(201).json(category);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Ya existe una categoría con ese nombre' });
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const updateCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden editar categorías' });
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });
    if (category.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });

    const { name, description } = req.body;
    category.name = name || category.name;
    category.description = description ?? category.description;
    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Ya existe una categoría con ese nombre' });
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Solo administradores pueden eliminar categorías' });
    }
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Categoría no encontrada' });
    if (category.business.toString() !== req.user.business.toString()) return res.status(403).json({ message: 'No autorizado' });
    await category.deleteOne();
    res.json({ message: 'Categoría eliminada' });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};