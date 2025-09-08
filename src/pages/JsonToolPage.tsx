import React, { useState, useCallback, useRef } from 'react';
import InputArea from '../components/InputArea';
import OutputArea from '../components/OutputArea';
import ToolButtons from '../components/ToolButtons';
import ToolHistory from '../components/ToolHistory';
import { formatJson, compressJson, validateJson, beautifyJsonToHtml, unescapeJson, getJsonInfo } from '../utils/jsonTools';
import { HistoryManager } from '../utils/historyManager';
import { ToolResult, ToolConfig, JsonOperation } from '../types';
import { FileText, Minimize2, CheckCircle, Palette, Scissors } from 'lucide-react';

const JsonToolPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [jsonInfo, setJsonInfo] = useState<any>(null);
  const [isHtmlOutput, setIsHtmlOutput] = useState(false);
  const [currentOperation, setCurrentOperation] = useState<JsonOperation | null>(null);

  const historyManager = new HistoryManager();
  const historyRef = useRef<any>(null);

  const tools: ToolConfig[] = [
    {
      id: 'format',
      label: '格式化',
      description: '美化JSON格式，增加缩进和换行',
      icon: <FileText className="w-4 h-4" />
    },
    {
      id: 'compress',
      label: '压缩',
      description: '移除空格和换行，压缩JSON',
      icon: <Minimize2 className="w-4 h-4" />
    },
    {
      id: 'validate',
      label: '验证',
      description: '检查JSON格式是否正确',
      icon: <CheckCircle className="w-4 h-4" />
    },
    {
      id: 'beautify',
      label: '语法高亮',
      description: '生成带语法高亮的HTML',
      icon: <Palette className="w-4 h-4" />
    },
    {
      id: 'unescape',
      label: '去除转义',
      description: '去除JSON字符串中的转义字符',
      icon: <Scissors className="w-4 h-4" />
    }
  ];

  const processJson = useCallback(async (operation: JsonOperation) => {
    if (!input.trim()) {
      setOutput('');
      setJsonInfo('');
      return;
    }

    setIsLoading(true);
    try {
      let result: ToolResult;
      let info = '';

      switch (operation) {
        case 'format':
          result = formatJson(input);
          break;
        case 'compress':
          result = compressJson(input);
          break;
        case 'validate':
          const validateResult = validateJson(input);
          result = {
            output: validateResult.isValid ? '✅ JSON格式正确' : `❌ ${validateResult.output}`,
            isValid: validateResult.isValid,
            info: validateResult.info
          };
          break;
        case 'beautify':
          result = beautifyJsonToHtml(input);
          info = getJsonInfo(JSON.parse(input));
          break;
        case 'unescape':
          result = unescapeJson(input);
          break;
        default:
          result = { output: input, isValid: true, info: '' };
      }

      setOutput(result.output);
      setJsonInfo(info);
      setIsHtmlOutput(operation === 'beautify');

      // 保存到历史记录
      const historyRecord = {
        type: 'json' as const,
        operation,
        input,
        output: result.output,
        metadata: {
          info,
          inputLength: input.length,
          outputLength: result.output.length
        }
      };
      historyManager.addRecord(historyRecord);
      
      // 刷新历史记录显示
      if (historyRef.current?.refresh) {
        historyRef.current.refresh();
      }

    } catch (error) {
      console.error('JSON处理失败:', error);
      setOutput(`处理失败: ${error instanceof Error ? error.message : '未知错误'}`);
      setJsonInfo('');
    } finally {
      setIsLoading(false);
    }
  }, [input]);

  const handleToolClick = (tool: ToolConfig) => {
    const operation = tool.id as JsonOperation;
    processJson(operation);
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setJsonInfo(null);
    setIsHtmlOutput(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            JSON工具
          </h1>
          <p className="text-gray-600">
            格式化、压缩、验证JSON数据，支持语法高亮显示
          </p>
        </div>

        {/* 工具操作区 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <ToolButtons
              tools={tools}
              onToolClick={handleToolClick}
              loading={isLoading}
              disabled={!input.trim()}
            />
            <button
              onClick={handleClear}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              清空
            </button>
          </div>

          {/* 输入输出区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InputArea
              value={input}
              onChange={setInput}
              label="JSON输入"
              placeholder="请输入JSON数据..."
              rows={12}
            />
            <OutputArea
              value={output}
              label="处理结果"
              placeholder="处理结果将显示在这里..."
              rows={12}
              isHtml={isHtmlOutput}
            />
          </div>
        </div>

        {/* JSON信息面板 */}
        {jsonInfo && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              JSON信息统计
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {jsonInfo.size}
                </div>
                <div className="text-sm text-gray-600">
                  字符数
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {jsonInfo.keys}
                </div>
                <div className="text-sm text-gray-600">
                  键数量
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {jsonInfo.depth}
                </div>
                <div className="text-sm text-gray-600">
                  嵌套深度
                </div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {jsonInfo.type}
                </div>
                <div className="text-sm text-gray-600">
                  数据类型
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 历史记录区域 */}
        <ToolHistory ref={historyRef} toolType="json" className="mb-6" />
      </div>
    </div>
  );
};

export default JsonToolPage;