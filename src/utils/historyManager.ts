import { HistoryRecord, JsonOperation, EncodeOperation, EncryptOperation, ColorOperation, TimestampOperation, UuidOperation, ImageOperation, FileOperation } from '../types';

/**
 * 本地存储管理类
 * 负责历史记录的增删改查操作
 */
export class HistoryManager {
  private static readonly STORAGE_KEY = 'tool_history';
  private static readonly MAX_HISTORY_COUNT = 100;

  // 实例方法，调用对应的静态方法
  getAllRecords(): HistoryRecord[] {
    return HistoryManager.getHistory();
  }

  addRecord(record: Omit<HistoryRecord, 'id' | 'timestamp'>): void {
    HistoryManager.addRecord(record);
  }

  deleteRecord(id: string): void {
    HistoryManager.deleteHistory(id);
  }

  clearHistory(): void {
    HistoryManager.clearHistory();
  }

  exportHistory(ids?: string[]): string {
    if (ids && ids.length > 0) {
      const allHistory = HistoryManager.getHistory();
      const filteredHistory = allHistory.filter(record => ids.includes(record.id));
      return JSON.stringify(filteredHistory, null, 2);
    }
    return HistoryManager.exportHistory();
  }

  getStatistics(): {
    totalRecords: number;
    byType: Record<'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'svga', number>;
    recentCount: number;
  } {
    const stats = HistoryManager.getHistoryStats();
    return {
      totalRecords: stats.total,
      byType: stats.byType,
      recentCount: stats.recentCount
    };
  }

  /**
   * 获取所有历史记录
   * @returns 历史记录数组
   */
  static getHistory(): HistoryRecord[] {
    try {
      const historyJson = localStorage.getItem(this.STORAGE_KEY);
      if (!historyJson) {
        return [];
      }
      
      const history = JSON.parse(historyJson) as HistoryRecord[];
      return Array.isArray(history) ? history : [];
    } catch (error) {
      console.error('获取历史记录失败:', error);
      return [];
    }
  }

  /**
   * 添加历史记录
   * @param record 历史记录
   */
  static addHistory(record: Omit<HistoryRecord, 'id' | 'timestamp'>): void {
    this.addRecord(record);
  }

  /**
   * 添加历史记录（别名方法）
   * @param record 历史记录
   */
  static addRecord(record: Omit<HistoryRecord, 'id' | 'timestamp'>): void {
    try {
      const history = this.getHistory();
      
      // 创建新记录
      const newRecord: HistoryRecord = {
        ...record,
        id: this.generateId(),
        timestamp: Date.now()
      };
      
      // 添加到数组开头
      history.unshift(newRecord);
      
      // 限制历史记录数量
      if (history.length > this.MAX_HISTORY_COUNT) {
        history.splice(this.MAX_HISTORY_COUNT);
      }
      
      // 保存到本地存储
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
    } catch (error) {
      console.error('添加历史记录失败:', error);
    }
  }

  /**
   * 删除历史记录
   * @param id 记录ID
   */
  static deleteHistory(id: string): void {
    try {
      const history = this.getHistory();
      const filteredHistory = history.filter(record => record.id !== id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredHistory));
    } catch (error) {
      console.error('删除历史记录失败:', error);
    }
  }

  /**
   * 清空所有历史记录
   */
  static clearHistory(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
    } catch (error) {
      console.error('清空历史记录失败:', error);
    }
  }

  /**
   * 根据工具类型获取历史记录
   * @param type 工具类型
   * @returns 过滤后的历史记录数组
   */
  static getHistoryByType(type: 'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'svga'): HistoryRecord[] {
    const history = this.getHistory();
    return history.filter(record => record.type === type);
  }

  /**
   * 根据操作类型获取历史记录
   * @param operation 操作类型
   * @returns 过滤后的历史记录数组
   */
  static getHistoryByOperation(
    operation: JsonOperation | EncodeOperation | EncryptOperation | ColorOperation | TimestampOperation | UuidOperation | ImageOperation | FileOperation
  ): HistoryRecord[] {
    const history = this.getHistory();
    return history.filter(record => record.operation === operation);
  }

  /**
   * 搜索历史记录
   * @param keyword 搜索关键词
   * @returns 匹配的历史记录数组
   */
  static searchHistory(keyword: string): HistoryRecord[] {
    if (!keyword.trim()) {
      return this.getHistory();
    }
    
    const history = this.getHistory();
    const lowerKeyword = keyword.toLowerCase();
    
    return history.filter(record => 
      record.input.toLowerCase().includes(lowerKeyword) ||
      record.output.toLowerCase().includes(lowerKeyword)
    );
  }

  /**
   * 获取历史记录统计信息
   * @returns 统计信息对象
   */
  static getHistoryStats(): {
    total: number;
    byType: Record<'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'svga', number>;
    recentCount: number;
  } {
    const history = this.getHistory();
    const now = Date.now();
    const oneDayAgo = now - 24 * 60 * 60 * 1000;
    
    const stats = {
      total: history.length,
      byType: {
        json: 0,
        encode: 0,
        encrypt: 0,
        color: 0,
        timestamp: 0,
        uuid: 0,
        image: 0,
        file: 0,
        svga: 0
      } as Record<'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'svga', number>,
      recentCount: 0
    };
    
    history.forEach(record => {
      if (record.type in stats.byType) {
        stats.byType[record.type as keyof typeof stats.byType]++;
      }
      if (record.timestamp > oneDayAgo) {
        stats.recentCount++;
      }
    });
    
    return stats;
  }

  /**
   * 导出历史记录为JSON
   * @returns JSON字符串
   */
  static exportHistory(): string {
    const history = this.getHistory();
    return JSON.stringify(history, null, 2);
  }

  /**
   * 从JSON导入历史记录
   * @param jsonData JSON字符串
   * @param merge 是否合并现有记录
   * @returns 导入是否成功
   */
  static importHistory(jsonData: string, merge: boolean = false): boolean {
    try {
      const importedHistory = JSON.parse(jsonData) as HistoryRecord[];
      
      if (!Array.isArray(importedHistory)) {
        throw new Error('导入数据格式不正确');
      }
      
      // 验证数据格式
      const validHistory = importedHistory.filter(record => 
        record.id && 
        record.type && 
        record.operation && 
        typeof record.input === 'string' && 
        typeof record.output === 'string' && 
        typeof record.timestamp === 'number'
      );
      
      if (merge) {
        // 合并现有记录
        const existingHistory = this.getHistory();
        const existingIds = new Set(existingHistory.map(r => r.id));
        const newRecords = validHistory.filter(r => !existingIds.has(r.id));
        const mergedHistory = [...existingHistory, ...newRecords];
        
        // 按时间戳排序并限制数量
        mergedHistory.sort((a, b) => b.timestamp - a.timestamp);
        if (mergedHistory.length > this.MAX_HISTORY_COUNT) {
          mergedHistory.splice(this.MAX_HISTORY_COUNT);
        }
        
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(mergedHistory));
      } else {
        // 替换现有记录
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(validHistory));
      }
      
      return true;
    } catch (error) {
      console.error('导入历史记录失败:', error);
      return false;
    }
  }

  /**
   * 生成唯一ID
   * @returns 唯一ID字符串
   */
  private static generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  /**
   * 获取本地存储使用情况
   * @returns 存储使用情况对象
   */
  static getStorageUsage(): {
    used: number;
    total: number;
    percentage: number;
  } {
    try {
      const historyData = localStorage.getItem(this.STORAGE_KEY) || '';
      const used = new Blob([historyData]).size;
      
      // 估算localStorage总容量（通常为5MB）
      const total = 5 * 1024 * 1024;
      const percentage = (used / total) * 100;
      
      return {
        used,
        total,
        percentage: Math.round(percentage * 100) / 100
      };
    } catch (error) {
      console.error('获取存储使用情况失败:', error);
      return {
        used: 0,
        total: 5 * 1024 * 1024,
        percentage: 0
      };
    }
  }

  /**
   * 清理过期的历史记录
   * @param daysToKeep 保留天数，默认30天
   */
  static cleanupOldHistory(daysToKeep: number = 30): number {
    try {
      const history = this.getHistory();
      const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);
      
      const filteredHistory = history.filter(record => record.timestamp > cutoffTime);
      const removedCount = history.length - filteredHistory.length;
      
      if (removedCount > 0) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredHistory));
      }
      
      return removedCount;
    } catch (error) {
      console.error('清理历史记录失败:', error);
      return 0;
    }
  }
}