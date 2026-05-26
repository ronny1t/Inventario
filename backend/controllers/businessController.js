import Business from '../models/Business.js';
import User from '../models/User.js';

export const createBusiness = async (req, res) => {
  try {
    const { name, address, phone, email } = req.body;

    const business = await Business.create({
      name,
      address,
      phone,
      email,
      owner: req.user._id,
    });

    req.user.business = business._id;
    await req.user.save();

    res.status(201).json(business);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const getBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.user.business)
      .populate('owner', 'name email');
    if (!business) {
      return res.status(404).json({ message: 'Negocio no encontrado' });
    }
    res.json(business);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};

export const updateBusiness = async (req, res) => {
  try {
    const business = await Business.findById(req.user.business);
    if (!business) {
      return res.status(404).json({ message: 'Negocio no encontrado' });
    }

    if (business.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'No autorizado' });
    }

    const { name, address, phone, email } = req.body;
    business.name = name || business.name;
    business.address = address || business.address;
    business.phone = phone || business.phone;
    business.email = email || business.email;

    const updated = await business.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error del servidor', error: error.message });
  }
};
