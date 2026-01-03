// echo-research-platform-081416/frontend/src/index.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * 应用入口文件
 * 负责挂载 React 根组件并启用严格模式
 */
const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);