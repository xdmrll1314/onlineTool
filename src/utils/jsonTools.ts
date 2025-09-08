import { ToolResult } from '../types';

/**
 * JSON格式化工具
 * @param input 输入的JSON字符串
 * @param indent 缩进空格数，默认为2
 * @returns 格式化结果
 */
export function formatJson(input: string, indent: number = 2): ToolResult {
  try {
    if (!input.trim()) {
      return {
        output: '输入内容不能为空',
        isValid: false
      };
    }

    // 解析JSON
    const parsed = JSON.parse(input);
    
    // 格式化输出
    const formatted = JSON.stringify(parsed, null, indent);
    
    return {
      output: formatted,
      isValid: true
    };
  } catch (error) {
    return {
      output: `JSON格式错误: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * JSON压缩工具
 * @param input 输入的JSON字符串
 * @returns 压缩结果
 */
export function compressJson(input: string): ToolResult {
  try {
    if (!input.trim()) {
      return {
        output: '输入内容不能为空',
        isValid: false
      };
    }

    // 解析JSON
    const parsed = JSON.parse(input);
    
    // 压缩输出（无缩进和空格）
    const compressed = JSON.stringify(parsed);
    
    return {
      output: compressed,
      isValid: true
    };
  } catch (error) {
    return {
      output: `JSON格式错误: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * JSON验证工具
 * @param input 输入的JSON字符串
 * @returns 验证结果
 */
export function validateJson(input: string): ToolResult {
  try {
    if (!input.trim()) {
      return {
        output: '输入内容不能为空',
        isValid: false
      };
    }

    // 尝试解析JSON
    const parsed = JSON.parse(input);
    
    // 获取JSON信息
    const info = getJsonInfo(parsed);
    
    return {
      output: `JSON格式正确！\n\n统计信息：\n${info}`,
      isValid: true,
      info: JSON.stringify(getJsonInfo(parsed))
    };
  } catch (error) {
    return {
      output: `JSON格式错误: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * 获取JSON统计信息
 * @param obj 解析后的JSON对象
 * @returns 统计信息字符串
 */
export function getJsonInfo(obj: any): string {
  const info: string[] = [];
  
  // 数据类型
  const type = Array.isArray(obj) ? 'Array' : typeof obj;
  info.push(`数据类型: ${type}`);
  
  if (typeof obj === 'object' && obj !== null) {
    if (Array.isArray(obj)) {
      info.push(`数组长度: ${obj.length}`);
      if (obj.length > 0) {
        const elementTypes = [...new Set(obj.map(item => 
          Array.isArray(item) ? 'Array' : typeof item
        ))];
        info.push(`元素类型: ${elementTypes.join(', ')}`);
      }
    } else {
      const keys = Object.keys(obj);
      info.push(`对象属性数: ${keys.length}`);
      if (keys.length > 0) {
        info.push(`属性名: ${keys.slice(0, 10).join(', ')}${keys.length > 10 ? '...' : ''}`);
      }
    }
  }
  
  // JSON字符串长度
  const jsonString = JSON.stringify(obj);
  info.push(`JSON字符串长度: ${jsonString.length}`);
  
  // 嵌套深度
  const depth = getMaxDepth(obj);
  info.push(`最大嵌套深度: ${depth}`);
  
  return info.join('\n');
}

/**
 * 计算JSON对象的最大嵌套深度
 * @param obj JSON对象
 * @returns 最大深度
 */
function getMaxDepth(obj: any): number {
  if (typeof obj !== 'object' || obj === null) {
    return 0;
  }
  
  let maxDepth = 0;
  
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const depth = getMaxDepth(item);
      maxDepth = Math.max(maxDepth, depth);
    }
  } else {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const depth = getMaxDepth(obj[key]);
        maxDepth = Math.max(maxDepth, depth);
      }
    }
  }
  
  return maxDepth + 1;
}

/**
 * JSON去除转义工具
 * @param input 输入的JSON字符串（可能包含转义字符）
 * @returns 去除转义后的结果
 */
export function unescapeJson(input: string): ToolResult {
  try {
    if (!input.trim()) {
      return {
        output: '输入内容不能为空',
        isValid: false
      };
    }

    // 去除常见的转义字符
    let unescaped = input
      .replace(/\\"/g, '"')        // 去除 \" -> "
      .replace(/\\\\/g, '/')       // 去除 \\ -> \
      .replace(/\\n/g, '\n')       // 去除 \n -> 换行
      .replace(/\\r/g, '\r')       // 去除 \r -> 回车
      .replace(/\\t/g, '\t')       // 去除 \t -> 制表符
      .replace(/\\b/g, '\b')       // 去除 \b -> 退格
      .replace(/\\f/g, '\f')       // 去除 \f -> 换页
      .replace(/\\u([0-9a-fA-F]{4})/g, (match, hex) => {
        // 去除 Unicode 转义 \uXXXX
        return String.fromCharCode(parseInt(hex, 16));
      });

    // 尝试验证去除转义后的JSON是否有效
    try {
      JSON.parse(unescaped);
    } catch (parseError) {
      // 如果解析失败，仍然返回去除转义的结果，但标记为可能无效
      return {
        output: unescaped,
        isValid: true,
        info: '注意：去除转义后的内容可能不是有效的JSON格式'
      };
    }

    return {
      output: unescaped,
      isValid: true
    };
  } catch (error) {
    return {
      output: `处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * JSON美化工具（带颜色高亮的HTML输出）
 * @param input 输入的JSON字符串
 * @returns 美化后的HTML字符串
 */
export function beautifyJsonToHtml(input: string): ToolResult {
  try {
    const result = formatJson(input, 2);
    if (!result.isValid) {
      return result;
    }
    
    // 简单的语法高亮
    let highlighted = result.output
      .replace(/"([^"]+)":/g, '<span class="text-blue-600">"$1"</span>:')
      .replace(/: "([^"]*)"/g, ': <span class="text-green-600">"$1"</span>')
      .replace(/: (true|false)/g, ': <span class="text-purple-600">$1</span>')
      .replace(/: (null)/g, ': <span class="text-gray-500">$1</span>')
      .replace(/: (\d+)/g, ': <span class="text-orange-600">$1</span>');
    
    return {
      output: `<pre class="bg-gray-50 p-4 rounded-lg overflow-auto"><code>${highlighted}</code></pre>`,
      isValid: true
    };
  } catch (error) {
    return {
      output: `处理失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}