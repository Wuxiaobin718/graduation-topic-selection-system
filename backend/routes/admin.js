const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// 所有管理员接口都需要管理员权限
router.use(authenticateToken, requireRole('admin'));

// ========== 用户管理接口 ==========

// 获取所有用户列表
router.get('/users', async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT username, name, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('获取用户列表错误:', error);
    res.status(500).json({ success: false, message: '获取用户列表失败' });
  }
});

// 添加新用户
router.post('/users', async (req, res) => {
  const { username, name, role, password } = req.body;

  if (!username || !name || !role) {
    return res.status(400).json({ success: false, message: '缺少必要参数' });
  }

  if (!['student', 'teacher', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: '无效的角色类型' });
  }

  try {
    // 检查用户名是否已存在
    const [existing] = await pool.query(
      'SELECT username FROM users WHERE username = ?',
      [username]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: '用户名已存在' });
    }

    // 加密密码
    const defaultPassword = password || '123456';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    // 插入新用户
    await pool.query(
      'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, name, role]
    );

    res.status(201).json({
      success: true,
      message: '用户添加成功',
      data: { username, name, role },
    });
  } catch (error) {
    console.error('添加用户错误:', error);
    res.status(500).json({ success: false, message: '添加用户失败' });
  }
});

// 更新用户信息
router.put('/users/:username', async (req, res) => {
  const { username } = req.params;
  const { name, role } = req.body;

  if (!name && !role) {
    return res
      .status(400)
      .json({ success: false, message: '没有要更新的内容' });
  }

  if (role && !['student', 'teacher', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: '无效的角色类型' });
  }

  try {
    // 检查用户是否存在
    const [users] = await pool.query(
      'SELECT username FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    const updates = [];
    const params = [];

    if (name) {
      updates.push('name = ?');
      params.push(name);
    }

    if (role) {
      updates.push('role = ?');
      params.push(role);
    }

    params.push(username);
    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE username = ?`,
      params
    );

    res.json({ success: true, message: '用户信息更新成功' });
  } catch (error) {
    console.error('更新用户信息错误:', error);
    res.status(500).json({ success: false, message: '更新用户信息失败' });
  }
});

// 重置用户密码
router.put('/users/:username/reset-password', async (req, res) => {
  const { username } = req.params;

  try {
    // 检查用户是否存在
    const [users] = await pool.query(
      'SELECT username FROM users WHERE username = ?',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    // 重置为默认密码 123456
    const hashedPassword = await bcrypt.hash('123456', 10);
    await pool.query('UPDATE users SET password = ? WHERE username = ?', [
      hashedPassword,
      username,
    ]);

    res.json({ success: true, message: '密码重置成功，新密码为 123456' });
  } catch (error) {
    console.error('重置密码错误:', error);
    res.status(500).json({ success: false, message: '重置密码失败' });
  }
});

// 删除用户
router.delete('/users/:username', async (req, res) => {
  const { username } = req.params;

  // 防止删除自己
  if (username === req.user.username) {
    return res
      .status(400)
      .json({ success: false, message: '不能删除自己的账号' });
  }

  try {
    const [result] = await pool.query('DELETE FROM users WHERE username = ?', [
      username,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    res.json({ success: true, message: '用户删除成功' });
  } catch (error) {
    console.error('删除用户错误:', error);
    res.status(500).json({ success: false, message: '删除用户失败' });
  }
});

// ========== 课题管理接口 ==========

// 获取所有课题（带申请数统计）
router.get('/topics', async (req, res) => {
  try {
    const [topics] = await pool.query(`
      SELECT 
        t.*,
        u.name as teacher_name,
        COUNT(s.id) as application_count
      FROM topics t
      LEFT JOIN users u ON t.teacher_id = u.username
      LEFT JOIN selections s ON t.id = s.topic_id
      GROUP BY t.id
      ORDER BY t.created_at DESC
    `);
    res.json({ success: true, data: topics });
  } catch (error) {
    console.error('获取课题列表错误:', error);
    res.status(500).json({ success: false, message: '获取课题列表失败' });
  }
});

// 更新课题状态
router.put('/topics/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status || !['open', 'closed'].includes(status)) {
    return res.status(400).json({ success: false, message: '无效的状态值' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE topics SET status = ? WHERE id = ?',
      [status, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    res.json({ success: true, message: '课题状态更新成功' });
  } catch (error) {
    console.error('更新课题状态错误:', error);
    res.status(500).json({ success: false, message: '更新课题状态失败' });
  }
});

// 删除课题
router.delete('/topics/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM topics WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    res.json({ success: true, message: '课题删除成功' });
  } catch (error) {
    console.error('删除课题错误:', error);
    res.status(500).json({ success: false, message: '删除课题失败' });
  }
});

// 获取某个课题的所有申请
router.get('/topics/:id/selections', async (req, res) => {
  const { id } = req.params;

  try {
    const [selections] = await pool.query(
      `
      SELECT 
        s.*,
        u.name as student_name
      FROM selections s
      LEFT JOIN users u ON s.student_id = u.username
      WHERE s.topic_id = ?
      ORDER BY s.created_at DESC
    `,
      [id]
    );

    res.json({ success: true, data: selections });
  } catch (error) {
    console.error('获取课题申请错误:', error);
    res.status(500).json({ success: false, message: '获取课题申请失败' });
  }
});

// ========== 选题管理接口 ==========

// 获取所有选题申请
router.get('/selections', async (req, res) => {
  try {
    const [selections] = await pool.query(`
      SELECT 
        s.*,
        u.name as student_name,
        t.title as topic_title,
        teach.name as teacher_name
      FROM selections s
      LEFT JOIN users u ON s.student_id = u.username
      LEFT JOIN topics t ON s.topic_id = t.id
      LEFT JOIN users teach ON t.teacher_id = teach.username
      ORDER BY s.created_at DESC
    `);
    res.json({ success: true, data: selections });
  } catch (error) {
    console.error('获取选题列表错误:', error);
    res.status(500).json({ success: false, message: '获取选题列表失败' });
  }
});

// 删除选题申请
router.delete('/selections/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM selections WHERE id = ?', [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: '申请记录不存在' });
    }

    res.json({ success: true, message: '申请记录删除成功' });
  } catch (error) {
    console.error('删除申请记录错误:', error);
    res.status(500).json({ success: false, message: '删除申请记录失败' });
  }
});

// ========== 系统配置接口 ==========

// 获取系统配置
router.get('/config', async (req, res) => {
  try {
    const [configs] = await pool.query('SELECT * FROM system_config');

    // 将配置数组转换为对象
    const configObj = {};
    configs.forEach(item => {
      configObj[item.config_key] = item.config_value;
    });

    res.json({ success: true, data: configObj });
  } catch (error) {
    console.error('获取系统配置错误:', error);
    res.status(500).json({ success: false, message: '获取系统配置失败' });
  }
});

// 保存系统配置
router.post('/config', async (req, res) => {
  const configs = req.body;

  try {
    // 使用事务保存所有配置
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      for (const [key, value] of Object.entries(configs)) {
        await connection.query(
          `INSERT INTO system_config (config_key, config_value) 
           VALUES (?, ?) 
           ON DUPLICATE KEY UPDATE config_value = ?`,
          [key, value, value]
        );
      }

      await connection.commit();
      connection.release();

      res.json({ success: true, message: '系统配置保存成功' });
    } catch (error) {
      await connection.rollback();
      connection.release();
      throw error;
    }
  } catch (error) {
    console.error('保存系统配置错误:', error);
    res.status(500).json({ success: false, message: '保存系统配置失败' });
  }
});

module.exports = router;
