import React, { useState } from 'react';
import { Palette, ArrowLeftRight, Grid3X3 } from 'lucide-react';
import ColorPicker from '../components/ColorPicker';
import ColorConverter from '../components/ColorConverter';
import ColorPalette from '../components/ColorPalette';
import { CommonColor, ColorValue } from '../utils/colorUtils';



type TabType = 'picker' | 'converter' | 'palette';

const ColorToolPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('picker');
  const [currentColor, setCurrentColor] = useState<ColorValue>({
    hex: '#ff0000',
    rgb: { r: 255, g: 0, b: 0 },
    hsl: { h: 0, s: 100, l: 50 }
  });


  // 处理颜色选择
  const handleColorSelect = (color: CommonColor) => {
    // 颜色选择处理逻辑
  };

  // 处理颜色转换
  const handleColorConvert = (input: string, output: string) => {
    // 颜色转换处理逻辑
  };

  // 处理颜色选择器变化
  const handleColorChange = (color: ColorValue) => {
    setCurrentColor(color);
  };

  // 处理颜色选择器
  const handleColorPick = (hex: string, rgb: string, hsl: string) => {
    // 颜色选择器处理逻辑
  };

  const tabs = [
    {
      id: 'picker' as TabType,
      label: '颜色选择器',
      icon: Palette,
      description: '可视化颜色选择工具'
    },
    {
      id: 'converter' as TabType,
      label: '颜色转换',
      icon: ArrowLeftRight,
      description: '16进制与RGB互转'
    },
    {
      id: 'palette' as TabType,
      label: '颜色对照表',
      icon: Grid3X3,
      description: '常用颜色参考'
    }
  ];

  return (
    <div className="min-h-screen py-8 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2 text-gray-900">颜色工具</h1>
          <p className="text-gray-600">
            提供颜色选择、格式转换和颜色对照等实用功能
          </p>
        </div>

        {/* 标签页导航 */}
        <div className="rounded-lg shadow-sm border mb-6 bg-white border-gray-200">
          <div className="flex flex-wrap border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={18} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* 当前标签页描述 */}
          <div className="px-6 py-3 border-b bg-gray-50 border-gray-200">
            <p className="text-sm text-gray-600">
              {tabs.find(tab => tab.id === activeTab)?.description}
            </p>
          </div>
        </div>

        {/* 标签页内容 */}
        <div className="rounded-lg shadow-sm border p-6 bg-white border-gray-200">
          {activeTab === 'picker' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2 text-gray-900">在线颜色选择器</h2>
                <p className="text-gray-600">
                  通过可视化界面选择颜色，支持HSL调节和随机颜色生成
                </p>
              </div>
              <ColorPicker 
                value={currentColor}
                onChange={handleColorChange}
                onColorChange={handleColorPick} 
              />
            </div>
          )}

          {activeTab === 'converter' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2 text-gray-900">颜色格式转换</h2>
                <p className="text-gray-600">
                  支持16进制和RGB格式之间的相互转换
                </p>
              </div>
              <ColorConverter onConvert={handleColorConvert} />
            </div>
          )}

          {activeTab === 'palette' && (
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-2 text-gray-900">颜色对照表</h2>
                <p className="text-gray-600">
                  提供常用颜色的名称、16进制和RGB值对照
                </p>
              </div>
              <ColorPalette onSelect={handleColorSelect} />
            </div>
          )}
        </div>

        {/* 功能特点 */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Palette className="text-blue-600" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">可视化选择</h3>
            </div>
            <p className="text-gray-600 text-sm">
              直观的颜色选择界面，支持饱和度、亮度和色相调节
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <ArrowLeftRight className="text-green-600" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">格式转换</h3>
            </div>
            <p className="text-gray-600 text-sm">
              快速转换16进制、RGB等不同颜色格式，一键复制结果
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Grid3X3 className="text-purple-600" size={20} />
              </div>
              <h3 className="font-semibold text-gray-900">颜色对照</h3>
            </div>
            <p className="text-gray-600 text-sm">
              提供常用颜色参考表，包含颜色名称和对应的数值
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorToolPage;