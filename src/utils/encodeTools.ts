import { ToolResult } from '../types';

/**
 * URL编码工具
 * @param input 输入字符串
 * @returns 编码结果
 */
export function urlEncode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    const encoded = encodeURIComponent(input);
    
    return {
      output: encoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `URL编码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * URL解码工具
 * @param input 输入的编码字符串
 * @returns 解码结果
 */
export function urlDecode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    const decoded = decodeURIComponent(input);
    
    return {
      output: decoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `URL解码失败: ${error instanceof Error ? error.message : '输入包含无效的URL编码字符'}`,
      isValid: false
    };
  }
}

/**
 * Base64编码工具
 * @param input 输入字符串
 * @returns 编码结果
 */
export function base64Encode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    // 使用btoa进行Base64编码，但需要先处理Unicode字符
    const encoded = btoa(unescape(encodeURIComponent(input)));
    
    return {
      output: encoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `Base64编码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * Base64解码工具
 * @param input 输入的Base64编码字符串
 * @returns 解码结果
 */
export function base64Decode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    // 验证Base64格式
    if (!isValidBase64(input)) {
      return {
        output: '输入不是有效的Base64编码字符串',
        isValid: false
      };
    }

    // 使用atob进行Base64解码，然后处理Unicode字符
    const decoded = decodeURIComponent(escape(atob(input)));
    
    return {
      output: decoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `Base64解码失败: ${error instanceof Error ? error.message : '输入包含无效的Base64字符'}`,
      isValid: false
    };
  }
}

/**
 * 验证Base64格式
 * @param str 待验证的字符串
 * @returns 是否为有效的Base64格式
 */
function isValidBase64(str: string): boolean {
  // Base64正则表达式
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
  
  // 检查字符串长度是否为4的倍数
  if (str.length % 4 !== 0) {
    return false;
  }
  
  return base64Regex.test(str);
}

/**
 * HTML实体编码工具
 * @param input 输入字符串
 * @returns 编码结果
 */
export function htmlEncode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    const encoded = input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/ /g, '&nbsp;');
    
    return {
      output: encoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `HTML编码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * HTML实体解码工具
 * @param input 输入的HTML编码字符串
 * @returns 解码结果
 */
export function htmlDecode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    const decoded = input
      .replace(/&nbsp;/g, ' ')
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&amp;/g, '&');
    
    return {
      output: decoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `HTML解码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * Unicode编码工具
 * @param input 输入字符串
 * @returns 编码结果
 */
export function unicodeEncode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    let encoded = '';
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      if (code > 127) {
        encoded += '\\u' + code.toString(16).padStart(4, '0');
      } else {
        encoded += input.charAt(i);
      }
    }
    
    return {
      output: encoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `Unicode编码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}

/**
 * Unicode解码工具
 * @param input 输入的Unicode编码字符串
 * @returns 解码结果
 */
export function unicodeDecode(input: string): ToolResult {
  try {
    if (input === '') {
      return {
        output: '',
        isValid: true
      };
    }

    const decoded = input.replace(/\\u([0-9a-fA-F]{4})/g, (match, code) => {
      return String.fromCharCode(parseInt(code, 16));
    });
    
    return {
      output: decoded,
      isValid: true
    };
  } catch (error) {
    return {
      output: `Unicode解码失败: ${error instanceof Error ? error.message : '未知错误'}`,
      isValid: false
    };
  }
}