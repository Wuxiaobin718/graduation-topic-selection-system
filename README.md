# 毕业设计选题系统

一个基于 Vue 3 + Express.js + MySQL 的毕业设计选题管理系统，支持学生、教师、管理员三种角色。

## 📋 项目简介

本系统提供完整的毕业设计选题流程管理功能：

- **学生端**：浏览课题、提交申请、查看申请状态、管理个人信息
- **教师端**：发布课题、审核申请、管理课题、管理个人信息
- **管理员端**：用户管理、课题总览、选题管理、系统配置

## 🛠️ 技术栈

### 前端

- Vue 3 - 渐进式 JavaScript 框架
- Vue Router - 路由管理
- Element Plus - UI 组件库
- Axios - HTTP 客户端
- Vite - 构建工具

### 后端

- Node.js - JavaScript 运行环境
- Express.js - Web 应用框架
- MySQL - 关系型数据库
- JWT - 身份认证
- bcrypt - 密码加密

## 📦 项目结构

```
毕业设计选题系统/
├── backend/                 # 后端服务
│   ├── config/             # 配置文件
│   │   └── database.js     # 数据库配置
│   ├── middleware/         # 中间件
│   │   └── auth.js         # JWT认证中间件
│   ├── routes/             # 路由
│   │   ├── auth.js         # 认证路由
│   │   ├── topics.js       # 课题路由
│   │   ├── selections.js   # 选题路由
│   │   └── admin.js        # 管理员路由
│   ├── app.js              # 应用入口
│   ├── encrypt-passwords.js # 密码加密脚本
│   └── package.json        # 依赖配置
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/    # 组件
│   │   │   ├── student/   # 学生端组件
│   │   │   ├── teacher/   # 教师端组件
│   │   │   └── admin/     # 管理员组件
│   │   ├── views/         # 页面视图
│   │   ├── router/        # 路由配置
│   │   ├── App.vue        # 根组件
│   │   └── main.js        # 应用入口
│   ├── vite.config.js     # Vite配置
│   └── package.json       # 依赖配置
├── selection_system.sql   # 数据库表结构
├── test-data.sql          # 测试数据
└── README.md              # 项目说明
```

## 🚀 快速开始

### 环境要求

- Node.js >= 14.x
- MySQL >= 5.7
- npm 或 yarn

### 1. 克隆项目

```bash
git clone <repository-url>
cd 毕业设计选题系统
```

### 2. 数据库配置

#### 2.1 创建数据库

```sql
CREATE DATABASE selection_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 2.2 导入数据库表结构

```bash
mysql -u root -p selection_system < selection_system.sql
```

#### 2.3 配置数据库连接

编辑 `backend/config/database.js`，修改数据库连接信息：

```javascript
const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root', // 修改为你的用户名
  password: '你的密码', // 修改为你的密码
  database: 'selection_system',
  connectionLimit: 10,
});
```

### 3. 安装依赖

#### 3.1 安装后端依赖

```bash
cd backend
npm install
```

#### 3.2 安装前端依赖

```bash
cd ../frontend
npm install
```

### 4. 初始化测试数据（可选）

如果需要测试数据，可以导入测试数据或运行密码加密脚本：

#### 方法一：导入测试数据

```bash
# 导入测试数据（包含用户、课题、申请等）
mysql -u root -p selection_system < test-data.sql

# 然后加密所有密码
cd backend
node encrypt-passwords.js
```

#### 方法二：手动创建测试账号

```bash
cd backend
node create-test-users.js
```

这将创建以下测试账号（密码均为 `123456`）：

- 学生：`2021001`
- 教师：`T001`
- 管理员：`admin`

### 5. 启动项目

#### 5.1 启动后端服务

```bash
cd backend
node app.js
```

服务将在 `http://localhost:3000` 启动

#### 5.2 启动前端服务

打开新的终端窗口：

```bash
cd frontend
npm run dev
```

前端将在 `http://localhost:5173` 启动

### 6. 访问系统

在浏览器中打开 `http://localhost:5173`

## 👥 测试账号

运行初始化脚本后，可使用以下账号登录（密码均为 `123456`）：

| 角色   | 用户名  | 密码   | 说明                    |
| ------ | ------- | ------ | ----------------------- |
| 学生   | 2021001 | 123456 | 张三 - 计算机科学与技术 |
| 教师   | T001    | 123456 | 李老师 - 计算机学院     |
| 管理员 | admin   | 123456 | 系统管理员              |

## 📚 功能模块

### 学生端功能

- ✅ 浏览课题列表
- ✅ 搜索和筛选课题
- ✅ 提交选题申请
- ✅ 查看申请状态
- ✅ 撤回申请
- ✅ 管理个人信息
- ✅ 修改密码

### 教师端功能

- ✅ 发布课题
- ✅ 编辑/删除课题
- ✅ 开放/关闭课题
- ✅ 审核学生申请
- ✅ 查看选题统计
- ✅ 管理个人信息
- ✅ 修改密码

### 管理员功能

- ✅ 用户管理（增删改查）
- ✅ 课题总览和管理
- ✅ 选题申请管理
- ✅ 系统配置
- ✅ 数据统计

## 🔧 常用脚本

### 后端脚本

```bash
# 启动后端服务
cd backend
node app.js

# 创建测试账号
node create-test-users.js

# 加密所有用户密码
node encrypt-passwords.js
```

### 前端脚本

```bash
# 开发模式启动
npm run dev

# 生产构建
npm run build

# 预览生产构建
npm run preview
```

## 🔐 安全说明

### 密码加密

- 所有用户密码使用 bcrypt 加密存储（加密轮数：10）
- 登录验证使用 bcrypt.compare() 进行密码比对
- 不存储明文密码

### 身份认证

- 使用 JWT（JSON Web Token）进行身份认证
- Token 有效期：24 小时
- 前端请求自动携带 Authorization 头

### 路由守卫

- 前端路由守卫：未登录用户自动跳转登录页
- 后端中间件：验证 Token 有效性
- 角色权限控制：不同角色访问不同功能

## 🐛 常见问题

### 1. 无法连接数据库

**问题**：后端启动时报错 "connect ECONNREFUSED"

**解决方案**：

- 检查 MySQL 服务是否启动
- 检查 `backend/config/database.js` 中的数据库配置
- 确认数据库 `selection_system` 已创建

### 2. 无法登录

**问题**：输入正确的用户名和密码仍然无法登录

**解决方案**：

- 检查数据库中用户的密码是否已加密
- 运行 `node encrypt-passwords.js` 加密所有密码
- 确认后端服务正常运行

### 3. 前端页面空白

**问题**：访问 http://localhost:5173 显示空白

**解决方案**：

- 检查前端控制台是否有错误
- 确认后端服务已启动（http://localhost:3000）
- 检查浏览器本地存储是否清空

### 4. 跨域问题

**问题**：前端请求后端接口出现 CORS 错误

**解决方案**：

- 后端已配置 CORS 中间件，无需额外配置
- 确认前端 `vite.config.js` 中的代理配置正确
- 检查后端端口是否为 3000

## 📝 开发说明

### 添加新接口

1. 在 `backend/routes/` 中创建或编辑路由文件
2. 在 `backend/app.js` 中注册路由
3. 使用 JWT 中间件保护需要认证的接口

### 添加新页面

1. 在 `frontend/src/views/` 创建页面组件
2. 在 `frontend/src/router/index.js` 添加路由配置
3. 添加路由守卫保护需要登录的页面

### 代码规范

- 使用 Prettier 格式化代码（配置文件：`.prettierrc`）
- 组件按角色分类存放（student/teacher/admin）
- 接口路由模块化管理

## 📄 许可证

本项目仅用于学习和教学目的。

## 👨‍💻 技术支持

如有问题，请联系项目维护者或提交 Issue。

---

**祝您使用愉快！** 🎉
