import React, { useState, useEffect, useRef } from 'react';
import { Hash, Copy, RefreshCw, Check, Settings, Trash2 } from 'lucide-react';
import {
  generateUUID,
  generateBatchUUIDs,
  formatUUID,
  convertUUIDCase,
  generateFormattedUUID,
  UUID_FORMATS,
  UUIDFormat
} from '../utils/uuidTools';
import { useHistoryStore } from '../store/historyStore';
import ToolHistory from '../components/ToolHistory';

interface GeneratedUUID {
  id: string;
  uuid: string;
  timestamp: number;
  format: UUIDFormat;
}

const UuidToolPage: React.FC = () => {
  // 单个UUID生成
  const [currentUUID, setCurrentUUID] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<UUIDFormat>(UUID_FORMATS.STANDARD);
  
  // 批量生成
  const [batchCount, setBatchCount] = useState(10);
  const [batchUUIDs, setBatchUUIDs] = useState<string[]>([]);
  const [batchFormat, setBatchFormat] = useState<UUIDFormat>(UUID_FORMATS.STANDARD);
  

  
  // UUID格式转换
  const [convertInput, setConvertInput] = useState('');
  const [convertResult, setConvertResult] = useState('');
  const [convertToUppercase, setConvertToUppercase] = useState(false);
  const [convertWithHyphens, setConvertWithHyphens] = useState(true);
  
  // 生成历史
  const [generationHistory, setGenerationHistory] = useState<GeneratedUUID[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // 复制状态
  const [copiedItems, setCopiedItems] = useState<Set<string>>(new Set());
  
  const { addRecord } = useHistoryStore();
  const historyRef = useRef<any>(null);

  // 初始化生成一个UUID
  useEffect(() => {
    generateSingleUUID();
  }, []);

  // 生成单个UUID
  const generateSingleUUID = () => {
    const uuid = generateFormattedUUID(selectedFormat);
    setCurrentUUID(uuid);
    
    // 添加到生成历史
    const newUUID: GeneratedUUID = {
      id: Date.now().toString(),
      uuid,
      timestamp: Date.now(),
      format: selectedFormat
    };
    setGenerationHistory(prev => [newUUID, ...prev.slice(0, 49)]); // 保留最近50个
    
    // 添加到历史记录
    addRecord({
      type: 'uuid',
      operation: 'generate',
      input: `生成UUID (${selectedFormat})`,
      output: uuid,
      metadata: {
        inputLength: 0,
        outputLength: uuid.length,
        uuidVersion: 'v4',
        batchCount: 1
      }
    });
    
    // 刷新历史记录显示
    if (historyRef.current?.refresh) {
      historyRef.current.refresh();
    }
  };

  // 批量生成UUID
  const generateBatchUUIDs = () => {
    try {
      const uuids = [];
      for (let i = 0; i < batchCount; i++) {
        uuids.push(generateFormattedUUID(batchFormat));
      }
      setBatchUUIDs(uuids);
      
      // 添加到历史记录
      addRecord({
        type: 'uuid',
        operation: 'batch_generate',
        input: `批量生成 ${batchCount} 个UUID (${batchFormat})`,
        output: `生成了 ${uuids.length} 个UUID`,
        metadata: {
          inputLength: 0,
          outputLength: uuids.join('\n').length,
          uuidVersion: 'v4',
          batchCount
        }
      });
      
      // 刷新历史记录显示
      if (historyRef.current?.refresh) {
        historyRef.current.refresh();
      }
    } catch (error) {
      console.error('批量生成失败:', error);
    }
  };



  // 转换UUID格式
  const convertUUIDFormat = () => {
    try {
      if (!convertInput.trim()) {
        setConvertResult('');
        return;
      }
      
      let result = formatUUID(convertInput, convertWithHyphens);
      result = convertUUIDCase(result, convertToUppercase);
      setConvertResult(result);
      
      // 添加到历史记录
      addRecord({
        type: 'uuid',
        operation: 'convert',
        input: `格式转换: ${convertInput}`,
        output: result,
        metadata: {
          inputLength: convertInput.length,
          outputLength: result.length,
          uuidVersion: 'v4',
          batchCount: 1
        }
      });
      
      // 刷新历史记录显示
      if (historyRef.current?.refresh) {
        historyRef.current.refresh();
      }
    } catch (error) {
      setConvertResult('转换失败: ' + (error instanceof Error ? error.message : '未知错误'));
    }
  };

  // 复制到剪贴板
  const copyToClipboard = async (text: string, itemId?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (itemId) {
        setCopiedItems(prev => new Set(prev).add(itemId));
        setTimeout(() => {
          setCopiedItems(prev => {
            const newSet = new Set(prev);
            newSet.delete(itemId);
            return newSet;
          });
        }, 2000);
      }
    } catch (error) {
      console.error('复制失败:', error);
    }
  };

  // 复制所有批量生成的UUID
  const copyAllBatchUUIDs = () => {
    const text = batchUUIDs.join('\n');
    copyToClipboard(text, 'batch-all');
  };

  // 清空生成历史
  const clearHistory = () => {
    setGenerationHistory([]);
  };

  // 清空批量结果
  const clearBatchResults = () => {
    setBatchUUIDs([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">UUID生成工具</h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            生成和转换UUID，支持多种格式和批量操作
          </p>
        </div>

        {/* 单个UUID生成 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Hash className="w-5 h-5" />
            UUID生成
          </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  输出格式
                </label>
                <select
                  value={selectedFormat}
                  onChange={(e) => setSelectedFormat(e.target.value as UUIDFormat)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={UUID_FORMATS.STANDARD}>标准格式 (带连字符)</option>
                  <option value={UUID_FORMATS.COMPACT}>紧凑格式 (无连字符)</option>
                  <option value={UUID_FORMATS.BRACED}>花括号格式</option>
                  <option value={UUID_FORMATS.URN}>URN格式</option>
                </select>
              </div>

              <button
                onClick={generateSingleUUID}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                生成新UUID
              </button>

              {currentUUID && (
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">生成结果</span>
                    <button
                      onClick={() => copyToClipboard(currentUUID, 'current')}
                      className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                    >
                      {copiedItems.has('current') ? (
                        <><Check className="w-3 h-3" /> 已复制</>
                      ) : (
                        <><Copy className="w-3 h-3" /> 复制</>
                      )}
                    </button>
                  </div>
                  <div className="text-gray-900 font-mono text-sm break-all bg-white p-2 rounded border">
                    {currentUUID}
                  </div>
                </div>
              )}
            </div>
        </div>

        {/* 批量生成 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              批量生成
            </h2>
            {batchUUIDs.length > 0 && (
              <button
                onClick={clearBatchResults}
                className="text-sm text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1"
              >
                <Trash2 className="w-4 h-4" />
                清空
              </button>
            )}
          </div>
          
          <div className="grid md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                生成数量
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                value={batchCount}
                onChange={(e) => setBatchCount(Math.max(1, Math.min(1000, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                输出格式
              </label>
              <select
                value={batchFormat}
                onChange={(e) => setBatchFormat(e.target.value as UUIDFormat)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={UUID_FORMATS.STANDARD}>标准格式</option>
                <option value={UUID_FORMATS.COMPACT}>紧凑格式</option>
                <option value={UUID_FORMATS.BRACED}>花括号格式</option>
                <option value={UUID_FORMATS.URN}>URN格式</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={generateBatchUUIDs}
                className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700 transition-colors"
              >
                批量生成
              </button>
            </div>
          </div>

          {batchUUIDs.length > 0 && (
            <div className="bg-gray-50 rounded-md p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700">
                  生成了 {batchUUIDs.length} 个UUID
                </span>
                <button
                  onClick={copyAllBatchUUIDs}
                  className="text-sm bg-gray-100 text-gray-700 px-3 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                >
                  {copiedItems.has('batch-all') ? (
                    <><Check className="w-3 h-3" /> 已复制全部</>
                  ) : (
                    <><Copy className="w-3 h-3" /> 复制全部</>
                  )}
                </button>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1">
                {batchUUIDs.map((uuid, index) => (
                  <div key={index} className="flex items-center justify-between bg-white p-2 rounded border text-sm">
                    <span className="font-mono text-gray-900 flex-1 mr-2 break-all">{uuid}</span>
                    <button
                      onClick={() => copyToClipboard(uuid, `batch-${index}`)}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1 flex-shrink-0"
                    >
                      {copiedItems.has(`batch-${index}`) ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* UUID格式转换 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <RefreshCw className="w-5 h-5" />
            格式转换
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  输入UUID
                </label>
                <input
                  type="text"
                  value={convertInput}
                  onChange={(e) => setConvertInput(e.target.value)}
                  placeholder="请输入要转换的UUID"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                />
              </div>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  转换选项
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={convertWithHyphens}
                      onChange={(e) => setConvertWithHyphens(e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">包含连字符</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={convertToUppercase}
                      onChange={(e) => setConvertToUppercase(e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">转为大写</span>
                  </label>
                </div>
              </div>
              
              <button
                onClick={convertUUIDFormat}
                className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors"
              >
                转换格式
              </button>
            </div>
            
            <div>
              {convertResult && (
                <div className="bg-gray-50 rounded-md p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">转换结果</span>
                    <button
                      onClick={() => copyToClipboard(convertResult, 'convert')}
                      className="text-sm bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                    >
                      {copiedItems.has('convert') ? (
                        <><Check className="w-3 h-3" /> 已复制</>
                      ) : (
                        <><Copy className="w-3 h-3" /> 复制</>
                      )}
                    </button>
                  </div>
                  <div className="text-gray-900 font-mono text-sm break-all bg-white p-2 rounded border">
                    {convertResult}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 生成历史 */}
        {generationHistory.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">生成历史</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {showHistory ? '隐藏' : '显示'} ({generationHistory.length})
                </button>
                <button
                  onClick={clearHistory}
                  className="text-sm text-gray-500 hover:text-red-600 transition-colors flex items-center gap-1"
                >
                  <Trash2 className="w-4 h-4" />
                  清空
                </button>
              </div>
            </div>
            
            {showHistory && (
              <div className="max-h-60 overflow-y-auto space-y-2">
                {generationHistory.map((item) => (
                  <div key={item.id} className="flex items-center justify-between bg-gray-50 p-3 rounded border">
                    <div className="flex-1 mr-2">
                      <div className="font-mono text-sm text-gray-900 break-all">{item.uuid}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(item.timestamp).toLocaleString()} · {item.format}
                      </div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(item.uuid, `history-${item.id}`)}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1 flex-shrink-0"
                    >
                      {copiedItems.has(`history-${item.id}`) ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 历史记录 */}
        <ToolHistory ref={historyRef} toolType="uuid" className="mt-6" />

        {/* 使用说明 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">使用说明</h3>
          <div className="grid md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">UUID格式说明</h4>
              <ul className="space-y-1">
                <li>• 标准格式：xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</li>
                <li>• 紧凑格式：xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx</li>
                <li>• 花括号格式：&#123;xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx&#125;</li>
                <li>• URN格式：urn:uuid:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">功能特点</h4>
              <ul className="space-y-1">
                <li>• 支持UUID v4生成</li>
                <li>• 批量生成最多1000个</li>
                <li>• 格式转换功能</li>
                <li>• 生成历史记录</li>
                <li>• 一键复制功能</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UuidToolPage;