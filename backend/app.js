// 导入所需模块
const express = require('express');
const cors = require('cors');

// 导入路由模块
const authRoutes = require('./routes/auth');
const topicsRoutes = require('./routes/topics');
const selectionsRoutes = require('./routes/selections');
const adminRoutes = require('./routes/admin');

// 创建 Express 应用实例
const app = express();

// 配置中间件
app.use(cors()); // 启用 CORS 跨域支持
app.use(express.json()); // 解析 JSON 格式的请求体
app.use(express.urlencoded({ extended: false })); // 解析 URL-encoded 格式的请求体

// 注册路由
app.use('/api/auth', authRoutes); // 用户认证路由
app.use('/api/topics', topicsRoutes); // 课题管理路由
app.use('/api/selections', selectionsRoutes); // 选题管理路由
app.use('/api/admin', adminRoutes); // 管理员路由

// 根路径测试
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '毕业设计选题系统 API',
    version: '1.0.0',
  });
});

// ========== 启动服务器 ==========
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
