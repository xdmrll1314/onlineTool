// 工具类型枚举
export enum ToolType {
  JSON = 'json',
  ENCODE = 'encode',
  ENCRYPT = 'encrypt',
  COLOR = 'color',
  TIMESTAMP = 'timestamp',
  UUID = 'uuid',
  FILE = 'file',
  CALCULATOR = 'calculator',
  SVGA = 'svga'
}

// JSON工具操作类型
export type JsonOperation = 'format' | 'compress' | 'validate' | 'beautify' | 'unescape';

// 编码工具操作类型
export type EncodeOperation = 'url-encode' | 'url-decode' | 'base64-encode' | 'base64-decode' | 'html-encode' | 'html-decode' | 'unicode-encode' | 'unicode-decode';

// 加密工具操作类型
export type EncryptOperation = 'md5' | 'sha1' | 'sha256';

// 颜色工具操作类型
export type ColorOperation = 'picker' | 'hex-to-rgb' | 'rgb-to-hex' | 'palette-select' | 'random-color';

// 时间戳工具操作类型
export type TimestampOperation = 'current' | 'timestamp-to-date' | 'date-to-timestamp' | 'relative-time';

// UUID工具操作类型
export type UuidOperation = 'generate' | 'batch_generate' | 'validate' | 'convert';

// 图片工具操作类型
export type ImageOperation = 'upload' | 'convert' | 'compress' | 'resize' | 'info' | 'download';

// 文件工具操作类型
export type FileOperation = 'select' | 'upload' | 'download' | 'delete';

// 计算器工具操作类型
export type CalculatorOperation = 'calculation' | 'scientific' | 'basic' | 'function';

// SVGA工具操作类型
export type SvgaOperation = 'upload' | 'play' | 'pause' | 'replay' | 'preview';

// 历史记录接口
export interface HistoryRecord {
  id: string;
  type: 'json' | 'encode' | 'encrypt' | 'color' | 'timestamp' | 'uuid' | 'image' | 'file' | 'calculator' | 'svga';
  operation?: JsonOperation | EncodeOperation | EncryptOperation | ColorOperation | TimestampOperation | UuidOperation | ImageOperation | FileOperation | CalculatorOperation | SvgaOperation;
  input: string;
  output: string;
  timestamp: number;
  metadata?: {
    inputLength?: number;
    outputLength?: number;
    algorithm?: string;
    colorFormat?: 'hex' | 'rgb' | 'hsl';
    timestampType?: 'seconds' | 'milliseconds';
    dateFormat?: string;
    uuidVersion?: string;
    batchCount?: number;
    imageFormat?: string;
    imageSize?: string;
    compressionQuality?: number;
    originalSize?: number;
    compressedSize?: number;
    [key: string]: any;
  };
}

// 用户设置接口
export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  autoSave: boolean;
  maxHistoryCount: number;
  defaultJsonIndent: number;
}

// 应用状态接口
export interface AppState {
  currentTool: ToolType | null;
  isLoading: boolean;
  error: string | null;
  settings: UserSettings;
}

// 工具结果接口
export interface ToolResult {
  output: string;
  isValid: boolean;
  info?: string;
}

// 工具配置接口
export interface ToolConfig {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline';
  disabled?: boolean;
}

// 导航菜单项接口
export interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon: string;
  active?: boolean;
}

// 组件通用Props
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

// 输入区域Props
export interface InputAreaProps extends BaseComponentProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
  label?: string;
}

// 输出区域Props
export interface OutputAreaProps extends BaseComponentProps {
  value: string;
  readOnly?: boolean;
  rows?: number;
  label?: string;
  placeholder?: string;
  isHtml?: boolean;
}

// 工具按钮Props
export interface ToolButtonProps extends BaseComponentProps {
  tools: ToolConfig[];
  onToolClick: (tool: ToolConfig) => void;
  loading?: boolean;
  disabled?: boolean;
}

// 历史记录项Props
export interface HistoryItemProps {
  record: HistoryRecord;
  onRestore: (record: HistoryRecord) => void;
  onDelete: (id: string) => void;
}

// 工具卡片Props
export interface ToolCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  color?: string;
  features?: string[];
}