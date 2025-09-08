import React from 'react';
import { FileText, Code, Lock, Palette, Zap, Shield, Clock, Hash, Calculator, FileVideo, User } from 'lucide-react';
import ToolCard from '../components/ToolCard';

const Home: React.FC = () => {
  const toolCategories = [
    {
      title: 'JSON工具',
      description: '格式化、压缩和验证JSON数据',
      icon: <FileText />,
      path: '/json',
      color: 'blue',
      features: ['JSON格式化', 'JSON压缩', 'JSON验证', '语法高亮']
    },
    {
      title: '编码工具',
      description: 'URL和Base64编解码工具',
      icon: <Code />,
      path: '/encode',
      color: 'green',
      features: ['URL编解码', 'Base64编解码', 'HTML实体编解码', 'Unicode编解码']
    },
    {
      title: '加密工具',
      description: 'MD5和SHA系列加密工具',
      icon: <Lock />,
      path: '/encrypt',
      color: 'purple',
      features: ['MD5加密', 'SHA1加密', 'SHA256加密', '安全哈希']
    },
    {
      title: '颜色工具',
      description: '颜色选择、转换和对照工具',
      icon: <Palette />,
      path: '/color',
      color: 'pink',
      features: ['颜色选择器', '16进制转RGB', '颜色对照表', '随机颜色']
    },
    {
      title: '时间戳工具',
      description: '时间戳转换和处理工具',
      icon: <Clock />,
      path: '/timestamp',
      color: 'indigo',
      features: ['当前时间戳', '时间戳转日期', '日期转时间戳', '相对时间']
    },
    {
      title: 'UUID生成',
      description: 'UUID生成和验证工具',
      icon: <Hash />,
      path: '/uuid',
      color: 'teal',
      features: ['UUID v4生成', '批量生成', 'UUID验证', '格式转换']
    },
    {
      title: '计算器工具',
      description: '功能强大的在线计算器',
      icon: <Calculator />,
      path: '/calculator',
      color: 'orange',
      features: ['基本运算', '科学计算', '历史记录', '键盘支持']
    },
    {
      title: 'SVGA预览',
      description: 'SVGA动画文件预览和播放工具',
      icon: <FileVideo />,
      path: '/svga',
      color: 'red',
      features: ['SVGA播放', '动画控制', '文件信息', '拖拽上传']
    },
    {
      title: '用户资料生成',
      description: '随机生成用户资料信息',
      icon: <User />,
      path: '/user-profile',
      color: 'cyan',
      features: ['随机生成', '批量生成', '多种格式', '一键复制']
    }
  ];

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: '快速处理',
      description: '所有工具都在本地运行，无需上传数据，处理速度快'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: '隐私安全',
      description: '数据不会离开您的浏览器，完全保护您的隐私安全'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              在线工具箱
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-8">
              简单易用的在线开发工具集合
            </p>
            <p className="text-lg text-blue-200 max-w-2xl mx-auto">
              提供JSON处理、编码转换、加密工具等常用开发工具，所有操作都在本地完成，保护您的数据安全
            </p>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            工具分类
          </h2>
          <p className="text-lg text-gray-600">
            选择您需要的工具类别开始使用
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-16">
          {toolCategories.map((tool, index) => (
            <ToolCard
              key={index}
              title={tool.title}
              description={tool.description}
              icon={tool.icon}
              path={tool.path}
              color={tool.color}
              features={tool.features}
            />
          ))}
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              为什么选择我们？
            </h3>
            <p className="text-gray-600">
              专注于提供高效、安全、易用的在线工具
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 text-blue-600 rounded-lg mb-4">
                  {feature.icon}
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h4>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;