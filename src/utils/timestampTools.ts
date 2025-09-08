/**
 * 时间戳工具函数库
 */

// 时间戳类型
export type TimestampType = 'seconds' | 'milliseconds';

// 日期格式选项
export interface DateFormatOptions {
  includeTime?: boolean;
  includeSeconds?: boolean;
  format?: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
}

/**
 * 获取当前时间戳
 * @param type 时间戳类型（秒或毫秒）
 * @returns 当前时间戳
 */
export function getCurrentTimestamp(type: TimestampType = 'milliseconds'): number {
  const now = Date.now();
  return type === 'seconds' ? Math.floor(now / 1000) : now;
}

/**
 * 时间戳转换为日期字符串
 * @param timestamp 时间戳
 * @param type 时间戳类型
 * @param options 格式选项
 * @returns 格式化的日期字符串
 */
export function timestampToDate(
  timestamp: number,
  type: TimestampType = 'milliseconds',
  options: DateFormatOptions = {}
): string {
  try {
    const {
      includeTime = true,
      includeSeconds = true,
      format = 'YYYY-MM-DD'
    } = options;

    // 转换为毫秒时间戳
    const ms = type === 'seconds' ? timestamp * 1000 : timestamp;
    const date = new Date(ms);

    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      throw new Error('Invalid timestamp');
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    // 格式化日期部分
    let dateStr = '';
    switch (format) {
      case 'MM/DD/YYYY':
        dateStr = `${month}/${day}/${year}`;
        break;
      case 'DD/MM/YYYY':
        dateStr = `${day}/${month}/${year}`;
        break;
      default:
        dateStr = `${year}-${month}-${day}`;
    }

    // 添加时间部分
    if (includeTime) {
      const timeStr = includeSeconds ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
      return `${dateStr} ${timeStr}`;
    }

    return dateStr;
  } catch (error) {
    throw new Error(`时间戳转换失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/**
 * 日期字符串转换为时间戳
 * @param dateStr 日期字符串
 * @param type 返回的时间戳类型
 * @returns 时间戳
 */
export function dateToTimestamp(
  dateStr: string,
  type: TimestampType = 'milliseconds'
): number {
  try {
    const date = new Date(dateStr);
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      throw new Error('Invalid date string');
    }

    const timestamp = date.getTime();
    return type === 'seconds' ? Math.floor(timestamp / 1000) : timestamp;
  } catch (error) {
    throw new Error(`日期转换失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
}

/**
 * 验证时间戳是否有效
 * @param timestamp 时间戳
 * @param type 时间戳类型
 * @returns 是否有效
 */
export function isValidTimestamp(timestamp: number, type: TimestampType = 'milliseconds'): boolean {
  try {
    const ms = type === 'seconds' ? timestamp * 1000 : timestamp;
    const date = new Date(ms);
    return !isNaN(date.getTime()) && ms > 0;
  } catch {
    return false;
  }
}

/**
 * 获取时间戳的相对时间描述
 * @param timestamp 时间戳
 * @param type 时间戳类型
 * @returns 相对时间描述
 */
export function getRelativeTime(timestamp: number, type: TimestampType = 'milliseconds'): string {
  try {
    const ms = type === 'seconds' ? timestamp * 1000 : timestamp;
    const now = Date.now();
    const diff = now - ms;

    if (diff < 0) {
      return '未来时间';
    }

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(days / 365);

    if (years > 0) return `${years}年前`;
    if (months > 0) return `${months}个月前`;
    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    if (seconds > 0) return `${seconds}秒前`;
    
    return '刚刚';
  } catch {
    return '无效时间';
  }
}

/**
 * 格式化时间戳显示
 * @param timestamp 时间戳
 * @param type 时间戳类型
 * @returns 格式化的时间戳字符串
 */
export function formatTimestamp(timestamp: number, type: TimestampType = 'milliseconds'): string {
  const str = timestamp.toString();
  // 添加千位分隔符
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}