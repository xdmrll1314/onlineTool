import React, { useState, useEffect } from 'react';
import { Calculator } from 'lucide-react';
import { 
  safeEvaluate, 
  formatNumber, 
  CALCULATOR_BUTTONS, 
  SCIENTIFIC_BUTTONS,
  CalculationResult 
} from '../utils/calculatorTools';

const CalculatorToolPage: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [isResult, setIsResult] = useState(false);
  const [showScientific, setShowScientific] = useState(false);


  // 处理按钮点击
  const handleButtonClick = (button: any) => {
    switch (button.type) {
      case 'number':
        handleNumber(button.label);
        break;
      case 'operator':
        handleOperator(button.label);
        break;
      case 'function':
        handleFunction(button.label);
        break;
      case 'constant':
        handleConstant(button.label);
        break;
      case 'clear':
        handleClear();
        break;
      case 'backspace':
        handleBackspace();
        break;
      case 'equals':
        handleEquals();
        break;
    }
  };

  // 处理数字输入
  const handleNumber = (num: string) => {
    if (isResult) {
      setDisplay(num);
      setExpression(num);
      setIsResult(false);
    } else {
      const newExpression = expression + num;
      setExpression(newExpression);
      setDisplay(newExpression);
    }
  };

  // 处理运算符
  const handleOperator = (op: string) => {
    if (op === '±') {
      // 正负号切换
      if (expression) {
        const newExpression = expression.startsWith('-') 
          ? expression.slice(1) 
          : '-' + expression;
        setExpression(newExpression);
        setDisplay(newExpression);
      }
      return;
    }

    if (isResult) {
      setExpression(display + op);
      setDisplay(display + op);
      setIsResult(false);
    } else {
      const newExpression = expression + op;
      setExpression(newExpression);
      setDisplay(newExpression);
    }
  };

  // 处理函数
  const handleFunction = (func: string) => {
    const newExpression = expression + func + '(';
    setExpression(newExpression);
    setDisplay(newExpression);
    setIsResult(false);
  };

  // 处理常量
  const handleConstant = (constant: string) => {
    if (isResult) {
      setExpression(constant);
      setDisplay(constant);
      setIsResult(false);
    } else {
      const newExpression = expression + constant;
      setExpression(newExpression);
      setDisplay(newExpression);
    }
  };

  // 清除
  const handleClear = () => {
    setDisplay('0');
    setExpression('');
    setIsResult(false);
  };

  // 退格
  const handleBackspace = () => {
    if (isResult) {
      handleClear();
      return;
    }

    if (expression.length > 0) {
      const newExpression = expression.slice(0, -1);
      setExpression(newExpression);
      setDisplay(newExpression || '0');
    }
  };

  // 计算结果
  const handleEquals = () => {
    if (!expression) return;

    const result: CalculationResult = safeEvaluate(expression);
    
    if (result.isValid && typeof result.result === 'number') {
      const formattedResult = formatNumber(result.result);
      setDisplay(formattedResult);
      setIsResult(true);
      

    } else {
      setDisplay('Error');
      setIsResult(true);
      

    }
  };

  // 处理粘贴功能
  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      // 验证粘贴的内容是否为有效的数学表达式
      const validChars = /^[0-9+\-*/().%πe\s×÷^√sincostan()lnlog]+$/i;
      if (validChars.test(text)) {
        if (isResult) {
          setExpression(text);
          setDisplay(text);
          setIsResult(false);
        } else {
          const newExpression = expression + text;
          setExpression(newExpression);
          setDisplay(newExpression);
        }
      }
    } catch (err) {
      console.log('无法访问剪贴板');
    }
  };

  // 键盘事件处理
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      const key = event.key;
      
      // 处理粘贴快捷键
      if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'v') {
        event.preventDefault();
        handlePaste();
        return;
      }
      
      if (key >= '0' && key <= '9' || key === '.') {
        handleNumber(key);
      } else if (['+', '-', '*', '/', '%'].includes(key)) {
        handleOperator(key === '*' ? '×' : key === '/' ? '÷' : key);
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault();
        handleEquals();
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        handleClear();
      } else if (key === 'Backspace') {
        handleBackspace();
      } else if (key === '(' || key === ')') {
        handleOperator(key);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [expression, isResult]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Calculator className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-800">计算器工具</h1>
          </div>
          <p className="text-gray-600">支持基本运算和科学计算功能</p>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* 计算器主体 */}
          <div>
            <div className="bg-white rounded-xl shadow-lg p-6">
              {/* 显示屏 */}
              <div className="mb-6">
                <div className="bg-gray-900 text-white p-4 rounded-lg relative group">
                  <div className="text-sm text-gray-400 mb-1 min-h-[20px]">
                    {expression && !isResult ? expression : ''}
                  </div>
                  <div className="text-2xl font-mono text-right break-all">
                    {display}
                  </div>
                  {/* 粘贴按钮 */}
                  <button
                    onClick={handlePaste}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-700 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs"
                    title="粘贴 (Ctrl+V)"
                  >
                    粘贴
                  </button>
                </div>
              </div>

              {/* 模式切换 */}
              <div className="flex gap-2 mb-4">
                <button
                  onClick={() => setShowScientific(false)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    !showScientific 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  基础
                </button>
                <button
                  onClick={() => setShowScientific(true)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    showScientific 
                      ? 'bg-blue-500 text-white' 
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  科学
                </button>
              </div>

              {/* 科学计算按钮 */}
              {showScientific && (
                <div className="mb-4">
                  {SCIENTIFIC_BUTTONS.map((row, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-4 gap-2 mb-2">
                      {row.map((button, buttonIndex) => (
                        <button
                          key={buttonIndex}
                          onClick={() => handleButtonClick(button)}
                          className={`h-12 rounded-lg font-medium text-white transition-colors ${
                            button.className
                          }`}
                        >
                          {button.label}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {/* 基础计算按钮 */}
              <div>
                {CALCULATOR_BUTTONS.map((row, rowIndex) => (
                  <div key={rowIndex} className="grid grid-cols-4 gap-2 mb-2">
                    {row.map((button, buttonIndex) => (
                      <button
                        key={buttonIndex}
                        onClick={() => handleButtonClick(button)}
                        className={`h-12 rounded-lg font-medium text-white transition-colors ${
                          button.className
                        } ${button.label === '0' ? 'col-span-2' : ''}`}
                      >
                        {button.label}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>


        </div>

        {/* 使用说明 */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">使用说明</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-800 mb-2">基本功能</h4>
              <ul className="space-y-1">
                <li>• 支持基本四则运算（+、-、×、÷）</li>
                <li>• 支持小数点运算</li>
                <li>• 支持括号优先级</li>
                <li>• 支持百分比计算</li>
                <li>• 支持正负号切换</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-800 mb-2">科学计算</h4>
              <ul className="space-y-1">
                <li>• 三角函数（sin、cos、tan）</li>
                <li>• 对数函数（log、ln）</li>
                <li>• 幂运算（^）和开方（sqrt）</li>
                <li>• 数学常量（π、e）</li>
                <li>• 支持键盘快捷键操作</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculatorToolPage;