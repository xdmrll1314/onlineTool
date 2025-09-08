// 计算器工具函数

// 基本运算符
export const OPERATORS = {
  '+': (a: number, b: number) => a + b,
  '-': (a: number, b: number) => a - b,
  '*': (a: number, b: number) => a * b,
  '×': (a: number, b: number) => a * b,
  '/': (a: number, b: number) => b !== 0 ? a / b : NaN,
  '÷': (a: number, b: number) => b !== 0 ? a / b : NaN,
  '%': (a: number, b: number) => a % b,
  '^': (a: number, b: number) => Math.pow(a, b),
  '**': (a: number, b: number) => Math.pow(a, b)
};

// 科学计算函数
export const SCIENTIFIC_FUNCTIONS = {
  sin: (x: number) => Math.sin(x),
  cos: (x: number) => Math.cos(x),
  tan: (x: number) => Math.tan(x),
  asin: (x: number) => Math.asin(x),
  acos: (x: number) => Math.acos(x),
  atan: (x: number) => Math.atan(x),
  log: (x: number) => Math.log10(x),
  ln: (x: number) => Math.log(x),
  sqrt: (x: number) => Math.sqrt(x),
  abs: (x: number) => Math.abs(x),
  ceil: (x: number) => Math.ceil(x),
  floor: (x: number) => Math.floor(x),
  round: (x: number) => Math.round(x)
};

// 常量
export const CONSTANTS = {
  pi: Math.PI,
  e: Math.E
};

// 计算结果接口
export interface CalculationResult {
  expression: string;
  result: number | string;
  isValid: boolean;
  error?: string;
}

// 表达式验证
export function validateExpression(expression: string): boolean {
  // 移除空格
  const cleaned = expression.replace(/\s/g, '');
  
  // 检查是否为空
  if (!cleaned) return false;
  
  // 检查括号是否匹配
  let parenthesesCount = 0;
  for (const char of cleaned) {
    if (char === '(') parenthesesCount++;
    if (char === ')') parenthesesCount--;
    if (parenthesesCount < 0) return false;
  }
  
  return parenthesesCount === 0;
}

// 安全的表达式计算
export function safeEvaluate(expression: string): CalculationResult {
  try {
    // 验证表达式
    if (!validateExpression(expression)) {
      return {
        expression,
        result: 'Error',
        isValid: false,
        error: '无效的表达式'
      };
    }
    
    // 替换常用符号
    let processedExpression = expression
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/π/g, Math.PI.toString())
      .replace(/e/g, Math.E.toString());
    
    // 处理科学函数
    Object.entries(SCIENTIFIC_FUNCTIONS).forEach(([name, func]) => {
      const regex = new RegExp(`${name}\\(([^)]+)\\)`, 'g');
      processedExpression = processedExpression.replace(regex, (match, args) => {
        try {
          const argValue = safeEvaluate(args).result;
          if (typeof argValue === 'number') {
            return func(argValue).toString();
          }
          return 'NaN';
        } catch {
          return 'NaN';
        }
      });
    });
    
    // 使用Function构造器安全计算
    const result = new Function('return ' + processedExpression)();
    
    // 检查结果
    if (typeof result !== 'number' || !isFinite(result)) {
      return {
        expression,
        result: 'Error',
        isValid: false,
        error: '计算结果无效'
      };
    }
    
    return {
      expression,
      result: Number(result.toFixed(10)), // 限制小数位数
      isValid: true
    };
    
  } catch (error) {
    return {
      expression,
      result: 'Error',
      isValid: false,
      error: error instanceof Error ? error.message : '计算错误'
    };
  }
}

// 格式化数字显示
export function formatNumber(num: number): string {
  if (!isFinite(num)) return 'Error';
  
  // 如果是整数，直接返回
  if (Number.isInteger(num)) {
    return num.toString();
  }
  
  // 如果小数位数过多，使用科学计数法
  if (Math.abs(num) < 0.000001 || Math.abs(num) > 999999999) {
    return num.toExponential(6);
  }
  
  // 保留适当的小数位数
  return parseFloat(num.toFixed(10)).toString();
}

// 角度转弧度
export function degToRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

// 弧度转角度
export function radToDeg(radians: number): number {
  return radians * (180 / Math.PI);
}

// 计算器按钮配置
export const CALCULATOR_BUTTONS = [
  // 第一行：清除和删除
  [{ label: 'C', type: 'clear', className: 'bg-red-500 hover:bg-red-600' },
   { label: '⌫', type: 'backspace', className: 'bg-orange-500 hover:bg-orange-600' },
   { label: '(', type: 'operator', className: 'bg-gray-500 hover:bg-gray-600' },
   { label: ')', type: 'operator', className: 'bg-gray-500 hover:bg-gray-600' }],
  
  // 第二行：科学函数
  [{ label: 'sin', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' },
   { label: 'cos', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' },
   { label: 'tan', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' },
   { label: '÷', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' }],
  
  // 第三行：数字和运算符
  [{ label: '7', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '8', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '9', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '×', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' }],
  
  // 第四行
  [{ label: '4', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '5', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '6', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '-', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' }],
  
  // 第五行
  [{ label: '1', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '2', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '3', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '+', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' }],
  
  // 第六行
  [{ label: '0', type: 'number', className: 'bg-gray-700 hover:bg-gray-600 col-span-2' },
   { label: '.', type: 'number', className: 'bg-gray-700 hover:bg-gray-600' },
   { label: '=', type: 'equals', className: 'bg-green-500 hover:bg-green-600' }]
];

// 扩展科学计算按钮
export const SCIENTIFIC_BUTTONS = [
  [{ label: 'π', type: 'constant', className: 'bg-purple-500 hover:bg-purple-600' },
   { label: 'e', type: 'constant', className: 'bg-purple-500 hover:bg-purple-600' },
   { label: 'ln', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' },
   { label: 'log', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' }],
  
  [{ label: 'sqrt', type: 'function', className: 'bg-blue-500 hover:bg-blue-600' },
   { label: '^', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' },
   { label: '%', type: 'operator', className: 'bg-orange-500 hover:bg-orange-600' },
   { label: '±', type: 'operator', className: 'bg-gray-500 hover:bg-gray-600' }]
];