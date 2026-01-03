const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const helmet = require('helmet');
const dbUtils = require('./models/database');
const projectRoutes = require('./routes/projects');
const applicationRoutes = require('./routes/applications');
const adminRoutes = require('./routes/admin');

const app = express();

// 全局异常捕获
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// 允许跨域访问及安全策略配置
app.use(helmet({
    contentSecurityPolicy: false,
    frameguard: false
}));
app.use(cors());
app.use(express.json());

// 静态资源路径配置
const publicDir = path.resolve(__dirname, '../frontend/public');
const distDir = path.resolve(__dirname, '../frontend/dist');
const publicPath = fs.existsSync(distDir) ? distDir : publicDir;

console.log(`Static files served from: ${publicPath}`);
app.use(express.static(publicPath));

// 数据库初始化
try {
    dbUtils.init();
    console.log('Database initialization triggered.');
} catch (error) {
    console.error('Database initialization error:', error);
}

// 业务API路由
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);

// 处理前端路由 (SPA Support)
app.get('*', (req, res) => {
    // 排除 API 请求
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API Not Found' });
    }

    const filePath = path.join(publicPath, req.path);
    // 如果请求的是文件且存在，直接返回
    if (fs.existsSync(filePath) && fs.lstatSync(filePath).isFile()) {
        res.sendFile(filePath);
    } else {
        // 否则返回 index.html
        const indexFile = path.join(publicPath, 'index.html');
        if (fs.existsSync(indexFile)) {
            res.sendFile(indexFile);
        } else {
            res.status(404).send('System loading, please refresh later. (index.html missing)');
        }
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Local Access: http://localhost:${PORT}`);
});