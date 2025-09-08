import React, { useState, useEffect, useMemo } from 'react';
import { History, Search, Filter, Download, Trash2, Calendar, Clock, FileText, Code, Shield, Palette, Hash, Image, Calculator, FileVideo } from 'lucide-react';
import { HistoryRecord } from '../types';
import { HistoryManager } from '../utils/historyManager';

const HistoryPage: React.FC = () => {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'calculator' | 'svga' | 'all'>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'type'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());

  const historyManager = new HistoryManager();

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    const allRecords = historyManager.getAllRecords();
    setRecords(allRecords);
  };

  const filteredAndSortedRecords = useMemo(() => {
    let filtered = records;

    // 按类型筛选
    if (filterType !== 'all') {
      filtered = filtered.filter(record => record.type === filterType);
    }

    // 按搜索词筛选
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.input.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.output.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.operation.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 排序
    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'timestamp') {
        comparison = a.timestamp - b.timestamp;
      } else if (sortBy === 'type') {
        comparison = a.type.localeCompare(b.type);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [records, searchTerm, filterType, sortBy, sortOrder]);

  const handleSelectRecord = (recordId: string) => {
    const newSelected = new Set(selectedRecords);
    if (newSelected.has(recordId)) {
      newSelected.delete(recordId);
    } else {
      newSelected.add(recordId);
    }
    setSelectedRecords(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedRecords.size === filteredAndSortedRecords.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(filteredAndSortedRecords.map(r => r.id)));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedRecords.size === 0) return;
    
    if (confirm(`确定要删除选中的 ${selectedRecords.size} 条记录吗？`)) {
      selectedRecords.forEach(id => {
        historyManager.deleteRecord(id);
      });
      setSelectedRecords(new Set());
      loadRecords();
    }
  };

  const handleClearAll = () => {
    if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
      historyManager.clearHistory();
      setSelectedRecords(new Set());
      loadRecords();
    }
  };

  const handleExport = () => {
    const recordsToExport = selectedRecords.size > 0 
      ? filteredAndSortedRecords.filter(r => selectedRecords.has(r.id))
      : filteredAndSortedRecords;
    
    const exportData = historyManager.exportHistory(recordsToExport.map(r => r.id));
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getTypeIcon = (type: 'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'calculator' | 'svga') => {
    switch (type) {
      case 'json':
        return <FileText className="w-4 h-4" />;
      case 'encode':
        return <Code className="w-4 h-4" />;
      case 'encrypt':
        return <Shield className="w-4 h-4" />;
      case 'color':
        return <Palette className="w-4 h-4" />;
      case 'timestamp':
        return <Clock className="w-4 h-4" />;
      case 'uuid':
        return <Hash className="w-4 h-4" />;
      case 'image':
        return <Image className="w-4 h-4" />;
      case 'file':
        return <FileText className="w-4 h-4" />;
      case 'calculator':
        return <Calculator className="w-4 h-4" />;
      case 'svga':
        return <FileVideo className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getTypeColor = (type: 'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'calculator' | 'svga') => {
    switch (type) {
      case 'json':
        return 'text-blue-600 bg-blue-100';
      case 'encode':
        return 'text-green-600 bg-green-100';
      case 'encrypt':
        return 'text-purple-600 bg-purple-100';
      case 'color':
        return 'text-pink-600 bg-pink-100';
      case 'timestamp':
        return 'text-indigo-600 bg-indigo-100';
      case 'uuid':
        return 'text-teal-600 bg-teal-100';
      case 'image':
        return 'text-orange-600 bg-orange-100';
      case 'file':
        return 'text-red-600 bg-red-100';
      case 'calculator':
        return 'text-orange-600 bg-orange-100';
      case 'svga':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const truncateText = (text: string, maxLength: number = 100) => {
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  const stats = historyManager.getStatistics();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            历史记录
          </h1>
          <p className="text-gray-600">
            查看和管理您的工具使用历史
          </p>
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <History className="w-8 h-8 text-blue-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRecords}</p>
                <p className="text-sm text-gray-600">总记录数</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <FileText className="w-8 h-8 text-green-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.json || 0}</p>
                <p className="text-sm text-gray-600">JSON工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Code className="w-8 h-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.encode || 0}</p>
                <p className="text-sm text-gray-600">编码工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Shield className="w-8 h-8 text-purple-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.encrypt || 0}</p>
                <p className="text-sm text-gray-600">加密工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Palette className="w-8 h-8 text-pink-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.color || 0}</p>
                <p className="text-sm text-gray-600">颜色工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-indigo-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.timestamp || 0}</p>
                <p className="text-sm text-gray-600">时间戳工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Hash className="w-8 h-8 text-teal-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.uuid || 0}</p>
                <p className="text-sm text-gray-600">UUID工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <Image className="w-8 h-8 text-orange-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.image || 0}</p>
                <p className="text-sm text-gray-600">图片工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <FileText className="w-8 h-8 text-red-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.file || 0}</p>
                <p className="text-sm text-gray-600">文件工具</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center">
              <FileVideo className="w-8 h-8 text-purple-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.byType.svga || 0}</p>
                <p className="text-sm text-gray-600">SVGA工具</p>
              </div>
            </div>
          </div>
        </div>

        {/* 搜索和筛选 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* 搜索框 */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="搜索历史记录..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
                />
              </div>
            </div>

            {/* 筛选器 */}
            <div className="flex gap-2">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as 'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'svga' | 'all')}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
              >
                <option value="all">全部类型</option>
                <option value="json">JSON工具</option>
                <option value="encode">编码工具</option>
                <option value="encrypt">加密工具</option>
                <option value="color">颜色工具</option>
                <option value="timestamp">时间戳工具</option>
                <option value="uuid">UUID工具</option>
                <option value="image">图片工具</option>
                <option value="file">文件工具</option>
                <option value="svga">SVGA工具</option>
              </select>

              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split('-');
                  setSortBy(by as 'timestamp' | 'type');
                  setSortOrder(order as 'asc' | 'desc');
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-900"
              >
                <option value="timestamp-desc">最新优先</option>
                <option value="timestamp-asc">最旧优先</option>
                <option value="type-asc">类型排序</option>
              </select>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={handleSelectAll}
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
            >
              {selectedRecords.size === filteredAndSortedRecords.length ? '取消全选' : '全选'}
            </button>
            <button
              onClick={handleExport}
              disabled={filteredAndSortedRecords.length === 0}
              className="flex items-center gap-1 px-4 py-2 text-sm text-green-600 hover:text-green-800 disabled:text-gray-400 transition-colors"
            >
              <Download className="w-4 h-4" />
              导出
            </button>
            <button
              onClick={handleDeleteSelected}
              disabled={selectedRecords.size === 0}
              className="flex items-center gap-1 px-4 py-2 text-sm text-red-600 hover:text-red-800 disabled:text-gray-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              删除选中
            </button>
            <button
              onClick={handleClearAll}
              disabled={records.length === 0}
              className="flex items-center gap-1 px-4 py-2 text-sm text-red-600 hover:text-red-800 disabled:text-gray-400 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              清空全部
            </button>
          </div>
        </div>

        {/* 历史记录列表 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {filteredAndSortedRecords.length === 0 ? (
            <div className="p-8 text-center">
              <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {records.length === 0 ? '暂无历史记录' : '没有找到匹配的记录'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {filteredAndSortedRecords.map((record) => (
                <div key={record.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      checked={selectedRecords.has(record.id)}
                      onChange={() => handleSelectRecord(record.id)}
                      className="mt-1 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(record.type)}`}>
                          {getTypeIcon(record.type)}
                          {record.type?.toUpperCase() || 'UNKNOWN'}
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          {record.operation?.toUpperCase() || '未知操作'}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          {formatTimestamp(record.timestamp)}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">输入内容</p>
                          <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded font-mono">
                            {truncateText(record.input)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">输出结果</p>
                          <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded font-mono">
                            {truncateText(record.output)}
                          </p>
                        </div>
                      </div>
                      
                      {record.metadata && (
                        <div className="mt-2 text-xs text-gray-500">
                          输入长度: {record.metadata.inputLength} | 输出长度: {record.metadata.outputLength}
                          {record.metadata.algorithm && ` | 算法: ${record.metadata.algorithm}`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;