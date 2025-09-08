import React, { useState } from 'react';
import { commonColors, CommonColor } from '../utils/colorUtils';
import { Copy, Check, Search } from 'lucide-react';
import { toast } from 'sonner';

interface ColorPaletteProps {
  onSelect?: (color: CommonColor) => void;
}

const ColorPalette: React.FC<ColorPaletteProps> = ({ onSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  // 过滤颜色
  const filteredColors = commonColors.filter(color =>
    color.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    color.hex.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 复制颜色值
  const copyColor = async (value: string, colorName: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedColor(value);
      setTimeout(() => setCopiedColor(null), 2000);
      toast.success(`已复制 ${colorName} 的颜色值`);
    } catch (err) {
      toast.error('复制失败');
    }
  };

  // 选择颜色
  const handleColorSelect = (color: CommonColor) => {
    onSelect?.(color);
    toast.success(`已选择颜色：${color.name}`);
  };

  return (
    <div className="space-y-4">
      {/* 搜索框 */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="搜索颜色名称或16进制值..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900 placeholder-gray-500"
        />
      </div>

      {/* 颜色网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredColors.map((color) => (
          <div
            key={color.hex}
            className="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer bg-white border-gray-200"
            onClick={() => handleColorSelect(color)}
          >
            {/* 颜色预览 */}
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-12 h-12 rounded-lg border-2 border-gray-300 shadow-sm flex-shrink-0"
                style={{ backgroundColor: color.hex }}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate text-gray-800">{color.name}</h3>
                <p className="text-sm text-gray-600">{color.hex}</p>
              </div>
            </div>

            {/* 颜色值信息 */}
            <div className="space-y-2">
              {/* 16进制值 */}
              <div className="flex items-center justify-between rounded px-3 py-2 bg-gray-50">
                <div>
                  <span className="text-xs text-gray-600">HEX</span>
                  <div className="font-mono text-sm text-gray-900">{color.hex}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyColor(color.hex, color.name);
                  }}
                  className="p-1 transition-colors text-gray-500 hover:text-gray-700"
                  title="复制16进制值"
                >
                  {copiedColor === color.hex ? (
                    <Check size={16} className="text-green-500" />
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>

              {/* RGB值 */}
              <div className="flex items-center justify-between rounded px-3 py-2 bg-gray-50">
                <div>
                  <span className="text-xs text-gray-600">RGB</span>
                  <div className="font-mono text-sm text-gray-900">
                    {color.rgb.r}, {color.rgb.g}, {color.rgb.b}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    const rgbValue = `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})`;
                    copyColor(rgbValue, color.name);
                  }}
                  className="p-1 transition-colors text-gray-500 hover:text-gray-700"
                  title="复制RGB值"
                >
                  {copiedColor === `rgb(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b})` ? (
                    <Check size={16} className="text-green-500" />
                  ) : (
                    <Copy size={16} />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 无搜索结果 */}
      {filteredColors.length === 0 && (
        <div className="text-center py-8">
          <div className="mb-2 text-gray-500">未找到匹配的颜色</div>
          <div className="text-sm text-gray-400">
            尝试搜索颜色名称（如"红色"）或16进制值（如"#FF0000"）
          </div>
        </div>
      )}

      {/* 使用说明 */}
      <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
        <h4 className="text-sm font-semibold mb-2 text-blue-800">使用说明</h4>
        <div className="text-sm space-y-1 text-blue-700">
          <div>• 点击颜色卡片可选择该颜色</div>
          <div>• 点击复制按钮可复制颜色值到剪贴板</div>
          <div>• 支持按颜色名称或16进制值搜索</div>
          <div>• 提供常用的 {commonColors.length} 种颜色参考</div>
        </div>
      </div>

      {/* 颜色统计 */}
      <div className="text-center text-sm text-gray-500">
        显示 {filteredColors.length} / {commonColors.length} 种颜色
      </div>
    </div>
  );
};

export default ColorPalette;