import { useHistoryStore } from '../store/historyStore';
import { HistoryRecord } from '../types';

/**
 * 历史记录管理 Hook
 * 提供添加、删除、清空历史记录的功能
 */
export const useHistory = () => {
  const {
    records,
    addRecord,
    deleteRecord,
    clearHistory,
    refreshRecords,
    getStatistics
  } = useHistoryStore();

  /**
   * 添加历史记录
   * @param record 历史记录（不包含 id 和 timestamp）
   */
  const addHistoryRecord = (record: Omit<HistoryRecord, 'id' | 'timestamp'>) => {
    addRecord(record);
  };

  /**
   * 删除历史记录
   * @param id 记录ID
   */
  const deleteHistoryRecord = (id: string) => {
    deleteRecord(id);
  };

  /**
   * 清空所有历史记录
   */
  const clearAllHistory = () => {
    clearHistory();
  };

  /**
   * 刷新历史记录
   */
  const refresh = () => {
    refreshRecords();
  };

  /**
   * 获取统计信息
   */
  const statistics = getStatistics();

  return {
    records,
    addHistoryRecord,
    addToHistory: addHistoryRecord, // 别名
    deleteHistoryRecord,
    clearAllHistory,
    refresh,
    statistics
  };
};