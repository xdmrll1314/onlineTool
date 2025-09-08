import React from 'react';
import { InputAreaProps } from '../types';

const InputArea: React.FC<InputAreaProps> = ({
  value,
  onChange,
  placeholder = '请输入内容...',
  label,
  disabled = false,
  rows = 8,
  className = ''
}) => {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          rows={rows}
          className={`
            w-full px-3 py-2 border border-gray-300 rounded-md
            bg-white text-gray-900
            placeholder-gray-500
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            disabled:bg-gray-100 disabled:cursor-not-allowed
            resize-y min-h-[120px] font-mono text-sm
            transition-colors duration-200
          `}
        />
        {value && (
          <div className="absolute top-2 right-2 text-xs text-gray-500 bg-white px-1 rounded">
            {value.length} 字符
          </div>
        )}
      </div>
    </div>
  );
};

export default InputArea;