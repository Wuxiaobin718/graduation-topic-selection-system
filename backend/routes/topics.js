const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// ========== 课题管理接口 ==========

// 创建课题（仅教师）
router.post('/', authenticateToken, requireRole('teacher', 'admin'), async (req, res) => {
  const { title, description } = req.body;
  const teacherId = req.user.username;

  if (!title) {
    return res.status(400).json({ success: false, message: '课题标题不能为空' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO topics (title, description, teacher_id) VALUES (?, ?, ?)',
      [title, description || null, teacherId]
    );

    res.status(201).json({ 
      success: true, 
      message: '课题创建成功',
      data: { id: result.insertId, title, description, teacher_id: teacherId }
    });
  } catch (error) {
    console.error('创建课题错误:', error);
    res.status(500).json({ success: false, message: '创建课题失败' });
  }
});

// 获取所有课题列表
router.get('/', async (req, res) => {
  const { status, teacher_id } = req.query;
  
  try {
    let query = 'SELECT t.*, u.name as teacher_name FROM topics t LEFT JOIN users u ON t.teacher_id = u.username WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND t.status = ?';
      params.push(status);
    }

    if (teacher_id) {
      query += ' AND t.teacher_id = ?';
      params.push(teacher_id);
    }

    query += ' ORDER BY t.created_at DESC';

    const [topics] = await pool.query(query, params);
    res.json({ success: true, data: topics });
  } catch (error) {
    console.error('获取课题列表错误:', error);
    res.status(500).json({ success: false, message: '获取课题列表失败' });
  }
});

// 获取单个课题详情
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [topics] = await pool.query(
      'SELECT t.*, u.name as teacher_name FROM topics t LEFT JOIN users u ON t.teacher_id = u.username WHERE t.id = ?',
      [id]
    );

    if (topics.length === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    res.json({ success: true, data: topics[0] });
  } catch (error) {
    console.error('获取课题详情错误:', error);
    res.status(500).json({ success: false, message: '获取课题详情失败' });
  }
});

// 更新课题（仅课题创建者或管理员）
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { title, description, status } = req.body;

  try {
    // 检查课题是否存在及权限
    const [topics] = await pool.query('SELECT teacher_id FROM topics WHERE id = ?', [id]);
    
    if (topics.length === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    if (topics[0].teacher_id !== req.user.username && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权修改此课题' });
    }

    const updates = [];
    const params = [];

    if (title) {
      updates.push('title = ?');
      params.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    if (status && ['open', 'closed'].includes(status)) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: '没有要更新的内容' });
    }

    params.push(id);
    await pool.query(`UPDATE topics SET ${updates.join(', ')} WHERE id = ?`, params);

    res.json({ success: true, message: '课题更新成功' });
  } catch (error) {
    console.error('更新课题错误:', error);
    res.status(500).json({ success: false, message: '更新课题失败' });
  }
});

// 删除课题（仅课题创建者或管理员）
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const [topics] = await pool.query('SELECT teacher_id FROM topics WHERE id = ?', [id]);
    
    if (topics.length === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    if (topics[0].teacher_id !== req.user.username && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权删除此课题' });
    }

    await pool.query('DELETE FROM topics WHERE id = ?', [id]);
    res.json({ success: true, message: '课题删除成功' });
  } catch (error) {
    console.error('删除课题错误:', error);
    res.status(500).json({ success: false, message: '删除课题失败' });
  }
});

module.exports = router;
