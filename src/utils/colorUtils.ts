// 颜色相关类型定义
export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface HSLColor {
  h: number;
  s: number;
  l: number;
}

export interface ColorValue {
  hex: string;
  rgb: RGBColor;
  hsl: HSLColor;
}

export interface CommonColor {
  name: string;
  hex: string;
  rgb: RGBColor;
}

// 16进制转RGB
export const hexToRgb = (hex: string): RGBColor | null => {
  // 移除#号
  const cleanHex = hex.replace('#', '');
  
  // 支持3位和6位16进制
  let fullHex = cleanHex;
  if (cleanHex.length === 3) {
    fullHex = cleanHex.split('').map(char => char + char).join('');
  }
  
  const result = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(fullHex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
};

// RGB转16进制
export const rgbToHex = (r: number, g: number, b: number): string => {
  const toHex = (n: number) => {
    const hex = Math.round(Math.max(0, Math.min(255, n))).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

// RGB转HSL
export const rgbToHsl = (r: number, g: number, b: number): HSLColor => {
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
};

// HSL转RGB
export const hslToRgb = (h: number, s: number, l: number): RGBColor => {
  h /= 360;
  s /= 100;
  l /= 100;
  
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1/6) return p + (q - p) * 6 * t;
    if (t < 1/2) return q;
    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
    return p;
  };

  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }

  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255)
  };
};

// 获取完整的颜色值对象
export const getColorValue = (hex: string): ColorValue | null => {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  
  return {
    hex: hex.startsWith('#') ? hex.toUpperCase() : `#${hex}`.toUpperCase(),
    rgb,
    hsl
  };
};

// 常用颜色对照表
export const commonColors: CommonColor[] = [
  { name: '红色', hex: '#FF0000', rgb: { r: 255, g: 0, b: 0 } },
  { name: '绿色', hex: '#00FF00', rgb: { r: 0, g: 255, b: 0 } },
  { name: '蓝色', hex: '#0000FF', rgb: { r: 0, g: 0, b: 255 } },
  { name: '黄色', hex: '#FFFF00', rgb: { r: 255, g: 255, b: 0 } },
  { name: '紫色', hex: '#800080', rgb: { r: 128, g: 0, b: 128 } },
  { name: '橙色', hex: '#FFA500', rgb: { r: 255, g: 165, b: 0 } },
  { name: '粉色', hex: '#FFC0CB', rgb: { r: 255, g: 192, b: 203 } },
  { name: '棕色', hex: '#A52A2A', rgb: { r: 165, g: 42, b: 42 } },
  { name: '灰色', hex: '#808080', rgb: { r: 128, g: 128, b: 128 } },
  { name: '黑色', hex: '#000000', rgb: { r: 0, g: 0, b: 0 } },
  { name: '白色', hex: '#FFFFFF', rgb: { r: 255, g: 255, b: 255 } },
  { name: '深红', hex: '#8B0000', rgb: { r: 139, g: 0, b: 0 } },
  { name: '深绿', hex: '#006400', rgb: { r: 0, g: 100, b: 0 } },
  { name: '深蓝', hex: '#00008B', rgb: { r: 0, g: 0, b: 139 } },
  { name: '浅红', hex: '#FFB6C1', rgb: { r: 255, g: 182, b: 193 } },
  { name: '浅绿', hex: '#90EE90', rgb: { r: 144, g: 238, b: 144 } },
  { name: '浅蓝', hex: '#ADD8E6', rgb: { r: 173, g: 216, b: 230 } },
  { name: '青色', hex: '#00FFFF', rgb: { r: 0, g: 255, b: 255 } },
  { name: '洋红', hex: '#FF00FF', rgb: { r: 255, g: 0, b: 255 } },
  { name: '石灰色', hex: '#32CD32', rgb: { r: 50, g: 205, b: 50 } },
  { name: '金色', hex: '#FFD700', rgb: { r: 255, g: 215, b: 0 } },
  { name: '银色', hex: '#C0C0C0', rgb: { r: 192, g: 192, b: 192 } },
  { name: '海军蓝', hex: '#000080', rgb: { r: 0, g: 0, b: 128 } },
  { name: '橄榄色', hex: '#808000', rgb: { r: 128, g: 128, b: 0 } },
  { name: '栗色', hex: '#800000', rgb: { r: 128, g: 0, b: 0 } }
];

// 验证16进制颜色格式
export const isValidHex = (hex: string): boolean => {
  const cleanHex = hex.replace('#', '');
  return /^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(cleanHex);
};

// 验证RGB值
export const isValidRGB = (r: number, g: number, b: number): boolean => {
  return [r, g, b].every(val => val >= 0 && val <= 255 && Number.isInteger(val));
};

// 生成随机颜色
export const generateRandomColor = (): ColorValue => {
  const r = Math.floor(Math.random() * 256);
  const g = Math.floor(Math.random() * 256);
  const b = Math.floor(Math.random() * 256);
  const hex = rgbToHex(r, g, b);
  const hsl = rgbToHsl(r, g, b);
  
  return { hex, rgb: { r, g, b }, hsl };
};