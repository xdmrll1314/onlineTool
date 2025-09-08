import React from 'react';
import { Loader2 } from 'lucide-react';
import { ToolButtonProps, ToolConfig } from '../types';

const ToolButtons: React.FC<ToolButtonProps> = ({
  tools,
  onToolClick,
  loading = false,
  disabled = false,
  className = ''
}) => {
  const handleClick = (tool: ToolConfig) => {
    if (loading || disabled || tool.disabled) return;
    onToolClick(tool);
  };

  const getButtonStyle = (tool: ToolConfig) => {
    const baseStyle = `
      flex items-center justify-center px-4 py-2 rounded-md font-medium text-sm
      transition-all duration-200 min-w-[100px]
      disabled:cursor-not-allowed
    `;

    if (tool.disabled || disabled || loading) {
      return `${baseStyle} bg-gray-200 text-gray-400`;
    }

    switch (tool.variant) {
      case 'primary':
        return `${baseStyle} bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md`;
      case 'secondary':
        return `${baseStyle} bg-gray-600 hover:bg-gray-700 text-white shadow-sm hover:shadow-md`;
      case 'success':
        return `${baseStyle} bg-green-600 hover:bg-green-700 text-white shadow-sm hover:shadow-md`;
      case 'warning':
        return `${baseStyle} bg-yellow-600 hover:bg-yellow-700 text-white shadow-sm hover:shadow-md`;
      case 'danger':
        return `${baseStyle} bg-red-600 hover:bg-red-700 text-white shadow-sm hover:shadow-md`;
      case 'outline':
        return `${baseStyle} border-2 border-blue-600 text-blue-600 hover:bg-blue-50`;
      default:
        return `${baseStyle} bg-gray-100 text-gray-700 hover:bg-gray-200`;
    }
  };

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => handleClick(tool)}
          disabled={tool.disabled || disabled || loading}
          className={getButtonStyle(tool)}
          title={tool.description}
        >
          {loading && tool.id === 'current' ? (
            <>
              <Loader2 size={16} className="mr-2 animate-spin" />
              处理中...
            </>
          ) : (
            <>
              {tool.icon && (
                <span className="mr-2">{tool.icon}</span>
              )}
              {tool.label}
            </>
          )}
        </button>
      ))}
    </div>
  );
};

export default ToolButtons;