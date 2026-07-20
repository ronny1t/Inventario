// theme.js — Modo oscuro / claro dinámico

export function getTheme(mode) {
  const isDark = mode === 'dark';

  const colors = {
    fondo: isDark ? '#0d1117' : '#f8fafc',
    superficie: isDark ? '#161b27' : '#ffffff',
    superficie2: isDark ? '#1e2535' : '#f1f5f9',
    borde: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
    bordeLight: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
    text: isDark ? '#f1f5f9' : '#0f172a',
    textSecondary: isDark ? 'rgba(241,245,249,0.7)' : 'rgba(15,23,42,0.7)',
    textMuted: isDark ? 'rgba(241,245,249,0.45)' : 'rgba(15,23,42,0.45)',
    accent: '#6366f1',
    accentGradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    accentLight: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
    secundario: isDark ? '#06b6d4' : '#0891b2',
    exito: isDark ? '#10b981' : '#059669',
    exitoLight: isDark ? 'rgba(16,185,129,0.15)' : 'rgba(5,150,105,0.1)',
    warning: isDark ? '#f59e0b' : '#d97706',
    warningLight: isDark ? 'rgba(245,158,11,0.15)' : 'rgba(217,119,6,0.1)',
    error: isDark ? '#ef4444' : '#dc2626',
    errorLight: isDark ? 'rgba(239,68,68,0.15)' : 'rgba(220,38,38,0.1)',
    info: isDark ? '#6366f1' : '#6366f1',
    infoLight: isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)',
    overlay: 'rgba(0,0,0,0.5)',
  };

  const glass = {
    card: {
      background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.8)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: `1px solid ${colors.borde}`,
      borderRadius: 16,
      boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.25)' : '0 4px 24px rgba(0,0,0,0.06)',
      padding: '1.5rem',
      transition: 'background-color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease',
    },
    input: {
      width: '100%',
      padding: '0.55rem 0.75rem',
      background: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
      border: `1px solid ${colors.borde}`,
      borderRadius: 12,
      fontSize: '0.8rem',
      color: colors.text,
      outline: 'none',
      boxSizing: 'border-box',
      transition: 'all 0.3s ease',
    },
    btnPrimary: {
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '0.55rem 1.1rem', border: 'none', borderRadius: 12,
      background: colors.accentGradient,
      color: '#fff', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
      boxShadow: `0 4px 16px ${isDark ? 'rgba(99,102,241,0.35)' : 'rgba(99,102,241,0.25)'}`,
    },
    btnSecondary: {
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '0.55rem 1.1rem', border: `1px solid ${colors.borde}`,
      borderRadius: 12, background: 'transparent',
      color: colors.textSecondary, fontSize: '0.8rem', fontWeight: 500, cursor: 'pointer',
    },
    badge: {
      padding: '0.55rem 0.8rem', borderRadius: 12, marginBottom: '1rem',
      fontSize: '0.8rem', backdropFilter: 'blur(8px)',
    },
    badgeSuccess: {
      background: colors.exitoLight, color: colors.exito,
      border: `1px solid ${colors.exito}33`,
    },
    badgeError: {
      background: colors.errorLight, color: colors.error,
      border: `1px solid ${colors.error}33`,
    },
    badgeInfo: {
      background: colors.infoLight, color: colors.info,
      border: `1px solid ${colors.info}33`,
    },
    tableWrap: {
      overflow: 'hidden', marginBottom: 0,
      background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      border: `1px solid ${colors.borde}`,
      borderRadius: 14,
      boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.15)' : '0 2px 12px rgba(0,0,0,0.04)',
    },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: {
      textAlign: 'left', padding: '0.75rem 1rem',
      fontSize: '0.7rem', fontWeight: 600,
      color: colors.textMuted, textTransform: 'uppercase',
      letterSpacing: '0.06em',
      borderBottom: `1px solid ${colors.borde}`,
      background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
    },
    tr: { transition: 'background 0.12s' },
    td: {
      padding: '0.65rem 1rem',
      fontSize: '0.8rem', color: colors.textSecondary,
      borderBottom: `1px solid ${colors.borde}`,
    },
  };

  const radius = { sm: 8, md: 12, lg: 16, xl: 20 };

  const font = {
    sans: "'Inter', system-ui, -apple-system, sans-serif",
    sizeXs: '0.7rem',
    sizeSm: '0.8rem',
    sizeMd: '0.9rem',
    sizeLg: '1rem',
    sizeXl: '1.25rem',
    size2xl: '1.5rem',
    size3xl: '2rem',
    weightNormal: 400,
    weightMedium: 500,
    weightSemi: 600,
    weightBold: 700,
    weightExtra: 800,
  };

  return { colors, glass, radius, font, isDark };
}

export const stockBadge = (stock, stockMinimo, theme) => {
  if (!theme) return {};
  const { colors, radius, font } = theme;
  let c;
  if (stock === 0) c = { bg: colors.errorLight, text: colors.error };
  else if (stock <= stockMinimo) c = { bg: colors.warningLight, text: colors.warning };
  else c = { bg: colors.exitoLight, text: colors.exito };
  return {
    background: c.bg, color: c.text, fontWeight: 600,
    padding: '2px 10px', borderRadius: radius.sm, fontSize: font.sizeXs,
    backdropFilter: 'blur(4px)', display: 'inline-block',
  };
};

export const inputStyle = (theme) => ({
  width: '100%', padding: '0.65rem 0.9rem',
  background: theme.colors.superficie2,
  border: `1px solid ${theme.colors.borde}`,
  borderRadius: theme.radius.md, fontSize: theme.font.sizeSm,
  color: theme.colors.text, outline: 'none',
  boxSizing: 'border-box', transition: 'all 0.3s ease',
});

export const selectStyle = (theme) => ({
  ...inputStyle(theme),
  appearance: 'none',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='${encodeURIComponent(theme.colors.textMuted)}' d='M6 8L1 3h10z'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 12px center',
  paddingRight: '32px',
});

export const btnPrimary = (theme) => ({
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '0.6rem 1.2rem', border: 'none',
  borderRadius: theme.radius.md,
  background: theme.colors.accentGradient,
  color: '#fff', fontSize: theme.font.sizeSm,
  fontWeight: 600, cursor: 'pointer',
  boxShadow: `0 4px 16px ${theme.isDark ? 'rgba(99,102,241,0.35)' : 'rgba(99,102,241,0.25)'}`,
  transition: 'all 0.15s',
});

export const btnIcon = (theme) => ({
  width: 36, height: 36, display: 'flex',
  alignItems: 'center', justifyContent: 'center',
  border: `1px solid ${theme.colors.borde}`,
  borderRadius: theme.radius.md,
  background: theme.colors.superficie2,
  color: theme.colors.textSecondary, cursor: 'pointer',
  transition: 'all 0.15s',
});

export const btnIconDanger = (theme) => ({
  ...btnIcon(theme),
  background: theme.colors.errorLight,
  color: theme.colors.error,
});

export const labelStyle = (theme) => ({
  display: 'block', marginBottom: '0.3rem',
  fontSize: theme.font.sizeSm, fontWeight: 600, color: theme.colors.textSecondary,
});

// ── Default exports (dark mode) for backward compatibility ──
const _dark = getTheme('dark');
export const colors = _dark.colors;
export const glass = _dark.glass;
export const radius = _dark.radius;
export const font = _dark.font;
export const _inputStyle = inputStyle(_dark);
export const _labelStyle = labelStyle(_dark);
export const _btnPrimary = btnPrimary(_dark);
export const _btnIcon = btnIcon(_dark);
export const _btnIconDanger = btnIconDanger(_dark);
export const _selectStyle = selectStyle(_dark);
