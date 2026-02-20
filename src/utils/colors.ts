// Vibrant color palette for wheel slices
export const WHEEL_COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#45B7D1', // Sky Blue
  '#96CEB4', // Mint
  '#FFEAA7', // Yellow
  '#DDA0DD', // Plum
  '#98D8C8', // Seafoam
  '#F7DC6F', // Gold
  '#BB8FCE', // Purple
  '#85C1E9', // Light Blue
  '#F8B500', // Amber
  '#FF8C94', // Coral
  '#A3E4D7', // Turquoise
  '#FAD7A0', // Peach
  '#D7BDE2', // Lavender
  '#AED6F1', // Powder Blue
]

// Corporate theme colors
export const CORPORATE_COLORS = [
  '#2C3E50', // Dark Blue
  '#34495E', // Gray Blue
  '#1ABC9C', // Teal
  '#16A085', // Green
  '#3498DB', // Blue
  '#2980B9', // Dark Blue
  '#9B59B6', // Purple
  '#8E44AD', // Dark Purple
]

// Minimal theme colors
export const MINIMAL_COLORS = [
  '#2D2D2D',
  '#4A4A4A',
  '#6B6B6B',
  '#8C8C8C',
  '#ADADAD',
  '#CECECE',
]

export function getColorForIndex(index: number, theme: 'fun' | 'corporate' | 'minimal' = 'fun'): string {
  const colors = theme === 'corporate' ? CORPORATE_COLORS : theme === 'minimal' ? MINIMAL_COLORS : WHEEL_COLORS
  return colors[index % colors.length]
}

// Generate initials from name
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
}

// Generate contrasting text color
export function getContrastColor(bgColor: string): string {
  const hex = bgColor.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#000000' : '#FFFFFF'
}
