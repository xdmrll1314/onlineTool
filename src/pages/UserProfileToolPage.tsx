import React, { useState } from 'react';
import { User, Copy, Download, RefreshCw, Users } from 'lucide-react';
import { toast } from 'sonner';
import {
  UserProfile,
  generateUserProfile,
  generateUserProfiles,
  formatUserProfile,
  formatUserProfiles,
  copyToClipboard,
  exportAsJSON,
  exportAsCSV
} from '../utils/userProfileTools';

const UserProfileToolPage: React.FC = () => {
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [count, setCount] = useState<number>(1);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [selectedFormat, setSelectedFormat] = useState<'text' | 'json' | 'csv'>('text');

  // 生成用户资料
  const handleGenerate = async () => {
    setIsGenerating(true);
    
    try {
      // 添加一点延迟效果
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newProfiles = count === 1 
        ? [generateUserProfile()]
        : generateUserProfiles(count);
      
      setProfiles(newProfiles);
      toast.success(`成功生成 ${count} 个用户资料`);
    } catch (error) {
      toast.error('生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 复制到剪贴板
  const handleCopy = async () => {
    if (profiles.length === 0) {
      toast.error('没有可复制的内容');
      return;
    }

    let textToCopy = '';
    
    switch (selectedFormat) {
      case 'text':
        textToCopy = profiles.length === 1 
          ? formatUserProfile(profiles[0])
          : formatUserProfiles(profiles);
        break;
      case 'json':
        textToCopy = exportAsJSON(profiles);
        break;
      case 'csv':
        textToCopy = exportAsCSV(profiles);
        break;
    }

    const success = await copyToClipboard(textToCopy);
    if (success) {
      toast.success('已复制到剪贴板');
    } else {
      toast.error('复制失败');
    }
  };

  // 下载文件
  const handleDownload = () => {
    if (profiles.length === 0) {
      toast.error('没有可下载的内容');
      return;
    }

    let content = '';
    let filename = '';
    let mimeType = '';

    switch (selectedFormat) {
      case 'text':
        content = profiles.length === 1 
          ? formatUserProfile(profiles[0])
          : formatUserProfiles(profiles);
        filename = `user_profiles_${Date.now()}.txt`;
        mimeType = 'text/plain';
        break;
      case 'json':
        content = exportAsJSON(profiles);
        filename = `user_profiles_${Date.now()}.json`;
        mimeType = 'application/json';
        break;
      case 'csv':
        content = exportAsCSV(profiles);
        filename = `user_profiles_${Date.now()}.csv`;
        mimeType = 'text/csv';
        break;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('文件下载成功');
  };

  // 清空结果
  const handleClear = () => {
    setProfiles([]);
    toast.success('已清空结果');
  };

  // 渲染用户资料卡片
  const renderProfileCard = (profile: UserProfile, index: number) => (
    <div key={profile.id} className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        {/* 头像 */}
        <div className="flex-shrink-0">
          {profile.avatar ? (
            <img
              src={profile.avatar}
              alt={`${profile.name}的头像`}
              className="w-12 h-12 rounded-full object-cover border-2 border-gray-200"
              onError={(e) => {
                // 如果头像加载失败，显示默认图标
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <div className={`w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center ${profile.avatar ? 'hidden' : ''}`}>
            <User className="w-6 h-6 text-gray-500" />
          </div>
        </div>
        
        {/* 用户标题 */}
        <div>
          <h3 className="font-semibold text-gray-900">{profile.name}</h3>
          <p className="text-sm text-gray-500">用户 {index + 1}</p>
        </div>
      </div>
      
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">年龄:</span>
          <span className="font-medium">{profile.age}岁</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">性别:</span>
          <span className="font-medium">{profile.gender}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">职业:</span>
          <span className="font-medium">{profile.occupation}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">邮箱:</span>
          <span className="font-medium text-blue-600">{profile.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">电话:</span>
          <span className="font-medium">{profile.phone}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-gray-600">地址:</span>
          <span className="font-medium text-sm">{profile.address}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">用户资料生成器</h1>
          <p className="text-gray-600">快速生成随机用户资料，支持批量生成和多种导出格式</p>
        </div>

        {/* 控制面板 */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* 生成数量 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                生成数量
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={count}
                onChange={(e) => setCount(Math.max(1, Math.min(50, parseInt(e.target.value) || 1)))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* 导出格式 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                导出格式
              </label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value as 'text' | 'json' | 'csv')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="text">文本格式</option>
                <option value="json">JSON格式</option>
                <option value="csv">CSV格式</option>
              </select>
            </div>

            {/* 生成按钮 */}
            <div className="flex items-end">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Users className="w-4 h-4" />
                )}
                {isGenerating ? '生成中...' : '生成资料'}
              </button>
            </div>

            {/* 操作按钮 */}
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                disabled={profiles.length === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-1"
              >
                <Copy className="w-4 h-4" />
                复制
              </button>
              <button
                onClick={handleDownload}
                disabled={profiles.length === 0}
                className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-md font-medium transition-colors flex items-center justify-center gap-1"
              >
                <Download className="w-4 h-4" />
                下载
              </button>
            </div>
          </div>

          {/* 清空按钮 */}
          {profiles.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleClear}
                className="text-red-600 hover:text-red-700 px-3 py-1 text-sm font-medium transition-colors"
              >
                清空结果
              </button>
            </div>
          )}
        </div>

        {/* 结果展示 */}
        {profiles.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">
                生成结果 ({profiles.length} 个用户)
              </h2>
              <div className="text-sm text-gray-500">
                格式: {selectedFormat === 'text' ? '文本' : selectedFormat.toUpperCase()}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {profiles.map((profile, index) => renderProfileCard(profile, index))}
            </div>
          </div>
        )}

        {/* 空状态 */}
        {profiles.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">还没有生成用户资料</h3>
            <p className="text-gray-600 mb-4">点击上方的"生成资料"按钮开始生成随机用户资料</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfileToolPage;