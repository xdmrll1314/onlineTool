import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, Code, Lock, Palette, Clock, Hash, Upload, Calculator, FileVideo} from 'lucide-react';
import { MenuItem } from '../types';

const Header: React.FC = () => {
  const location = useLocation();

  const menuItems: MenuItem[] = [
    {
      id: 'home',
      label: '首页',
      path: '/',
      icon: 'Home'
    },
    {
      id: 'json',
      label: 'JSON工具',
      path: '/json',
      icon: 'FileText'
    },
    {
      id: 'encode',
      label: '编码工具',
      path: '/encode',
      icon: 'Code'
    },
    {
      id: 'encrypt',
      label: '加密工具',
      path: '/encrypt',
      icon: 'Lock'
    },
    {
      id: 'color',
      label: '颜色工具',
      path: '/color',
      icon: 'Palette'
    },
    {
      id: 'timestamp',
      label: '时间戳',
      path: '/timestamp',
      icon: 'Clock'
    },
    {
      id: 'uuid',
      label: 'UUID',
      path: '/uuid',
      icon: 'Hash'
    },
    {
      id: 'file',
      label: '文件上传',
      path: '/file',
      icon: 'Upload'
    },
    {
      id: 'calculator',
      label: '计算器',
      path: '/calculator',
      icon: 'Calculator'
    },
    {
      id: 'svga',
      label: 'SVGA预览',
      path: '/svga',
      icon: 'FileVideo'
    }
  ];

  const getIcon = (iconName: string) => {
    const iconProps = { size: 18, className: 'mr-2' };
    switch (iconName) {
      case 'Home':
        return <Home {...iconProps} />;
      case 'FileText':
        return <FileText {...iconProps} />;
      case 'Code':
        return <Code {...iconProps} />;
      case 'Lock':
        return <Lock {...iconProps} />;
      case 'Palette':
        return <Palette {...iconProps} />;
      case 'Clock':
        return <Clock {...iconProps} />;
      case 'Hash':
        return <Hash {...iconProps} />;
      case 'Upload':
        return <Upload {...iconProps} />;
      case 'Calculator':
        return <Calculator {...iconProps} />;
      case 'FileVideo':
        return <FileVideo {...iconProps} />;
      default:
        return null;
    }
  };

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200 backdrop-blur-sm bg-white/95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo和标题 */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">
                在线工具箱
              </h1>
            </Link>
          </div>

          {/* 导航菜单 */}
          <nav className="hidden md:flex space-x-1">
            {menuItems.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className={`
                  flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200
                  ${
                    isActive(item.path)
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }
                `}
              >
                {getIcon(item.icon)}
                {item.label}
              </Link>
            ))}
          </nav>


        </div>
      </div>

      {/* 移动端导航菜单 */}
      <div className="md:hidden border-t border-gray-200">
        <div className="px-2 pt-2 pb-3 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              className={`
                flex items-center px-3 py-2 rounded-md text-base font-medium transition-colors duration-200
                ${
                  isActive(item.path)
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }
              `}
            >
              {getIcon(item.icon)}
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;