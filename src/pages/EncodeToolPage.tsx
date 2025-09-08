import React, { useState, useCallback, useRef } from 'react';
import { Code, Link, FileText, Globe } from 'lucide-react';
import InputArea from '../components/InputArea';
import OutputArea from '../components/OutputArea';
import ToolButtons from '../components/ToolButtons';
import ToolHistory from '../components/ToolHistory';
import { ToolConfig, EncodeOperation, ToolResult } from '../types';
import { urlEncode, urlDecode, base64Encode, base64Decode, htmlEncode, htmlDecode, unicodeEncode, unicodeDecode } from '../utils/encodeTools';
import { HistoryManager } from '../utils/historyManager';

const EncodeToolPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentOperation, setCurrentOperation] = useState<EncodeOperation | null>(null);

  const historyManager = new HistoryManager();
  const historyRef = useRef<any>(null);

  const tools: ToolConfig[] = [
    {
      id: 'url-encode',
      label: 'URL编码',
      description: '将文本转换为URL安全格式',
      variant: 'primary',
      icon: <Link size={16} />
    },
    {
      id: 'url-decode',
      label: 'URL解码',
      description: '将URL编码的文本还原',
      variant: 'secondary',
      icon: <Link size={16} />
    },
    {
      id: 'base64-encode',
      label: 'Base64编码',
      description: '将文本转换为Base64格式',
      variant: 'success',
      icon: <FileText size={16} />
    },
    {
      id: 'base64-decode',
      label: 'Base64解码',
      description: '将Base64编码的文本还原',
      variant: 'warning',
      icon: <FileText size={16} />
    },
    {
      id: 'html-encode',
      label: 'HTML编码',
      description: '将HTML特殊字符转换为实体',
      variant: 'outline',
      icon: <Code size={16} />
    },
    {
      id: 'html-decode',
      label: 'HTML解码',
      description: '将HTML实体还原为字符',
      variant: 'outline',
      icon: <Code size={16} />
    },
    {
      id: 'unicode-encode',
      label: 'Unicode编码',
      description: '将文本转换为Unicode编码',
      variant: 'danger',
      icon: <Globe size={16} />
    },
    {
      id: 'unicode-decode',
      label: 'Unicode解码',
      description: '将Unicode编码还原为文本',
      variant: 'danger',
      icon: <Globe size={16} />
    }
  ];

  const handleToolClick = useCallback(async (tool: ToolConfig) => {
    if (!input.trim()) {
      alert('请输入要处理的内容');
      return;
    }

    setLoading(true);
    setCurrentOperation(tool.id as EncodeOperation);

    try {
      let result: ToolResult;
      let operation: EncodeOperation;

      switch (tool.id) {
        case 'url-encode':
          result = urlEncode(input);
          operation = 'url-encode';
          break;
        case 'url-decode':
          result = urlDecode(input);
          operation = 'url-decode';
          break;
        case 'base64-encode':
          result = base64Encode(input);
          operation = 'base64-encode';
          break;
        case 'base64-decode':
          result = base64Decode(input);
          operation = 'base64-decode';
          break;
        case 'html-encode':
          result = htmlEncode(input);
          operation = 'html-encode';
          break;
        case 'html-decode':
          result = htmlDecode(input);
          operation = 'html-decode';
          break;
        case 'unicode-encode':
          result = unicodeEncode(input);
          operation = 'unicode-encode';
          break;
        case 'unicode-decode':
          result = unicodeDecode(input);
          operation = 'unicode-decode';
          break;
        default:
          throw new Error('未知操作');
      }

      setOutput(result.output);

      // 保存到历史记录
      const historyRecord = {
        type: 'encode' as const,
        operation,
        input,
        output: result.output,
        metadata: {
          inputLength: input.length,
          outputLength: result.output.length,
          algorithm: operation
        }
      };
      historyManager.addRecord(historyRecord);
      
      // 刷新历史记录显示
      if (historyRef.current?.refresh) {
        historyRef.current.refresh();
      }

    } catch (error) {
      setOutput(`处理失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
      setCurrentOperation(null);
    }
  }, [input]);

  const handleClear = () => {
    setInput('');
    setOutput('');
  };

  const handleSwap = () => {
    const temp = input;
    setInput(output);
    setOutput(temp);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            编码工具
          </h1>
          <p className="text-gray-600">
            URL、Base64、HTML实体、Unicode等编解码工具
          </p>
        </div>

        {/* 工具操作区 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex flex-wrap gap-2">
              <ToolButtons
                tools={tools}
                onToolClick={handleToolClick}
                loading={loading}
                disabled={!input.trim()}
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSwap}
                disabled={!input.trim() || !output.trim()}
                className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
              >
                交换
              </button>
              <button
                onClick={handleClear}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                清空
              </button>
            </div>
          </div>

          {/* 输入输出区域 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <InputArea
              value={input}
              onChange={setInput}
              label="原始内容"
              placeholder="请输入要编码或解码的内容..."
              rows={12}
            />
            <OutputArea
              value={output}
              label="处理结果"
              placeholder="处理结果将显示在这里..."
              rows={12}
            />
          </div>
        </div>

        {/* 使用说明 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            使用说明
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">URL编解码</h4>
              <p className="text-sm text-gray-600 mb-2">
                用于处理URL中的特殊字符，确保URL的正确传输。
              </p>
              <p className="text-xs text-gray-500">
                例：空格会被编码为 %20
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Base64编解码</h4>
              <p className="text-sm text-gray-600 mb-2">
                将二进制数据转换为ASCII字符串，常用于数据传输。
              </p>
              <p className="text-xs text-gray-500">
                例："Hello" 编码为 "SGVsbG8="
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">HTML实体编解码</h4>
              <p className="text-sm text-gray-600 mb-2">
                将HTML特殊字符转换为安全的实体形式。
              </p>
              <p className="text-xs text-gray-500">
                例："&lt;" 代表 "&lt;"
              </p>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Unicode编解码</h4>
              <p className="text-sm text-gray-600 mb-2">
                将字符转换为Unicode编码形式。
              </p>
              <p className="text-xs text-gray-500">
                例："中" 编码为 "\u4e2d"
              </p>
            </div>
          </div>
        </div>

        {/* 历史记录 */}
        <ToolHistory ref={historyRef} toolType="encode" />
      </div>
    </div>
  );
};

export default EncodeToolPage;