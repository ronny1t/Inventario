// Middleware que verifica que el usuario tenga uno de los roles permitidos
const checkRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'No autorizado' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Acción no permitida. Se requiere rol: ${roles.join(' o ')}` });
    }
    next();
  };
};

export default checkRole;