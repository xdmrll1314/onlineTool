import React, { useState, useEffect, useRef } from 'react';
import { ColorValue, RGBColor, HSLColor, hslToRgb, rgbToHex, rgbToHsl } from '../utils/colorUtils';
import { Shuffle } from 'lucide-react';

interface ColorPickerProps {
  value?: ColorValue;
  onChange?: (color: ColorValue) => void;
  onColorChange?: (hex: string, rgb: string, hsl: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ 
  value = { hex: '#ff0000', rgb: { r: 255, g: 0, b: 0 }, hsl: { h: 0, s: 100, l: 50 } }, 
  onChange, 
  onColorChange 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragType, setDragType] = useState<'saturation' | 'hue' | null>(null);
  const saturationRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);

  // 处理饱和度和亮度选择
  const handleSaturationMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragType('saturation');
    handleSaturationMove(e);
  };

  const handleSaturationMove = (e: React.MouseEvent | MouseEvent) => {
    if (!saturationRef.current) return;
    
    const rect = saturationRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    
    const s = Math.round((x / rect.width) * 100);
    const l = Math.round(100 - (y / rect.height) * 100);
    
    const newHsl: HSLColor = { ...value.hsl, s, l };
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    
    const newColor = {
      hex: newHex,
      rgb: newRgb,
      hsl: newHsl
    };
    
    onChange?.(newColor);
    onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
  };

  // 处理色相选择
  const handleHueMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragType('hue');
    handleHueMove(e);
  };

  const handleHueMove = (e: React.MouseEvent | MouseEvent) => {
    if (!hueRef.current) return;
    
    const rect = hueRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const h = Math.round((x / rect.width) * 360);
    
    const newHsl: HSLColor = { ...value.hsl, h };
    const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    
    const newColor = {
      hex: newHex,
      rgb: newRgb,
      hsl: newHsl
    };
    
    onChange?.(newColor);
    onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
  };

  // 鼠标事件处理
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      if (dragType === 'saturation') {
        handleSaturationMove(e);
      } else if (dragType === 'hue') {
        handleHueMove(e);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragType(null);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragType]);

  // 生成随机颜色
  const generateRandomColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = Math.floor(Math.random() * 100);
    const l = Math.floor(Math.random() * 100);
    
    const newHsl: HSLColor = { h, s, l };
    const newRgb = hslToRgb(h, s, l);
    const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    
    const newColor = {
      hex: newHex,
      rgb: newRgb,
      hsl: newHsl
    };
    
    onChange?.(newColor);
    onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
  };

  return (
    <div className="space-y-6">
      {/* 颜色预览 */}
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div 
          className="w-32 h-32 sm:w-40 sm:h-40 rounded-xl border-2 border-gray-300 shadow-lg flex-shrink-0"
          style={{ backgroundColor: value.hex }}
        />
        <div className="flex-1 text-center sm:text-left">
          <div className="text-2xl font-bold text-gray-800 mb-2">{value.hex}</div>
          <div className="text-base text-gray-600 mb-1">
            RGB({value.rgb.r}, {value.rgb.g}, {value.rgb.b})
          </div>
          <div className="text-base text-gray-600">
            HSL({value.hsl.h}°, {value.hsl.s}%, {value.hsl.l}%)
          </div>
        </div>
        <button
          onClick={generateRandomColor}
          className="p-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors shadow-md flex-shrink-0"
          title="生成随机颜色"
        >
          <Shuffle size={24} />
        </button>
      </div>

      {/* 饱和度和亮度选择器 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">饱和度和亮度</label>
        <div 
          ref={saturationRef}
          className="relative w-full h-48 rounded-lg cursor-crosshair border border-gray-300"
          style={{
            background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${value.hsl.h}, 100%, 50%))`
          }}
          onMouseDown={handleSaturationMouseDown}
        >
          {/* 选择器指示点 */}
          <div
            className="absolute w-4 h-4 border-2 border-white rounded-full shadow-lg transform -translate-x-2 -translate-y-2 pointer-events-none"
            style={{
              left: `${value.hsl.s}%`,
              top: `${100 - value.hsl.l}%`,
              backgroundColor: value.hex
            }}
          />
        </div>
      </div>

      {/* 色相选择器 */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">色相</label>
        <div 
          ref={hueRef}
          className="relative w-full h-6 rounded-lg cursor-pointer border border-gray-300"
          style={{
            background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)'
          }}
          onMouseDown={handleHueMouseDown}
        >
          {/* 色相指示器 */}
          <div
            className="absolute w-2 h-8 bg-white border-gray-400 border rounded transform -translate-x-1 -translate-y-1 pointer-events-none shadow-sm"
            style={{
              left: `${(value.hsl.h / 360) * 100}%`
            }}
          />
        </div>
      </div>

      {/* 数值输入 */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">H (色相)</label>
          <input
            type="number"
            min="0"
            max="360"
            value={value.hsl.h}
            onChange={(e) => {
              const h = Math.max(0, Math.min(360, parseInt(e.target.value) || 0));
              const newHsl: HSLColor = { ...value.hsl, h };
              const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
              const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
              const newColor = { hex: newHex, rgb: newRgb, hsl: newHsl };
              onChange?.(newColor);
              onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
            }}
            className="w-full px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">S (饱和度)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={value.hsl.s}
            onChange={(e) => {
              const s = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
              const newHsl: HSLColor = { ...value.hsl, s };
              const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
              const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
              const newColor = { hex: newHex, rgb: newRgb, hsl: newHsl };
              onChange?.(newColor);
              onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
            }}
            className="w-full px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">L (亮度)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={value.hsl.l}
            onChange={(e) => {
              const l = Math.max(0, Math.min(100, parseInt(e.target.value) || 0));
              const newHsl: HSLColor = { ...value.hsl, l };
              const newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
              const newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
              const newColor = { hex: newHex, rgb: newRgb, hsl: newHsl };
              onChange?.(newColor);
              onColorChange?.(newHex, `rgb(${newRgb.r}, ${newRgb.g}, ${newRgb.b})`, `hsl(${newHsl.h}, ${newHsl.s}%, ${newHsl.l}%)`);
            }}
            className="w-full px-2 py-1 text-sm border rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
          />
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;