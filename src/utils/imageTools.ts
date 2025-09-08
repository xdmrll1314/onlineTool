// 图片工具函数库

// 支持的图片格式
export const SUPPORTED_IMAGE_FORMATS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/bmp': '.bmp'
};

// 图片质量选项
export const QUALITY_OPTIONS = [
  { label: '高质量 (90%)', value: 0.9 },
  { label: '中等质量 (70%)', value: 0.7 },
  { label: '低质量 (50%)', value: 0.5 },
  { label: '最低质量 (30%)', value: 0.3 }
];

// 图片信息接口
export interface ImageInfo {
  name: string;
  size: number;
  type: string;
  width: number;
  height: number;
  lastModified: number;
}

// 转换选项接口
export interface ConvertOptions {
  format: string;
  quality?: number;
  width?: number;
  height?: number;
}

// 验证文件是否为图片
export const isValidImageFile = (file: File): boolean => {
  return Object.keys(SUPPORTED_IMAGE_FORMATS).includes(file.type);
};

// 格式化文件大小
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// 获取图片信息
export const getImageInfo = (file: File): Promise<ImageInfo> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        name: file.name,
        size: file.size,
        type: file.type,
        width: img.width,
        height: img.height,
        lastModified: file.lastModified
      });
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('无法加载图片'));
    };
    
    img.src = url;
  });
};

// 创建图片预览URL
export const createImagePreview = (file: File): string => {
  return URL.createObjectURL(file);
};

// 释放图片预览URL
export const revokeImagePreview = (url: string): void => {
  URL.revokeObjectURL(url);
};

// 图片格式转换
export const convertImageFormat = (
  file: File,
  options: ConvertOptions
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      // 设置画布尺寸
      const targetWidth = options.width || img.width;
      const targetHeight = options.height || img.height;
      
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      // 绘制图片
      ctx?.drawImage(img, 0, 0, targetWidth, targetHeight);
      
      // 转换格式
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('图片转换失败'));
          }
        },
        options.format,
        options.quality
      );
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败'));
    };
    
    img.src = url;
  });
};

// 压缩图片
export const compressImage = (
  file: File,
  quality: number = 0.7,
  maxWidth?: number,
  maxHeight?: number
): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      let { width, height } = img;
      
      // 计算压缩后的尺寸
      if (maxWidth && width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }
      
      if (maxHeight && height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
      }
      
      canvas.width = width;
      canvas.height = height;
      
      // 绘制压缩后的图片
      ctx?.drawImage(img, 0, 0, width, height);
      
      // 输出压缩后的图片
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('图片压缩失败'));
          }
        },
        file.type,
        quality
      );
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败'));
    };
    
    img.src = url;
  });
};

// 下载图片
export const downloadImage = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// 批量处理图片
export const batchProcessImages = async (
  files: File[],
  options: ConvertOptions
): Promise<{ file: File; result: Blob; error?: string }[]> => {
  const results = [];
  
  for (const file of files) {
    try {
      if (!isValidImageFile(file)) {
        results.push({
          file,
          result: new Blob(),
          error: '不支持的图片格式'
        });
        continue;
      }
      
      const result = await convertImageFormat(file, options);
      results.push({ file, result });
    } catch (error) {
      results.push({
        file,
        result: new Blob(),
        error: error instanceof Error ? error.message : '处理失败'
      });
    }
  }
  
  return results;
};

// 获取图片主色调
export const getImageDominantColor = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      URL.revokeObjectURL(url);
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      
      const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
      if (!imageData) {
        reject(new Error('无法获取图片数据'));
        return;
      }
      
      const data = imageData.data;
      let r = 0, g = 0, b = 0;
      const pixelCount = data.length / 4;
      
      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
      }
      
      r = Math.floor(r / pixelCount);
      g = Math.floor(g / pixelCount);
      b = Math.floor(b / pixelCount);
      
      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      resolve(hex);
    };
    
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('图片加载失败'));
    };
    
    img.src = url;
  });
};