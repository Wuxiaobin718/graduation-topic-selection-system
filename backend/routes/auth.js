const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { JWT_SECRET, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// ========== 用户注册接口 ==========
router.post('/register', async (req, res) => {
  const { username, password, name, role } = req.body;

  // 1. 参数验证
  if (!username || !password || !name) {
    return res.status(400).json({
      success: false,
      message: '用户名、密码和姓名不能为空',
    });
  }

  // 验证角色是否合法
  const validRoles = ['student', 'teacher', 'admin'];
  const userRole = role || 'student';
  if (!validRoles.includes(userRole)) {
    return res.status(400).json({
      success: false,
      message: '角色必须是 student、teacher 或 admin',
    });
  }

  try {
    // 2. 检查用户是否已存在
    const [existingUsers] = await pool.query(
      'SELECT username FROM users WHERE username = ?',
      [username]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: '该用户名已被注册',
      });
    }

    // 3. 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. 插入用户数据
    await pool.query(
      'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, name, userRole]
    );

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: { username, name, role: userRole },
    });
  } catch (error) {
    console.error('注册错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，注册失败',
    });
  }
});

// ========== 用户登录接口 ==========
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  // 1. 参数验证
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码不能为空',
    });
  }

  try {
    // 2. 查询用户
    const [users] = await pool.query(
      'SELECT username, password, name, role FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误',
      });
    }

    const user = users[0];

    // 3. 验证密码
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误',
      });
    }

    // 4. 生成 JWT Token
    const token = jwt.sign(
      {
        username: user.username,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 5. 返回登录成功信息
    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          username: user.username,
          name: user.name,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，登录失败',
    });
  }
});

// ========== 获取个人信息接口 ==========
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT username, name, role, major, class, department, research, created_at FROM users WHERE username = ?',
      [req.user.username]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    res.json({
      success: true,
      data: users[0],
    });
  } catch (error) {
    console.error('获取个人信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，获取个人信息失败',
    });
  }
});

// ========== 更新个人信息接口 ==========
router.put('/profile', authenticateToken, async (req, res) => {
  const { name, major, class: className, department, research } = req.body;

  try {
    // 构建更新字段
    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }

    // 添加其他字段（如果存在）
    const fieldMap = {
      major,
      class: className,
      department,
      research,
    };

    for (const [key, value] of Object.entries(fieldMap)) {
      if (value !== undefined && value !== null) {
        updates.push(`${key} = ?`);
        params.push(value);
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: '没有要更新的内容',
      });
    }

    params.push(req.user.username);

    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE username = ?`,
      params
    );

    res.json({
      success: true,
      message: '个人信息更新成功',
    });
  } catch (error) {
    console.error('更新个人信息错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，更新失败',
    });
  }
});

// ========== 修改密码接口 ==========
router.put('/password', authenticateToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      message: '旧密码和新密码不能为空',
    });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({
      success: false,
      message: '密码长度不能少于6位',
    });
  }

  try {
    // 查询当前用户
    const [users] = await pool.query(
      'SELECT password FROM users WHERE username = ?',
      [req.user.username]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    // 验证旧密码
    const isPasswordValid = await bcrypt.compare(
      oldPassword,
      users[0].password
    );
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: '当前密码错误',
      });
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // 更新密码
    await pool.query('UPDATE users SET password = ? WHERE username = ?', [
      hashedPassword,
      req.user.username,
    ]);

    res.json({
      success: true,
      message: '密码修改成功',
    });
  } catch (error) {
    console.error('修改密码错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误，修改密码失败',
    });
  }
});

module.exports = router;
