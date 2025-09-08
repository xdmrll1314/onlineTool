import { useState, useCallback } from 'react';
import { HistoryManager } from '../utils/historyManager';
import { HistoryRecord } from '../types';

/**
 * 历史记录状态管理 Hook
 * 基于 HistoryManager 类的 React Hook 封装
 */
export function useHistoryStore() {
  const [records, setRecords] = useState<HistoryRecord[]>(() => HistoryManager.getHistory());

  // 添加历史记录
  const addRecord = useCallback((record: Omit<HistoryRecord, 'id' | 'timestamp'>) => {
    HistoryManager.addRecord(record);
    setRecords(HistoryManager.getHistory());
  }, []);

  // 删除历史记录
  const deleteRecord = useCallback((id: string) => {
    HistoryManager.deleteHistory(id);
    setRecords(HistoryManager.getHistory());
  }, []);

  // 清空历史记录
  const clearHistory = useCallback(() => {
    HistoryManager.clearHistory();
    setRecords([]);
  }, []);

  // 刷新历史记录
  const refreshRecords = useCallback(() => {
    setRecords(HistoryManager.getHistory());
  }, []);

  // 获取统计信息
  const getStatistics = useCallback((): {
    totalRecords: number;
    byType: Record<'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image', number>;
    recentCount: number;
  } => {
    const stats = HistoryManager.getHistoryStats();
    return {
      totalRecords: stats.total,
      byType: stats.byType,
      recentCount: stats.recentCount
    };
  }, []);

  return {
    records,
    addRecord,
    deleteRecord,
    clearHistory,
    refreshRecords,
    getStatistics
  };
}