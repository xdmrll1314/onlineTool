/**
 * UUID工具函数库
 * 提供UUID生成、验证、格式化等功能
 */

// UUID v4 生成函数
export const generateUUID = (): string => {
  // 使用crypto.randomUUID()如果可用，否则使用fallback方法
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback方法：手动生成UUID v4
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// 批量生成UUID
export const generateBatchUUIDs = (count: number): string[] => {
  if (count <= 0 || count > 1000) {
    throw new Error('生成数量必须在1-1000之间');
  }
  
  const uuids: string[] = [];
  for (let i = 0; i < count; i++) {
    uuids.push(generateUUID());
  }
  return uuids;
};

// 验证UUID格式
export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

// 验证UUID v4格式
export const isValidUUIDv4 = (uuid: string): boolean => {
  const uuidv4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidv4Regex.test(uuid);
};

// 格式化UUID（添加或移除连字符）
export const formatUUID = (uuid: string, withHyphens: boolean = true): string => {
  // 移除所有连字符和空格
  const cleanUuid = uuid.replace(/[-\s]/g, '');
  
  // 验证清理后的UUID长度
  if (cleanUuid.length !== 32) {
    throw new Error('无效的UUID格式');
  }
  
  // 验证是否只包含十六进制字符
  if (!/^[0-9a-f]+$/i.test(cleanUuid)) {
    throw new Error('UUID只能包含十六进制字符');
  }
  
  if (withHyphens) {
    // 添加连字符：xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    return [
      cleanUuid.slice(0, 8),
      cleanUuid.slice(8, 12),
      cleanUuid.slice(12, 16),
      cleanUuid.slice(16, 20),
      cleanUuid.slice(20, 32)
    ].join('-');
  } else {
    // 返回无连字符格式
    return cleanUuid.toLowerCase();
  }
};

// 转换UUID大小写
export const convertUUIDCase = (uuid: string, toUpperCase: boolean = false): string => {
  if (!isValidUUID(uuid)) {
    throw new Error('无效的UUID格式');
  }
  
  return toUpperCase ? uuid.toUpperCase() : uuid.toLowerCase();
};

// 获取UUID版本
export const getUUIDVersion = (uuid: string): number | null => {
  if (!isValidUUID(uuid)) {
    return null;
  }
  
  // UUID版本位于第13个字符（第3组的第一个字符）
  const versionChar = uuid.charAt(14); // 考虑连字符
  const version = parseInt(versionChar, 16);
  
  return version >= 1 && version <= 5 ? version : null;
};

// 解析UUID信息
export interface UUIDInfo {
  uuid: string;
  version: number | null;
  isValid: boolean;
  isV4: boolean;
  format: 'with-hyphens' | 'without-hyphens';
  case: 'uppercase' | 'lowercase' | 'mixed';
}

export const parseUUID = (uuid: string): UUIDInfo => {
  const trimmedUuid = uuid.trim();
  const hasHyphens = trimmedUuid.includes('-');
  const isValid = isValidUUID(trimmedUuid);
  const isV4 = isValidUUIDv4(trimmedUuid);
  const version = getUUIDVersion(trimmedUuid);
  
  // 判断大小写
  let caseType: 'uppercase' | 'lowercase' | 'mixed' = 'lowercase';
  const hasUpperCase = /[A-F]/.test(trimmedUuid);
  const hasLowerCase = /[a-f]/.test(trimmedUuid);
  
  if (hasUpperCase && hasLowerCase) {
    caseType = 'mixed';
  } else if (hasUpperCase) {
    caseType = 'uppercase';
  }
  
  return {
    uuid: trimmedUuid,
    version,
    isValid,
    isV4,
    format: hasHyphens ? 'with-hyphens' : 'without-hyphens',
    case: caseType
  };
};

// 生成带前缀的UUID
export const generatePrefixedUUID = (prefix: string = ''): string => {
  const uuid = generateUUID();
  return prefix ? `${prefix}-${uuid}` : uuid;
};

// 生成短UUID（移除连字符）
export const generateShortUUID = (): string => {
  return generateUUID().replace(/-/g, '');
};

// UUID统计信息
export interface UUIDStats {
  total: number;
  valid: number;
  invalid: number;
  v4Count: number;
  withHyphens: number;
  withoutHyphens: number;
  uppercase: number;
  lowercase: number;
  mixed: number;
}

export const analyzeUUIDs = (uuids: string[]): UUIDStats => {
  const stats: UUIDStats = {
    total: uuids.length,
    valid: 0,
    invalid: 0,
    v4Count: 0,
    withHyphens: 0,
    withoutHyphens: 0,
    uppercase: 0,
    lowercase: 0,
    mixed: 0
  };
  
  uuids.forEach(uuid => {
    const info = parseUUID(uuid);
    
    if (info.isValid) {
      stats.valid++;
      if (info.isV4) stats.v4Count++;
      if (info.format === 'with-hyphens') stats.withHyphens++;
      else stats.withoutHyphens++;
      
      switch (info.case) {
        case 'uppercase': stats.uppercase++; break;
        case 'lowercase': stats.lowercase++; break;
        case 'mixed': stats.mixed++; break;
      }
    } else {
      stats.invalid++;
    }
  });
  
  return stats;
};

// 导出常用的UUID格式选项
export const UUID_FORMATS = {
  STANDARD: 'standard', // xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
  COMPACT: 'compact',   // xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
  BRACED: 'braced',     // {xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx}
  URN: 'urn'            // urn:uuid:xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
} as const;

export type UUIDFormat = typeof UUID_FORMATS[keyof typeof UUID_FORMATS];

// 根据指定格式生成UUID
export const generateFormattedUUID = (format: UUIDFormat = UUID_FORMATS.STANDARD): string => {
  const uuid = generateUUID();
  
  switch (format) {
    case UUID_FORMATS.STANDARD:
      return uuid;
    case UUID_FORMATS.COMPACT:
      return uuid.replace(/-/g, '');
    case UUID_FORMATS.BRACED:
      return `{${uuid}}`;
    case UUID_FORMATS.URN:
      return `urn:uuid:${uuid}`;
    default:
      return uuid;
  }
};