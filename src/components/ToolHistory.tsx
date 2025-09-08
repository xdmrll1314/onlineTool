import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Clock, Copy, Trash2, ChevronDown, ChevronUp, File, Image, Video, Music, Eye } from 'lucide-react';
import { HistoryRecord } from '../types';
import { HistoryManager } from '../utils/historyManager';
import { toast } from 'sonner';

interface ToolHistoryProps {
  toolType: 'json' | 'encode' | 'encrypt' | 'file' | 'uuid' | 'calculator' | 'svga';
  className?: string;
}

const ToolHistory = forwardRef<any, ToolHistoryProps>(({ toolType, className = '' }, ref) => {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [previewModal, setPreviewModal] = useState<{ isOpen: boolean; url: string; fileType: string; fileName: string }>({ isOpen: false, url: '', fileType: '', fileName: '' });

  // 获取历史记录
  const loadHistory = () => {
    setLoading(true);
    try {
      const historyRecords = HistoryManager.getHistoryByType(toolType as any);
      setRecords(historyRecords);
    } catch (error) {
      console.error('加载历史记录失败:', error);
      toast.error('加载历史记录失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [toolType]);

  // 将刷新方法暴露给父组件
  useImperativeHandle(ref, () => ({
    refresh: loadHistory
  }));

  // 复制内容到剪贴板
  const copyToClipboard = async (text: string, type: 'input' | 'output') => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`已复制${type === 'input' ? '输入' : '输出'}内容`);
    } catch (error) {
      console.error('复制失败:', error);
      toast.error('复制失败');
    }
  };

  // 删除历史记录
  const deleteRecord = (id: string) => {
    try {
      HistoryManager.deleteHistory(id);
      setRecords(prev => prev.filter(record => record.id !== id));
      toast.success('已删除历史记录');
    } catch (error) {
      console.error('删除历史记录失败:', error);
      toast.error('删除历史记录失败');
    }
  };

  // 格式化时间
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) {
      return '刚刚';
    } else if (diff < 3600000) {
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) {
      return `${Math.floor(diff / 3600000)}小时前`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  // 截断文本
  const truncateText = (text: string, maxLength: number = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // 获取操作类型显示名称
  const getOperationName = (operation?: string) => {
    if (!operation) return '';
    
    const operationNames: Record<string, string> = {
      // JSON operations
      'format': '格式化',
      'compress': '压缩',
      'validate': '验证',
      'beautify': '美化',
      
      // Encode operations
      'url-encode': 'URL编码',
      'url-decode': 'URL解码',
      'base64-encode': 'Base64编码',
      'base64-decode': 'Base64解码',
      'html-encode': 'HTML编码',
      'html-decode': 'HTML解码',
      'unicode-encode': 'Unicode编码',
      'unicode-decode': 'Unicode解码',
      
      // Encrypt operations
      'md5': 'MD5加密',
      'sha1': 'SHA1加密',
      'sha256': 'SHA256加密',
      
      // UUID operations
      'generate': '生成',
      'batch_generate': '批量生成',
      'convert': '格式转换',
      
      // File operations
      'upload': '上传文件',
      'batch_upload': '批量上传',
      'select': '选择文件',
      'delete': '删除文件',
      'resize': '调整大小',
      'info': '信息',
      'download': '下载',
      
      // Calculator operations
      'calculation': '计算',
      'scientific': '科学计算',
      'basic': '基本运算',
      'function': '函数计算',
      
      // SVGA operations
      'play': '播放',
      'pause': '暂停',
      'replay': '重播',
      'preview': '预览'
    };
    
    return operationNames[operation] || operation;
  };

  // 检测文件类型
  const getFileType = (fileName: string, mimeType?: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    if (mimeType) {
      if (mimeType.startsWith('image/')) return 'image';
      if (mimeType.startsWith('video/')) return 'video';
      if (mimeType.startsWith('audio/')) return 'audio';
    }
    
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'];
    const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv'];
    const audioExts = ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'];
    
    if (extension && imageExts.includes(extension)) return 'image';
    if (extension && videoExts.includes(extension)) return 'video';
    if (extension && audioExts.includes(extension)) return 'audio';
    
    return 'file';
  };

  // 获取文件类型图标
  const getFileTypeIcon = (fileType: string) => {
    switch (fileType) {
      case 'image':
        return <Image className="w-4 h-4 text-blue-500" />;
      case 'video':
        return <Video className="w-4 h-4 text-purple-500" />;
      case 'audio':
        return <Music className="w-4 h-4 text-green-500" />;
      default:
        return <File className="w-4 h-4 text-gray-500" />;
    }
  };

  // 检查是否支持预览
  const canPreview = (fileType: string) => {
    return ['image', 'video', 'audio'].includes(fileType);
  };

  // 打开预览
  const openPreview = (url: string, fileName: string, fileType: string) => {
    if (canPreview(fileType)) {
      setPreviewModal({ isOpen: true, url, fileType, fileName });
    } else {
      window.open(url, '_blank');
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
        <div className="p-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-400" />
            <span className="text-gray-500">加载历史记录中...</span>
          </div>
        </div>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
        <div className="p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Clock className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700">历史记录</span>
          </div>
          <p className="text-gray-500 text-sm">暂无历史记录</p>
        </div>
      </div>
    );
  }

  const displayRecords = isExpanded ? records : records.slice(0, 3);

  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-gray-400" />
            <span className="font-medium text-gray-700">历史记录</span>
            <span className="text-sm text-gray-500">({records.length})</span>
          </div>
          {records.length > 3 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
            >
              <span>{isExpanded ? '收起' : '展开'}</span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
        
        <div className="space-y-3">
          {displayRecords.map((record) => (
            <div
              key={record.id}
              className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                    {getOperationName(record.operation)}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatTime(record.timestamp)}
                  </span>
                </div>
                <button
                  onClick={() => deleteRecord(record.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                  title="删除记录"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                {/* 文件上传类型的特殊显示 */}
                {toolType === 'file' && record.metadata?.fileName && record.metadata?.uploadUrl ? (
                  <div className="space-y-2">
                    {/* 文件信息 */}
                    <div className="bg-gray-50 rounded p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-600">文件信息</span>
                        <button
                          onClick={() => copyToClipboard(record.metadata?.fileName || '', 'input')}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title="复制文件名"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        {(() => {
                          const fileType = getFileType(record.metadata?.fileName || '', record.metadata?.fileType);
                          
                          if (fileType === 'image' && record.metadata?.uploadUrl) {
                            return (
                              <div className="relative group">
                                <img 
                                  src={record.metadata.uploadUrl} 
                                  alt={record.metadata.fileName}
                                  className="w-16 h-16 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => openPreview(record.metadata?.uploadUrl || '', record.metadata?.fileName || '', fileType)}
                                />
                                {canPreview(fileType) && (
                                  <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all rounded">
                                    <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </div>
                                )}
                              </div>
                            );
                          } else {
                            return (
                              <div className="w-16 h-16 bg-gray-100 rounded border flex items-center justify-center">
                                {getFileTypeIcon(fileType)}
                              </div>
                            );
                          }
                        })()}
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {record.metadata.fileName}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                            {record.metadata.fileSize && (
                              <span>{(record.metadata.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                            )}
                            {record.metadata.fileType && (
                              <span>{record.metadata.fileType}</span>
                            )}
                          </div>
                        </div>
                        
                        {record.metadata.uploadUrl && canPreview(getFileType(record.metadata.fileName || '', record.metadata.fileType)) && (
                          <button
                            onClick={() => openPreview(record.metadata?.uploadUrl || '', record.metadata?.fileName || '', getFileType(record.metadata?.fileName || '', record.metadata?.fileType))}
                            className="p-2 text-blue-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                            title="预览文件"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* 上传链接 */}
                    <div className="bg-green-50 rounded p-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-green-600">上传链接</span>
                        <button
                          onClick={() => copyToClipboard(record.metadata?.uploadUrl || '', 'output')}
                          className="text-green-400 hover:text-green-600 transition-colors"
                          title="复制上传链接"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-700 font-mono break-all">
                        {truncateText(record.metadata.uploadUrl || '')}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* 其他工具类型的默认显示 */
                  <>
                    {/* 输入内容 */}
                    <div className="bg-gray-50 rounded p-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-gray-600">输入</span>
                        <button
                          onClick={() => copyToClipboard(record.input, 'input')}
                          className="text-gray-400 hover:text-gray-600 transition-colors"
                          title="复制输入内容"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-700 font-mono break-all">
                        {truncateText(record.input)}
                      </p>
                    </div>
                    
                    {/* 输出内容 */}
                    <div className="bg-green-50 rounded p-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-green-600">输出</span>
                        <button
                          onClick={() => copyToClipboard(record.output, 'output')}
                          className="text-green-400 hover:text-green-600 transition-colors"
                          title="复制输出内容"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <p className="text-sm text-gray-700 font-mono break-all">
                        {truncateText(record.output)}
                      </p>
                    </div>
                  </>
                )}
              </div>
              
              {/* 元数据信息 */}
              {record.metadata && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {record.metadata.inputLength && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                      输入: {record.metadata.inputLength} 字符
                    </span>
                  )}
                  {record.metadata.outputLength && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                      输出: {record.metadata.outputLength} 字符
                    </span>
                  )}
                  {record.metadata.algorithm && (
                    <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                      算法: {record.metadata.algorithm}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* 预览模态框 */}
      {previewModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50" onClick={() => setPreviewModal({ isOpen: false, url: '', fileName: '', fileType: '' })}>
          <div className="max-w-4xl max-h-[90vh] bg-white rounded-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 truncate">{previewModal.fileName}</h3>
              <button
                onClick={() => setPreviewModal({ isOpen: false, url: '', fileName: '', fileType: '' })}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {previewModal.fileType === 'image' && (
                <img 
                  src={previewModal.url} 
                  alt={previewModal.fileName}
                  className="max-w-full max-h-[70vh] object-contain mx-auto"
                />
              )}
              {previewModal.fileType === 'video' && (
                <video 
                  src={previewModal.url} 
                  controls
                  className="max-w-full max-h-[70vh] mx-auto"
                >
                  您的浏览器不支持视频播放。
                </video>
              )}
              {previewModal.fileType === 'audio' && (
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center">
                    <Music className="w-16 h-16 text-gray-400" />
                  </div>
                  <audio 
                    src={previewModal.url} 
                    controls
                    className="w-full max-w-md"
                  >
                    您的浏览器不支持音频播放。
                  </audio>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default ToolHistory;