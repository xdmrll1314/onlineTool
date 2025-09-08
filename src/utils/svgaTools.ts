import { Downloader, Parser, Player } from 'svga-web';
import { SvgaOperation } from '../types';

// SVGA播放器状态接口
export interface SvgaPlayerState {
  isPlaying: boolean;
  isPaused: boolean;
  currentFrame: number;
  totalFrames: number;
  duration: number;
  fps: number;
}

// SVGA文件信息接口
export interface SvgaFileInfo {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  frames: number;
  fps: number;
  duration: number;
}

// SVGA播放器管理类
export class SvgaPlayerManager {
  private canvas: HTMLCanvasElement;
  private player: Player | null = null;
  private parser: Parser | null = null;
  private downloader: Downloader | null = null;
  private currentVideoItem: any = null;
  private animationId: number | null = null;
  private onStateChange?: (state: SvgaPlayerState) => void;
  private isDestroyed: boolean = false;
  private initializationPromise: Promise<void> | null = null;
  private currentState: SvgaPlayerState = {
    isPlaying: false,
    isPaused: false,
    currentFrame: 0,
    totalFrames: 0,
    duration: 0,
    fps: 0
  };

  constructor(canvas: HTMLCanvasElement, onStateChange?: (state: SvgaPlayerState) => void) {
    console.log('🎬 Creating SvgaPlayerManager with canvas:', canvas);
    this.canvas = canvas;
    this.onStateChange = onStateChange;
    this.initializationPromise = this.initialize();
  }

  private async initialize(): Promise<void> {
    if (this.isDestroyed) {
      throw new Error('SvgaPlayerManager has been destroyed');
    }

    try {
      // 验证 canvas 元素
      if (!this.canvas || !(this.canvas instanceof HTMLCanvasElement)) {
        throw new Error('Invalid canvas element provided');
      }

      const context = this.canvas.getContext('2d');
      if (!context) {
        throw new Error('Failed to get 2D context from canvas');
      }

      // 创建 Downloader 实例
      console.log('📥 Creating Downloader instance...');
      this.downloader = new Downloader();
      console.log('✅ Downloader created successfully');
      
      // 创建 Parser 实例
      console.log('🔧 Creating Parser instance...');
      this.parser = new Parser();
      console.log('✅ Parser created successfully');
      
      // 创建 Player 实例
      console.log('🎮 Creating Player instance...');
      this.player = new Player(this.canvas);
      console.log('✅ Player created successfully');
      
      // 设置播放器事件监听
      this.setupPlayerEvents();
      
    } catch (error) {
      console.error('❌ Failed to initialize SvgaPlayerManager:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        canvas: this.canvas ? 'Canvas provided' : 'No canvas',
        canvasContext: this.canvas ? this.canvas.getContext('2d') : 'No context'
      });
      this.isDestroyed = true;
      throw error;
    }
  }

  private setupPlayerEvents(): void {
    if (!this.player) return;

    this.player.onStart = () => {
      if (this.isDestroyed) return;
      console.log('🎬 Player started');
      this.updateState({ isPlaying: true, isPaused: false });
    };
    
    this.player.onPause = () => {
      if (this.isDestroyed) return;
      console.log('⏸️ Player paused');
      this.updateState({ isPlaying: false, isPaused: true });
    };
    
    this.player.onStop = () => {
      if (this.isDestroyed) return;
      console.log('⏹️ Player stopped');
      this.updateState({ isPlaying: false, isPaused: false, currentFrame: 0 });
    };
    
    this.player.onEnd = () => {
      if (this.isDestroyed) return;
      console.log('🏁 Player ended');
      this.updateState({ isPlaying: false, isPaused: false });
    };
    
    // 修复进度更新事件处理器
    this.player.onProcess = (frame: number) => {
      if (this.isDestroyed) return;
      
      // 确保帧数在有效范围内
      const validFrame = Math.max(0, Math.min(frame, this.currentState.totalFrames - 1));
      
      // 更新当前帧状态
      this.updateState({ currentFrame: validFrame });
      
      // 添加调试日志（仅在开发环境）
      if (process.env.NODE_ENV === 'development' && validFrame % 10 === 0) {
        console.log(`🎬 Frame update: ${validFrame}/${this.currentState.totalFrames}`);
      }
    };
  }

  private async ensureInitialized(): Promise<void> {
    if (this.isDestroyed) {
      throw new Error('SvgaPlayerManager has been destroyed');
    }

    if (this.initializationPromise) {
      await this.initializationPromise;
    }

    if (!this.player || !this.parser || !this.downloader) {
      throw new Error('SvgaPlayerManager initialization failed');
    }
  }

  private updateState(updates: Partial<SvgaPlayerState>): void {
    this.currentState = { ...this.currentState, ...updates };
    if (this.onStateChange) {
      this.onStateChange({ ...this.currentState });
    }
  }
  
  // 通知状态变化
  private notifyStateChange(): void {
    if (this.onStateChange) {
      const state = this.getState();
      console.log('📢 State change notification:', state);
      this.onStateChange(state);
    }
  }



  // 加载SVGA文件
  async loadSvgaFile(file: File): Promise<void> {
    console.log('📁 Starting to load SVGA file:', {
      name: file.name,
      size: file.size,
      type: file.type
    });

    try {
      // 确保播放器已初始化
      await this.ensureInitialized();

      if (!this.downloader || !this.parser || !this.player) {
        throw new Error('播放器组件未正确初始化');
      }

      // 将文件转换为 ArrayBuffer
      console.log('🔄 Converting file to ArrayBuffer...');
      const arrayBuffer = await file.arrayBuffer();
      console.log('✅ File converted to ArrayBuffer, size:', arrayBuffer.byteLength);

      // 使用 Parser 解析数据
      console.log('🔧 Parsing SVGA data...');
      const videoItem = await this.parser.do(arrayBuffer);
      console.log('✅ SVGA data parsed successfully:', videoItem);

      // 挂载到播放器
      console.log('🎮 Mounting video item to player...');
      this.player.mount(videoItem);
      console.log('✅ Video item mounted successfully');

      // 更新状态信息
      this.currentVideoItem = videoItem;
      const frames = videoItem.frames || 0;
      const fps = videoItem.FPS || 20;
      const duration = frames > 0 && fps > 0 ? frames / fps : 0;

      this.updateState({
        totalFrames: frames,
        duration: duration,
        fps: fps
      });

      console.log('📊 SVGA file info:', {
        frames,
        fps,
        duration: `${duration}ms`,
        size: `${(file.size / 1024).toFixed(2)}KB`
      });

    } catch (error) {
      console.error('❌ Failed to load SVGA file:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      });
      
      // 重置播放器状态
      this.updateState({
        isPlaying: false,
        isPaused: false,
        currentFrame: 0,
        totalFrames: 0,
        duration: 0,
        fps: 0
      });
      
      throw error;
    }
  }

  // 播放动画
  async play(): Promise<void> {
    console.log('▶️ Attempting to play SVGA animation...');
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      if (!this.currentVideoItem) {
        throw new Error('没有加载SVGA文件');
      }

      console.log('Player state before play:', {
        isPlaying: this.currentState.isPlaying,
        isPaused: this.currentState.isPaused,
        currentFrame: this.currentState.currentFrame,
        totalFrames: this.currentState.totalFrames
      });

      this.player.start();
      console.log('✅ SVGA animation play command sent successfully');
    } catch (error) {
      console.error('❌ Failed to play SVGA animation:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        hasPlayer: !!this.player,
        hasVideoItem: !!this.currentVideoItem,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 暂停动画
  async pause(): Promise<void> {
    console.log('⏸️ Attempting to pause SVGA animation...');
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      this.player.pause();
      console.log('✅ SVGA animation pause command sent successfully');
    } catch (error) {
      console.error('❌ Failed to pause SVGA animation:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        hasPlayer: !!this.player,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 恢复播放
  async resume(): Promise<void> {
    console.log('▶️ Attempting to resume SVGA animation...');
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      this.player.start();
      console.log('✅ SVGA animation resume command sent successfully');
    } catch (error) {
      console.error('❌ Failed to resume SVGA animation:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        hasPlayer: !!this.player,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 重播动画
  async replay(): Promise<void> {
    console.log('🔄 Attempting to replay SVGA animation...');
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      if (!this.currentVideoItem) {
        throw new Error('没有加载SVGA文件');
      }

      // 先停止，再重新开始
      this.player.stop();
      this.player.start();
      console.log('✅ SVGA animation replay command sent successfully');
    } catch (error) {
      console.error('❌ Failed to replay SVGA animation:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        hasPlayer: !!this.player,
        hasVideoItem: !!this.currentVideoItem,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 停止动画
  async stop(): Promise<void> {
    console.log('⏹️ Attempting to stop SVGA animation...');
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      this.player.stop();
      console.log('✅ SVGA animation stop command sent successfully');
    } catch (error) {
      console.error('❌ Failed to stop SVGA animation:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        hasPlayer: !!this.player,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 跳转到指定帧
  async seekToFrame(frame: number): Promise<void> {
    console.log(`🎯 Seeking to frame ${frame}...`);
    
    try {
      await this.ensureInitialized();
      
      if (!this.player) {
        throw new Error('播放器未初始化');
      }

      if (this.currentState.totalFrames === 0) {
        throw new Error('没有加载SVGA文件');
      }

      // 确保帧数在有效范围内
      const targetFrame = Math.max(0, Math.min(frame, this.currentState.totalFrames - 1));
      
      console.log('Player state before seek:', {
        totalFrames: this.currentState.totalFrames,
        targetFrame: targetFrame,
        currentFrame: this.currentState.currentFrame,
        playerMethods: Object.getOwnPropertyNames(Object.getPrototypeOf(this.player))
      });

      // 计算百分比 (svga-web 使用百分比进行跳转)
      const percentage = targetFrame / (this.currentState.totalFrames - 1);
      const clampedPercentage = Math.max(0, Math.min(1, percentage));
      
      console.log(`📊 Calculated percentage: ${(clampedPercentage * 100).toFixed(2)}%`);
      
      // 先更新状态，避免onProcess事件覆盖
      this.updateState({ currentFrame: targetFrame });
      
      // 尝试不同的API方法进行帧跳转
      let success = false;
      
      // 方法1: 尝试使用 stepToPercentage (官方文档推荐)
      if (typeof (this.player as any).stepToPercentage === 'function') {
        console.log('🎯 Using stepToPercentage method');
        (this.player as any).stepToPercentage(clampedPercentage, false);
        success = true;
      }
      // 方法2: 尝试使用 stepToFrame
      else if (typeof (this.player as any).stepToFrame === 'function') {
        console.log('🎯 Using stepToFrame method');
        (this.player as any).stepToFrame(targetFrame, false);
        success = true;
      }
      // 方法3: 尝试使用 setCurrentFrame (如果存在)
      else if (typeof (this.player as any).setCurrentFrame === 'function') {
        console.log('🎯 Using setCurrentFrame method');
        (this.player as any).setCurrentFrame(targetFrame);
        success = true;
      }
      // 方法4: 尝试使用 gotoAndStop (CreateJS风格)
      else if (typeof (this.player as any).gotoAndStop === 'function') {
        console.log('🎯 Using gotoAndStop method');
        (this.player as any).gotoAndStop(targetFrame);
        success = true;
      }
      // 方法5: 尝试直接设置 currentFrame 属性
      else if ('currentFrame' in this.player) {
        console.log('🎯 Setting currentFrame property directly');
        (this.player as any).currentFrame = targetFrame;
        success = true;
      }
      else {
        // 如果所有方法都不可用，记录可用的方法并抛出错误
        const availableMethods = Object.getOwnPropertyNames(Object.getPrototypeOf(this.player))
          .filter(name => typeof (this.player as any)[name] === 'function');
        const availableProperties = Object.getOwnPropertyNames(this.player);
        
        console.error('❌ No suitable seek method found. Available methods:', availableMethods);
        console.error('❌ Available properties:', availableProperties);
        
        throw new Error(`播放器不支持帧跳转功能。可用方法: ${availableMethods.join(', ')}`);
      }
      
      if (success) {
        console.log('✅ Successfully seeked to frame:', targetFrame);
      }
    } catch (error) {
      console.error('❌ Failed to seek to frame:', {
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        targetFrame: frame,
        totalFrames: this.currentState.totalFrames,
        hasPlayer: !!this.player,
        isDestroyed: this.isDestroyed
      });
      throw error;
    }
  }

  // 获取当前状态
  getState(): SvgaPlayerState {
    return { ...this.currentState };
  }

  // 获取视频尺寸信息
  getVideoDimensions(): { width: number; height: number } {
    if (!this.currentVideoItem) {
      return { width: 0, height: 0 };
    }

    // 尝试从videoItem获取尺寸信息
    // SVGA库中videoItem可能有以下属性：
    // - videoSize: { width, height }
    // - canvasSize: { width, height }
    // - params: { viewBoxWidth, viewBoxHeight }
    // - 或者直接的width, height属性
    
    let width = 0;
    let height = 0;

    // 方法1: 检查videoSize属性
    if (this.currentVideoItem.videoSize) {
      width = this.currentVideoItem.videoSize.width || 0;
      height = this.currentVideoItem.videoSize.height || 0;
    }
    
    // 方法2: 检查canvasSize属性
    if (width === 0 && height === 0 && this.currentVideoItem.canvasSize) {
      width = this.currentVideoItem.canvasSize.width || 0;
      height = this.currentVideoItem.canvasSize.height || 0;
    }
    
    // 方法3: 检查params中的viewBox尺寸
    if (width === 0 && height === 0 && this.currentVideoItem.params) {
      width = this.currentVideoItem.params.viewBoxWidth || 0;
      height = this.currentVideoItem.params.viewBoxHeight || 0;
    }
    
    // 方法4: 检查直接的width/height属性
    if (width === 0 && height === 0) {
      width = this.currentVideoItem.width || 0;
      height = this.currentVideoItem.height || 0;
    }
    
    // 方法5: 如果还是没有找到，尝试从canvas获取实际渲染尺寸
    if (width === 0 && height === 0 && this.canvas) {
      width = this.canvas.width || 0;
      height = this.canvas.height || 0;
    }
    
    console.log('📐 Video dimensions detected:', {
      width,
      height,
      videoItem: {
        videoSize: this.currentVideoItem.videoSize,
        canvasSize: this.currentVideoItem.canvasSize,
        params: this.currentVideoItem.params,
        directWidth: this.currentVideoItem.width,
        directHeight: this.currentVideoItem.height
      }
    });
    
    return { width, height };
  }

  // 销毁播放器
  async destroy(): Promise<void> {
    console.log('🗑️ Destroying SVGA player manager...');
    
    // 标记为已销毁，防止后续操作
    this.isDestroyed = true;
    
    try {
      // 等待初始化完成（如果正在进行）
      if (this.initializationPromise) {
        try {
          await this.initializationPromise;
        } catch {
          // 忽略初始化错误，继续销毁
        }
      }
      
      if (this.player) {
        console.log('⏹️ Stopping player before destroy...');
        try {
          this.player.stop();
        } catch (error) {
          console.warn('Warning: Error stopping player during destroy:', error);
        }
        this.player = null;
      }
      
      if (this.parser) {
        this.parser = null;
      }
      
      if (this.downloader) {
        this.downloader = null;
      }
      
      this.currentVideoItem = null;
      this.onStateChange = undefined;
      this.initializationPromise = null;
      
      // 重置状态
      this.currentState = {
        isPlaying: false,
        isPaused: false,
        currentFrame: 0,
        totalFrames: 0,
        duration: 0,
        fps: 0
      };
      
      console.log('✅ SVGA player manager destroyed successfully');
    } catch (error) {
      console.error('❌ Error during destroy:', error);
      throw error;
    }
  }
}

// 验证SVGA文件
export async function validateSvgaFile(file: File): Promise<{ isValid: boolean; error?: string }> {
  console.log('🔍 Starting SVGA file validation...');
  console.log('File info:', {
    name: file.name,
    size: file.size,
    type: file.type,
    lastModified: new Date(file.lastModified).toISOString()
  });

  // 检查文件是否存在
  if (!file) {
    const error = '文件不存在';
    console.error('❌ Validation failed:', error);
    return { isValid: false, error };
  }

  // 检查文件大小是否为0
  if (file.size === 0) {
    const error = '文件为空，请选择有效的SVGA文件';
    console.error('❌ Validation failed:', error);
    return { isValid: false, error };
  }

  // 检查文件扩展名
  const validExtensions = ['.svga'];
  const fileName = file.name.toLowerCase();
  const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
  
  if (!hasValidExtension) {
    const error = '请选择有效的SVGA文件（.svga）';
    console.error('❌ Validation failed:', error, 'File extension:', fileName.split('.').pop());
    return { isValid: false, error };
  }

  // 检查文件大小（限制为50MB）
  const maxSize = 50 * 1024 * 1024; // 50MB
  if (file.size > maxSize) {
    const error = `文件大小不能超过${formatFileSize(maxSize)}，当前文件大小：${formatFileSize(file.size)}`;
    console.error('❌ Validation failed:', error);
    return { isValid: false, error };
  }

  // 检查文件类型（SVGA文件通常是二进制格式）
  const validMimeTypes = [
    'application/octet-stream',
    'application/x-svga',
    'application/binary',
    'binary/octet-stream',
    '' // 某些系统可能不设置MIME类型
  ];
  
  if (file.type && !validMimeTypes.includes(file.type)) {
    console.warn('⚠️ Unexpected MIME type:', file.type, 'but continuing validation...');
  }

  try {
    // 读取文件头部字节进行更深入的验证
    console.log('🔍 Reading file header for validation...');
    const headerBuffer = await file.slice(0, 16).arrayBuffer();
    const headerBytes = new Uint8Array(headerBuffer);
    
    console.log('File header bytes:', Array.from(headerBytes).map(b => b.toString(16).padStart(2, '0')).join(' '));
    
    // SVGA文件通常以特定的字节序列开始
    // 这里可以添加更具体的文件头验证逻辑
    if (headerBytes.length < 4) {
      const error = '文件头部数据不完整，可能不是有效的SVGA文件';
      console.error('❌ Validation failed:', error);
      return { isValid: false, error };
    }
    
    // 检查是否为空文件或损坏文件
    const isAllZeros = headerBytes.every(byte => byte === 0);
    if (isAllZeros) {
      const error = '文件内容为空或已损坏，请选择有效的SVGA文件';
      console.error('❌ Validation failed:', error);
      return { isValid: false, error };
    }
    
    console.log('✅ SVGA file validation passed');
    return { isValid: true };
    
  } catch (error) {
    const errorMsg = `文件读取失败：${error instanceof Error ? error.message : '未知错误'}`;
    console.error('❌ Validation failed during file reading:', error);
    return { isValid: false, error: errorMsg };
  }
}

// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// 格式化时间
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 生成SVGA操作历史记录
export function createSvgaHistoryRecord(
  operation: SvgaOperation,
  fileName: string,
  fileInfo?: SvgaFileInfo
) {
  const timestamp = Date.now();
  const id = `svga_${timestamp}_${Math.random().toString(36).substr(2, 9)}`;
  
  let input = fileName;
  let output = '';
  
  switch (operation) {
    case 'upload':
      input = `上传文件: ${fileName}`;
      output = fileInfo ? `文件信息: ${fileInfo.width}x${fileInfo.height}, ${fileInfo.frames}帧, ${formatDuration(fileInfo.duration)}` : '上传成功';
      break;
    case 'play':
      input = `播放: ${fileName}`;
      output = '开始播放';
      break;
    case 'pause':
      input = `暂停: ${fileName}`;
      output = '已暂停';
      break;
    case 'replay':
      input = `重播: ${fileName}`;
      output = '重新开始播放';
      break;
    case 'preview':
      input = `预览: ${fileName}`;
      output = '预览模式';
      break;
  }
  
  return {
    id,
    type: 'svga' as const,
    operation,
    input,
    output,
    timestamp,
    metadata: fileInfo ? {
      fileName: fileInfo.name,
      fileSize: fileInfo.size,
      width: fileInfo.width,
      height: fileInfo.height,
      frames: fileInfo.frames,
      fps: fileInfo.fps,
      duration: fileInfo.duration
    } : undefined
  };
}