import React, { useState } from 'react';
import { hexToRgb, rgbToHex, isValidHex, isValidRGB, getColorValue } from '../utils/colorUtils';
import { ArrowRightLeft, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ColorConverterProps {
  onConvert?: (input: string, output: string, operation: string) => void;
}

const ColorConverter: React.FC<ColorConverterProps> = ({ onConvert }) => {
  const [hexInput, setHexInput] = useState('#FF0000');
  const [rgbR, setRgbR] = useState(255);
  const [rgbG, setRgbG] = useState(0);
  const [rgbB, setRgbB] = useState(0);
  const [hexResult, setHexResult] = useState('');
  const [rgbResult, setRgbResult] = useState('');
  const [copiedHex, setCopiedHex] = useState(false);
  const [copiedRgb, setCopiedRgb] = useState(false);

  // 16进制转RGB
  const convertHexToRgb = () => {
    if (!isValidHex(hexInput)) {
      toast.error('请输入有效的16进制颜色代码');
      return;
    }

    const rgb = hexToRgb(hexInput);
    if (rgb) {
      const result = `RGB(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      setRgbResult(result);
      onConvert?.(hexInput, result, 'hex-to-rgb');
      toast.success('转换成功！');
    } else {
      toast.error('转换失败，请检查输入格式');
    }
  };

  // RGB转16进制
  const convertRgbToHex = () => {
    if (!isValidRGB(rgbR, rgbG, rgbB)) {
      toast.error('请输入有效的RGB值 (0-255)');
      return;
    }

    const hex = rgbToHex(rgbR, rgbG, rgbB);
    setHexResult(hex);
    const input = `RGB(${rgbR}, ${rgbG}, ${rgbB})`;
    onConvert?.(input, hex, 'rgb-to-hex');
    toast.success('转换成功！');
  };

  // 复制到剪贴板
  const copyToClipboard = async (text: string, type: 'hex' | 'rgb') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'hex') {
        setCopiedHex(true);
        setTimeout(() => setCopiedHex(false), 2000);
      } else {
        setCopiedRgb(true);
        setTimeout(() => setCopiedRgb(false), 2000);
      }
      toast.success('已复制到剪贴板');
    } catch (err) {
      toast.error('复制失败');
    }
  };

  // 预览颜色
  const getPreviewColor = (type: 'hex' | 'rgb') => {
    if (type === 'hex' && isValidHex(hexInput)) {
      return hexInput;
    } else if (type === 'rgb' && isValidRGB(rgbR, rgbG, rgbB)) {
      return rgbToHex(rgbR, rgbG, rgbB);
    }
    return '#FFFFFF';
  };

  return (
    <div className="space-y-6">
      {/* 16进制转RGB */}
      <div className="p-6 rounded-lg border shadow-sm bg-white border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <div 
            className="w-12 h-12 lg:w-16 lg:h-16 rounded border border-gray-300"
            style={{ backgroundColor: getPreviewColor('hex') }}
          />
          16进制转RGB
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              16进制颜色代码
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                placeholder="#FF0000 或 FF0000"
                className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono border-gray-300 bg-white text-gray-900"
              />
              <button
                onClick={convertHexToRgb}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
              >
                <ArrowRightLeft size={16} />
                转换
              </button>
            </div>
          </div>
          
          {rgbResult && (
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                RGB结果
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={rgbResult}
                  readOnly
                  className="flex-1 px-3 py-2 border rounded-lg font-mono border-gray-300 bg-gray-50 text-gray-900"
                />
                <button
                  onClick={() => copyToClipboard(rgbResult, 'rgb')}
                  className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  title="复制"
                >
                  {copiedRgb ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RGB转16进制 */}
      <div className="p-6 rounded-lg border shadow-sm bg-white border-gray-200">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <div 
            className="w-12 h-12 lg:w-16 lg:h-16 rounded border border-gray-300"
            style={{ backgroundColor: getPreviewColor('rgb') }}
          />
          RGB转16进制
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              RGB颜色值
            </label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              <div>
                <label className="block text-xs mb-1 text-gray-600">R (红)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgbR}
                  onChange={(e) => setRgbR(Math.max(0, Math.min(255, parseInt(e.target.value) || 0)))}
                  className="w-full px-2 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">G (绿)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgbG}
                  onChange={(e) => setRgbG(Math.max(0, Math.min(255, parseInt(e.target.value) || 0)))}
                  className="w-full px-2 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs mb-1 text-gray-600">B (蓝)</label>
                <input
                  type="number"
                  min="0"
                  max="255"
                  value={rgbB}
                  onChange={(e) => setRgbB(Math.max(0, Math.min(255, parseInt(e.target.value) || 0)))}
                  className="w-full px-2 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent border-gray-300 bg-white text-gray-900"
                />
              </div>
            </div>
            <button
              onClick={convertRgbToHex}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowRightLeft size={16} />
              转换为16进制
            </button>
          </div>
          
          {hexResult && (
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                16进制结果
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={hexResult}
                  readOnly
                  className="flex-1 px-3 py-2 border rounded-lg font-mono border-gray-300 bg-gray-50 text-gray-900"
                />
                <button
                  onClick={() => copyToClipboard(hexResult, 'hex')}
                  className="px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                  title="复制"
                >
                  {copiedHex ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 快速转换示例 */}
      <div className="p-4 rounded-lg border bg-blue-50 border-blue-200">
        <h4 className="text-sm font-semibold mb-2 text-blue-800">格式说明</h4>
        <div className="text-sm space-y-1 text-blue-700">
          <div><strong>16进制格式：</strong> #FF0000 或 FF0000</div>
          <div><strong>RGB格式：</strong> 每个值范围 0-255</div>
          <div><strong>常用颜色：</strong> 红色 #FF0000, 绿色 #00FF00, 蓝色 #0000FF</div>
        </div>
      </div>
    </div>
  );
};

export default ColorConverter;