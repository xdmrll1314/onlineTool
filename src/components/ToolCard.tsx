import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ToolCardProps } from '../types';

const ToolCard: React.FC<ToolCardProps> = ({
  title,
  description,
  icon,
  path,
  features,
  color = 'blue'
}) => {
  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: {
        bg: 'from-blue-500 to-blue-600',
        text: 'text-blue-600',
        border: 'border-blue-200',
        hover: 'hover:border-blue-300'
      },
      green: {
        bg: 'from-green-500 to-green-600',
        text: 'text-green-600',
        border: 'border-green-200',
        hover: 'hover:border-green-300'
      },
      purple: {
        bg: 'from-purple-500 to-purple-600',
        text: 'text-purple-600',
        border: 'border-purple-200',
        hover: 'hover:border-purple-300'
      },
      orange: {
        bg: 'from-orange-500 to-orange-600',
        text: 'text-orange-600',
        border: 'border-orange-200',
        hover: 'hover:border-orange-300'
      },
      red: {
        bg: 'from-red-500 to-red-600',
        text: 'text-red-600',
        border: 'border-red-200',
        hover: 'hover:border-red-300'
      }
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const colors = getColorClasses(color);

  return (
    <Link to={path} className="block group">
      <div className={`
        bg-white rounded-lg border-2 ${colors.border} ${colors.hover}
        p-6 transition-all duration-200 hover:shadow-lg hover:-translate-y-1
        group-hover:shadow-xl
      `}>
        {/* 图标和标题 */}
        <div className="flex items-center space-x-4 mb-4">
          <div className={`
            w-12 h-12 rounded-lg bg-gradient-to-r ${colors.bg}
            flex items-center justify-center text-white text-xl
          `}>
            {icon}
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {description}
            </p>
          </div>
          <ArrowRight 
            size={20} 
            className="text-gray-400 group-hover:text-blue-600 transition-colors transform group-hover:translate-x-1" 
          />
        </div>

        {/* 功能列表 */}
        {features && features.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-gray-700">
              主要功能：
            </h4>
            <div className="flex flex-wrap gap-2">
              {features.map((feature, index) => (
                <span
                  key={index}
                  className={`
                    inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    bg-gray-100 ${colors.text}
                  `}
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

export default ToolCard;