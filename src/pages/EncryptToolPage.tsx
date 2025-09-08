import React, { useState, useCallback, useRef } from 'react';
import { Shield, Lock, Key, Hash } from 'lucide-react';
import InputArea from '../components/InputArea';
import OutputArea from '../components/OutputArea';
import ToolButtons from '../components/ToolButtons';
import ToolHistory from '../components/ToolHistory';
import { ToolConfig, EncryptOperation, ToolResult } from '../types';
import { md5Encrypt, sha1Encrypt, sha256Encrypt } from '../utils/encryptTools';
import { HistoryManager } from '../utils/historyManager';

const EncryptToolPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentOperation, setCurrentOperation] = useState<EncryptOperation | null>(null);

  const historyManager = new HistoryManager();
  const historyRef = useRef<any>(null);

  const tools: ToolConfig[] = [
    {
      id: 'md5',
      label: 'MD5加密',
      description: '生成32位MD5哈希值',
      variant: 'primary',
      icon: <Hash size={16} />
    },
    {
      id: 'sha1',
      label: 'SHA1加密',
      description: '生成40位SHA1哈希值',
      variant: 'success',
      icon: <Shield size={16} />
    },
    {
      id: 'sha256',
      label: 'SHA256加密',
      description: '生成64位SHA256哈希值',
      variant: 'warning',
      icon: <Lock size={16} />
    }
  ];

  const handleToolClick = useCallback(async (tool: ToolConfig) => {
    if (!input.trim()) {
      alert('请输入要加密的内容');
      return;
    }

    setLoading(true);
    setCurrentOperation(tool.id as EncryptOperation);

    try {
      let result: ToolResult;
      let operation: EncryptOperation;

      switch (tool.id) {
        case 'md5':
          result = await md5Encrypt(input);
          operation = 'md5';
          break;
        case 'sha1':
          result = await sha1Encrypt(input);
          operation = 'sha1';
          break;
        case 'sha256':
          result = await sha256Encrypt(input);
          operation = 'sha256';
          break;
        default:
          throw new Error('未知操作');
      }

      setOutput(result.output);

      // 保存到历史记录
      const historyRecord = {
        type: 'encrypt' as const,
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
      setOutput(`加密失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
      setCurrentOperation(null);
    }
  }, [input]);

  const handleClear = () => {
    setInput('');
    setOutput('');
  };

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output);
      alert('已复制到剪贴板');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            加密工具
          </h1>
          <p className="text-gray-600">
            MD5、SHA1、SHA256等哈希加密工具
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
                onClick={handleCopy}
                disabled={!output.trim()}
                className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 disabled:text-gray-400 transition-colors"
              >
                复制结果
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
              placeholder="请输入要加密的内容..."
              rows={12}
            />
            <OutputArea
              value={output}
              label="加密结果"
              placeholder="加密结果将显示在这里..."
              rows={12}
            />
          </div>

          {/* 加密信息 */}
          {output && (
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                加密信息
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">算法:</span>
                  <span className="ml-2 text-gray-900">
                    {currentOperation ? currentOperation.toUpperCase() : '未知'}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">输入长度:</span>
                  <span className="ml-2 text-gray-900">
                    {input.length} 字符
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">输出长度:</span>
                  <span className="ml-2 text-gray-900">
                    {output.length} 字符
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">类型:</span>
                  <span className="ml-2 text-gray-900">
                    哈希值
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 使用说明 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            使用说明
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center mb-2">
                <Hash className="w-5 h-5 text-blue-500 mr-2" />
                <h4 className="font-medium text-gray-900">MD5加密</h4>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                生成128位（32个十六进制字符）的哈希值。
              </p>
              <p className="text-xs text-gray-500">
                注意：MD5已不推荐用于安全敏感场景。
              </p>
            </div>
            <div>
              <div className="flex items-center mb-2">
                <Shield className="w-5 h-5 text-green-500 mr-2" />
                <h4 className="font-medium text-gray-900">SHA1加密</h4>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                生成160位（40个十六进制字符）的哈希值。
              </p>
              <p className="text-xs text-gray-500">
                比MD5更安全，但也已被部分淘汰。
              </p>
            </div>
            <div>
              <div className="flex items-center mb-2">
                <Lock className="w-5 h-5 text-yellow-500 mr-2" />
                <h4 className="font-medium text-gray-900">SHA256加密</h4>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                生成256位（64个十六进制字符）的哈希值。
              </p>
              <p className="text-xs text-gray-500">
                目前最推荐的安全哈希算法。
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="flex items-start">
              <Key className="w-5 h-5 text-yellow-600 mr-2 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-800 mb-1">
                  安全提示
                </h4>
                <p className="text-sm text-yellow-700">
                  哈希加密是单向的，无法逆向解密。相同的输入总是产生相同的哈希值，但即使输入只有微小变化，哈希值也会完全不同。
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 历史记录 */}
        <ToolHistory ref={historyRef} toolType="encrypt" />
      </div>
    </div>
  );
};

export default EncryptToolPage;