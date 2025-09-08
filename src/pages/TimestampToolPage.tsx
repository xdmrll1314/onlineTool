import React, { useState, useEffect } from 'react';
import { Clock, Calendar, Copy, RefreshCw } from 'lucide-react';
import {
  getCurrentTimestamp,
  timestampToDate,
  dateToTimestamp,
  isValidTimestamp,
  getRelativeTime,
  formatTimestamp,
  TimestampType,
  DateFormatOptions
} from '../utils/timestampTools';


const TimestampToolPage: React.FC = () => {
  // 当前时间戳状态
  const [currentTimestamp, setCurrentTimestamp] = useState({
    seconds: getCurrentTimestamp('seconds'),
    milliseconds: getCurrentTimestamp('milliseconds')
  });

  // 时间戳转日期状态
  const [timestampInput, setTimestampInput] = useState('');
  const [timestampType, setTimestampType] = useState<TimestampType>('milliseconds');
  const [timestampResult, setTimestampResult] = useState('');
  const [timestampPureResult, setTimestampPureResult] = useState<string>(''); // 用于复制的纯日期结果
  const [timestampError, setTimestampError] = useState('');

  // 日期转时间戳状态
  const [dateInput, setDateInput] = useState('');
  const [dateOutputType, setDateOutputType] = useState<TimestampType>('milliseconds');
  const [dateResult, setDateResult] = useState('');
  const [datePureResult, setDatePureResult] = useState<number>(0); // 用于复制的原始时间戳
  const [dateError, setDateError] = useState('');

  // 格式选项
  const [dateFormat, setDateFormat] = useState<DateFormatOptions>({
    includeTime: true,
    includeSeconds: true,
    format: 'YYYY-MM-DD'
  });



  // 更新当前时间戳
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTimestamp({
        seconds: getCurrentTimestamp('seconds'),
        milliseconds: getCurrentTimestamp('milliseconds')
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 时间戳转日期
  const handleTimestampConvert = () => {
    try {
      setTimestampError('');
      const timestamp = parseInt(timestampInput);
      
      if (!timestampInput.trim()) {
        setTimestampError('请输入时间戳');
        return;
      }

      if (isNaN(timestamp)) {
        setTimestampError('请输入有效的数字');
        return;
      }

      if (!isValidTimestamp(timestamp, timestampType)) {
        setTimestampError('无效的时间戳');
        return;
      }

      const result = timestampToDate(timestamp, timestampType, dateFormat);
      const relativeTime = getRelativeTime(timestamp, timestampType);
      const fullResult = `${result} (${relativeTime})`;
      
      setTimestampResult(fullResult);
      setTimestampPureResult(result); // 保存纯日期结果用于复制
      

    } catch (error) {
      setTimestampError(error instanceof Error ? error.message : '转换失败');
      setTimestampResult('');
    }
  };

  // 日期转时间戳
  const handleDateConvert = () => {
    try {
      setDateError('');
      
      if (!dateInput.trim()) {
        setDateError('请输入日期');
        return;
      }

      const timestamp = dateToTimestamp(dateInput, dateOutputType);
      const formattedResult = formatTimestamp(timestamp);
      
      setDateResult(formattedResult);
      setDatePureResult(timestamp); // 保存原始时间戳用于复制
      

    } catch (error) {
      setDateError(error instanceof Error ? error.message : '转换失败');
      setDateResult('');
    }
  };

  // 复制到剪贴板
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  // 使用当前时间戳
  const useCurrentTimestamp = (type: TimestampType) => {
    const timestamp = type === 'seconds' ? currentTimestamp.seconds : currentTimestamp.milliseconds;
    setTimestampInput(timestamp.toString());
    setTimestampType(type);
  };

  // 使用当前时间
  const useCurrentDate = () => {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm format
    setDateInput(dateStr);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">时间戳工具</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            提供时间戳与日期之间的相互转换，支持秒级和毫秒级时间戳
          </p>
        </div>

        {/* 当前时间戳 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            当前时间戳
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">秒级时间戳</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => useCurrentTimestamp('seconds')}
                    className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                  >
                    使用
                  </button>
                  <button
                    onClick={() => copyToClipboard(currentTimestamp.seconds.toString())}
                    className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="text-lg font-mono text-gray-900">
                {formatTimestamp(currentTimestamp.seconds)}
              </div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">毫秒级时间戳</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => useCurrentTimestamp('milliseconds')}
                    className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                  >
                    使用
                  </button>
                  <button
                    onClick={() => copyToClipboard(currentTimestamp.milliseconds.toString())}
                    className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="text-lg font-mono text-gray-900">
                {formatTimestamp(currentTimestamp.milliseconds)}
              </div>
            </div>
          </div>
          <div className="mt-4 text-center text-sm text-gray-500">
            {timestampToDate(currentTimestamp.milliseconds, 'milliseconds')}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* 时间戳转日期 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              时间戳转日期
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  时间戳
                </label>
                <input
                  type="text"
                  value={timestampInput}
                  onChange={(e) => setTimestampInput(e.target.value)}
                  placeholder="请输入时间戳"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  时间戳类型
                </label>
                <select
                  value={timestampType}
                  onChange={(e) => setTimestampType(e.target.value as TimestampType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="milliseconds">毫秒</option>
                  <option value="seconds">秒</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  日期格式
                </label>
                <div className="space-y-2">
                  <select
                    value={dateFormat.format}
                    onChange={(e) => setDateFormat(prev => ({ ...prev, format: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  </select>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={dateFormat.includeTime}
                        onChange={(e) => setDateFormat(prev => ({ ...prev, includeTime: e.target.checked }))}
                        className="mr-2"
                      />
                      <span className="text-sm text-gray-700">包含时间</span>
                    </label>
                    {dateFormat.includeTime && (
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={dateFormat.includeSeconds}
                          onChange={(e) => setDateFormat(prev => ({ ...prev, includeSeconds: e.target.checked }))}
                          className="mr-2"
                        />
                        <span className="text-sm text-gray-700">包含秒</span>
                      </label>
                    )}
                  </div>
                </div>
              </div>

              <button
                onClick={handleTimestampConvert}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                转换
              </button>

              {timestampError && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                  {timestampError}
                </div>
              )}

              {timestampResult && (
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">转换结果</span>
                    <button
                      onClick={() => copyToClipboard(timestampPureResult)}
                      className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      复制
                    </button>
                  </div>
                  <div className="text-gray-900 font-mono text-sm break-all">
                    {timestampResult}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* 日期转时间戳 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              日期转时间戳
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  日期时间
                </label>
                <div className="flex gap-2">
                  <input
                    type="datetime-local"
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={useCurrentDate}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors text-sm"
                  >
                    现在
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  输出类型
                </label>
                <select
                  value={dateOutputType}
                  onChange={(e) => setDateOutputType(e.target.value as TimestampType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="milliseconds">毫秒时间戳</option>
                  <option value="seconds">秒时间戳</option>
                </select>
              </div>

              <button
                onClick={handleDateConvert}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
              >
                转换
              </button>

              {dateError && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md">
                  {dateError}
                </div>
              )}

              {dateResult && (
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">转换结果</span>
                    <button
                      onClick={() => copyToClipboard(datePureResult.toString())}
                      className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      复制
                    </button>
                  </div>
                  <div className="text-gray-900 font-mono text-sm break-all">
                    {dateResult}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 使用说明 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">使用说明</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">时间戳说明</h4>
              <ul className="space-y-1">
                <li>• 秒级时间戳：10位数字，精确到秒</li>
                <li>• 毫秒级时间戳：13位数字，精确到毫秒</li>
                <li>• Unix时间戳从1970年1月1日开始计算</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">功能特点</h4>
              <ul className="space-y-1">
                <li>• 实时显示当前时间戳</li>
                <li>• 支持多种日期格式</li>
                <li>• 显示相对时间描述</li>
                <li>• 一键复制结果</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimestampToolPage;