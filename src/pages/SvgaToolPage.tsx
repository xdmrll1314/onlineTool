import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Square, FileVideo, AlertCircle, Info, FolderOpen } from 'lucide-react';
import { SvgaPlayerManager, SvgaPlayerState, SvgaFileInfo, validateSvgaFile, formatFileSize, formatDuration } from '../utils/svgaTools';

const SvgaToolPage: React.FC = () => {
  const [fileInfo, setFileInfo] = useState<SvgaFileInfo | null>(null);
  const [playerState, setPlayerState] = useState<SvgaPlayerState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const playerManagerRef = useRef<SvgaPlayerManager | null>(null);

  // 初始化播放器
  useEffect(() => {
    const initPlayer = async () => {
      // 等待Canvas元素完全准备好
      let canvasCheckCount = 0;
      const maxCanvasChecks = 50; // 最多检查5秒
      
      while (!canvasRef.current && canvasCheckCount < maxCanvasChecks) {
        console.log(`⏳ 等待Canvas元素准备... (${canvasCheckCount + 1}/${maxCanvasChecks})`);
        await new Promise(resolve => setTimeout(resolve, 100));
        canvasCheckCount++;
      }
      
      if (!canvasRef.current) {
        console.error('❌ Canvas元素未找到');
        setError('Canvas元素未找到，请刷新页面重试');
        return;
      }

      // 等待Canvas元素在DOM中完全渲染
      let renderCheckCount = 0;
      const maxRenderChecks = 30;
      
      while (canvasRef.current.offsetWidth === 0 && renderCheckCount < maxRenderChecks) {
        console.log(`⏳ 等待Canvas渲染完成... (${renderCheckCount + 1}/${maxRenderChecks})`);
        await new Promise(resolve => setTimeout(resolve, 100));
        renderCheckCount++;
      }

      try {
        console.log('🔄 开始初始化SVGA播放器...');
        console.log('📐 Canvas信息:', {
          element: canvasRef.current,
          width: canvasRef.current.width,
          height: canvasRef.current.height,
          offsetWidth: canvasRef.current.offsetWidth,
          offsetHeight: canvasRef.current.offsetHeight,
          clientWidth: canvasRef.current.clientWidth,
          clientHeight: canvasRef.current.clientHeight
        });
        
        // 确保Canvas有合适的尺寸
        if (canvasRef.current.width === 0 || canvasRef.current.height === 0) {
          console.log('⚙️ 设置Canvas默认尺寸');
          canvasRef.current.width = 400;
          canvasRef.current.height = 400;
        }
        
        // 再等待一小段时间确保Canvas完全准备
        await new Promise(resolve => setTimeout(resolve, 300));
        
        playerManagerRef.current = new SvgaPlayerManager(
          canvasRef.current,
          (state: SvgaPlayerState) => {
            console.log('📊 播放器状态更新:', state);
            setPlayerState(state);
          }
        );
        
        console.log('✅ SVGA播放器初始化成功');
        setError(null); // 清除之前的错误
      } catch (err) {
        console.error('❌ SVGA播放器初始化失败:', err);
        const errorMessage = err instanceof Error ? err.message : '播放器初始化失败';
        setError(`播放器初始化失败: ${errorMessage}`);
        
        // 重试机制 - 只重试一次
        if (canvasCheckCount < 2) {
          console.log('🔄 尝试重新初始化播放器...');
          setTimeout(() => {
            if (!playerManagerRef.current && canvasRef.current) {
              initPlayer();
            }
          }, 2000);
        }
      }
    };

    // 延迟初始化，确保组件完全挂载和Canvas元素渲染
    const timer = setTimeout(initPlayer, 500);

    return () => {
      clearTimeout(timer);
      if (playerManagerRef.current) {
        console.log('🧹 清理播放器资源...');
        // 异步销毁播放器，但不等待完成
        playerManagerRef.current.destroy().catch(err => {
          console.error('播放器销毁时出错:', err);
        });
        playerManagerRef.current = null;
      }
    };
  }, []);

  // 处理文件加载
  const handleFileLoad = useCallback(async (file: File) => {
    console.log('📁 开始加载文件:', file.name);
    
    // 等待播放器初始化完成，最多等待3秒
    let retryCount = 0;
    const maxRetries = 30; // 30次 * 100ms = 3秒
    
    while (!playerManagerRef.current && retryCount < maxRetries) {
      console.log(`⏳ 等待播放器初始化... (${retryCount + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, 100));
      retryCount++;
    }
    
    // 检查播放器是否已初始化
    if (!playerManagerRef.current) {
      console.error('❌ 播放器初始化超时，无法加载文件');
      setError('播放器初始化超时，请刷新页面重试');
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileInfo(null);

    try {
      console.log('🔍 验证文件格式...');
      const validation = await validateSvgaFile(file);
      if (!validation.isValid) {
        console.error('❌ 文件验证失败:', validation.error);
        setError(validation.error || '文件验证失败');
        return;
      }

      console.log('📖 读取文件内容...');
      const arrayBuffer = await file.arrayBuffer();
      
      console.log('🎬 加载SVGA动画...');
      await playerManagerRef.current.loadSvgaFile(file);
      
      console.log('📊 获取文件信息...');
      const state = playerManagerRef.current.getState();
      const dimensions = playerManagerRef.current.getVideoDimensions();
      
      setFileInfo({
        name: file.name,
        size: file.size,
        type: file.type,
        width: dimensions.width,
        height: dimensions.height,
        frames: state.totalFrames,
        fps: state.fps,
        duration: state.duration
      });
      
      console.log('✅ SVGA工具操作完成:', {
          fileName: file.name,
          size: `${(file.size / 1024).toFixed(2)}KB`,
          dimensions: `${dimensions.width}x${dimensions.height}`,
          frames: state.totalFrames,
          fps: state.fps,
          duration: `${state.duration.toFixed(2)}s`
        });
    } catch (err) {
      console.error('❌ 文件加载失败:', err);
      const errorMessage = err instanceof Error ? err.message : '文件加载失败';
      setError(`文件加载失败: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 处理文件选择
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileLoad(files[0]);
    }
  }, [handleFileLoad]);

  // 播放/暂停切换函数
  const handlePlayPause = useCallback(async () => {
    if (!playerManagerRef.current || !fileInfo) {
      console.error('❌ 播放器未初始化或文件未加载');
      setError('播放器未初始化或文件未加载');
      return;
    }
    
    try {
      if (playerState?.isPlaying) {
        console.log('⏸️ 暂停播放');
        await playerManagerRef.current.pause();
      } else {
        console.log('▶️ 开始播放');
        if (playerState?.isPaused) {
          await playerManagerRef.current.resume();
        } else {
          await playerManagerRef.current.play();
        }
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : (playerState?.isPlaying ? '暂停失败' : '播放失败');
      console.error('❌ 操作失败:', err);
      setError(errorMessage);
    }
  }, [playerState, fileInfo]);

  const handleReplay = useCallback(async () => {
    if (!playerManagerRef.current || !fileInfo) {
      console.error('❌ 播放器未初始化或文件未加载');
      setError('播放器未初始化或文件未加载');
      return;
    }
    
    try {
      console.log('🔄 重新播放');
      await playerManagerRef.current.replay();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '重播失败';
      console.error('❌ 重播失败:', err);
      setError('重播失败');
    }
  }, [fileInfo]);

  const handleStop = useCallback(async () => {
    if (!playerManagerRef.current) {
      console.error('❌ 播放器未初始化');
      setError('播放器未初始化');
      return;
    }
    
    try {
      console.log('⏹️ 停止播放');
      await playerManagerRef.current.stop();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '停止失败';
      console.error('❌ 停止失败:', err);
      setError('停止失败');
    }
  }, []);



  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* 页面标题 */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">SVGA 预览工具</h1>
          <p className="text-gray-600">选择并预览本地 SVGA 动画文件，支持播放控制和实时预览</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
            <FileVideo className="w-5 h-5 mr-2 text-purple-600" />
            SVGA 文件选择
          </h2>
          
          {/* 文件选择区域 */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-6">
            <FolderOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              选择本地 SVGA 文件进行预览
            </p>
            <p className="text-sm text-gray-500 mb-4">
              支持 .svga 格式，最大文件大小 50MB
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              {isLoading ? '加载中...' : '选择文件'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".svga"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

              {/* 错误信息 */}
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-red-700 font-medium">加载失败</p>
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                </div>
              )}

              {/* 文件信息 */}
              {fileInfo && (
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center mb-3">
                    <Info className="w-5 h-5 text-blue-500 mr-2" />
                    <h3 className="font-medium text-blue-800">文件信息</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">文件名：</span>
                      <span className="font-medium">{fileInfo.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">文件大小：</span>
                      <span className="font-medium">{formatFileSize(fileInfo.size)}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">尺寸：</span>
                      <span className="font-medium">{fileInfo.width} × {fileInfo.height}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">帧数：</span>
                      <span className="font-medium">{fileInfo.frames} 帧</span>
                    </div>
                    <div>
                      <span className="text-gray-600">帧率：</span>
                      <span className="font-medium">{fileInfo.fps} FPS</span>
                    </div>
                    <div>
                      <span className="text-gray-600">时长：</span>
                      <span className="font-medium">{formatDuration(fileInfo.duration)}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* SVGA 播放器 */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">SVGA 预览</h3>
                
                {/* 预览容器 */}
                <div className="flex justify-center items-center py-8">
                  <div className="relative bg-gray-100 border-2 border-gray-300 rounded-lg p-4" style={{ width: '400px', height: '400px' }}>
                    <canvas
                      ref={canvasRef}
                      className="w-full h-full object-contain"
                      style={{ backgroundColor: 'transparent' }}
                      width={400}
                      height={400}
                    />
                    {!fileInfo && (
                      <div className="absolute inset-0 flex flex-col justify-center items-center text-gray-400">
                        <FileVideo className="w-16 h-16 mb-4 opacity-50" />
                        <p className="text-sm">请选择SVGA文件</p>
                        <p className="text-xs">开始预览</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* 播放控制 */}
                <div className="mt-4 space-y-4">
                  {/* 控制按钮 */}
                  <div className="flex justify-center space-x-3">
                    <button
                      onClick={handlePlayPause}
                      disabled={!fileInfo}
                      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white p-3 rounded-full transition-colors duration-200"
                      title={playerState?.isPlaying ? '暂停' : '播放'}
                    >
                      {playerState?.isPlaying ? (
                        <Pause className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5" />
                      )}
                    </button>
                    
                    <button
                      onClick={handleReplay}
                      disabled={!fileInfo}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white p-3 rounded-full transition-colors duration-200"
                      title="重播"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={handleStop}
                      disabled={!fileInfo}
                      className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white p-3 rounded-full transition-colors duration-200"
                      title="停止"
                    >
                      <Square className="w-5 h-5" />
                    </button>
                  </div>


                </div>
              </div>
        </div>
      </div>


    </div>
  );
};

export default SvgaToolPage;