import express from 'express';
import User from '../models/User.js';
import auth from '../middleware/auth.js';
import checkRole from '../middleware/checkRole.js';

const router = express.Router();

// Solo admin: listar usuarios del mismo negocio
router.get('/', auth, checkRole('admin'), async (req, res) => {
  try {
    const users = await User.find({ business: req.user.business }).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

// Solo admin: crear empleado en su mismo negocio
router.post('/create', auth, checkRole('admin'), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, email y contraseña son requeridos' });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'El email ya está registrado' });

    const user = await User.create({
      name,
      email,
      password,
      role: 'employee',
      business: req.user.business,
    });

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email, role: user.role, business: user.business,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

// Solo admin: cambiar rol de un usuario (employee <-> admin)
router.put('/:id/role', auth, checkRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    // Solo puede modificar usuarios de su mismo negocio
    if (user.business?.toString() !== req.user.business?.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    // No permitir cambiar el propio rol
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'No puedes cambiar tu propio rol' });
    }

    const { role } = req.body;
    if (!['admin', 'employee'].includes(role)) {
      return res.status(400).json({ message: 'Rol inválido' });
    }

    user.role = role;
    await user.save();
    res.json({ message: 'Rol actualizado', user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
});

export default router;