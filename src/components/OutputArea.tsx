import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { OutputAreaProps } from '../types';

const OutputArea: React.FC<OutputAreaProps> = ({
  value,
  label,
  placeholder = '处理结果将显示在这里...',
  rows = 8,
  className = '',
  isHtml = false
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value) return;
    
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('复制失败:', err);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            {label}
          </label>
          {value && (
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1 px-2 py-1 text-xs text-gray-600 hover:text-gray-900 transition-colors duration-200"
              title="复制到剪贴板"
            >
              {copied ? (
                <>
                  <Check size={14} className="text-green-500" />
                  <span className="text-green-500">已复制</span>
                </>
              ) : (
                <>
                  <Copy size={14} />
                  <span>复制</span>
                </>
              )}
            </button>
          )}
        </div>
      )}
      <div className="relative">
        {isHtml && value ? (
          <div
            className={`
              w-full px-3 py-2 border border-gray-300 rounded-md
              bg-gray-50 text-gray-900
              font-mono text-sm overflow-auto
              min-h-[120px]
            `}
            style={{ height: `${rows * 1.5}rem` }}
            dangerouslySetInnerHTML={{ __html: value }}
          />
        ) : (
          <textarea
            value={value || ''}
            placeholder={placeholder}
            readOnly
            rows={rows}
            className={`
              w-full px-3 py-2 border border-gray-300 rounded-md
              bg-gray-50 text-gray-900
              placeholder-gray-500
              resize-y min-h-[120px] font-mono text-sm
              cursor-text select-all
              transition-colors duration-200
            `}
          />
        )}
        {value && (
          <div className="absolute top-2 right-2 text-xs text-gray-500 bg-gray-50 px-1 rounded">
            {value.length} 字符
          </div>
        )}
      </div>
    </div>
  );
};

export default OutputArea;