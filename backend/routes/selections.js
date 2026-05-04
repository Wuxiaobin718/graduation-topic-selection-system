const express = require('express');
const { pool } = require('../config/database');
const { authenticateToken, requireRole } = require('../middleware/auth');

const router = express.Router();

// ========== 选题管理接口 ==========

// 学生申请选题
router.post('/', authenticateToken, requireRole('student'), async (req, res) => {
  const { topic_id, note } = req.body;
  const studentId = req.user.username;

  if (!topic_id) {
    return res.status(400).json({ success: false, message: '课题ID不能为空' });
  }

  try {
    // 检查课题是否存在且开放
    const [topics] = await pool.query(
      'SELECT id, status FROM topics WHERE id = ?',
      [topic_id]
    );

    if (topics.length === 0) {
      return res.status(404).json({ success: false, message: '课题不存在' });
    }

    if (topics[0].status !== 'open') {
      return res.status(400).json({ success: false, message: '该课题已关闭，无法申请' });
    }

    // 检查是否已有通过的选题
    const [approved] = await pool.query(
      'SELECT id FROM selections WHERE student_id = ? AND status = "approved"',
      [studentId]
    );

    if (approved.length > 0) {
      return res.status(400).json({ success: false, message: '您已有通过的选题，无法再次申请' });
    }

    // 插入选题申请
    await pool.query(
      'INSERT INTO selections (student_id, topic_id, note) VALUES (?, ?, ?)',
      [studentId, topic_id, note || null]
    );

    res.status(201).json({ success: true, message: '选题申请提交成功' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: '您已申请过该课题' });
    }
    console.error('申请选题错误:', error);
    res.status(500).json({ success: false, message: '申请选题失败' });
  }
});

// 获取选题申请列表
router.get('/', authenticateToken, async (req, res) => {
  const { status } = req.query;
  const { username, role } = req.user;

  try {
    let query = `
      SELECT s.*, t.title as topic_title, t.teacher_id,
             u1.name as student_name, u2.name as teacher_name
      FROM selections s
      LEFT JOIN topics t ON s.topic_id = t.id
      LEFT JOIN users u1 ON s.student_id = u1.username
      LEFT JOIN users u2 ON t.teacher_id = u2.username
      WHERE 1=1
    `;
    const params = [];

    // 根据角色过滤
    if (role === 'student') {
      query += ' AND s.student_id = ?';
      params.push(username);
    } else if (role === 'teacher') {
      query += ' AND t.teacher_id = ?';
      params.push(username);
    }
    // admin 可以看所有申请

    if (status) {
      query += ' AND s.status = ?';
      params.push(status);
    }

    query += ' ORDER BY s.created_at DESC';

    const [selections] = await pool.query(query, params);
    res.json({ success: true, data: selections });
  } catch (error) {
    console.error('获取选题列表错误:', error);
    res.status(500).json({ success: false, message: '获取选题列表失败' });
  }
});

// 教师审核选题
router.put('/:id', authenticateToken, requireRole('teacher', 'admin'), async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  if (!status || !['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ success: false, message: '状态必须是 approved 或 rejected' });
  }

  try {
    // 检查选题申请是否存在及权限
    const [selections] = await pool.query(
      'SELECT s.*, t.teacher_id FROM selections s LEFT JOIN topics t ON s.topic_id = t.id WHERE s.id = ?',
      [id]
    );

    if (selections.length === 0) {
      return res.status(404).json({ success: false, message: '选题申请不存在' });
    }

    if (selections[0].teacher_id !== req.user.username && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '无权审核此选题' });
    }

    if (selections[0].status !== 'pending') {
      return res.status(400).json({ success: false, message: '该申请已被审核' });
    }

    await pool.query(
      'UPDATE selections SET status = ?, note = ?, reviewed_at = NOW() WHERE id = ?',
      [status, note || null, id]
    );

    res.json({ success: true, message: '审核完成' });
  } catch (error) {
    console.error('审核选题错误:', error);
    res.status(500).json({ success: false, message: '审核选题失败' });
  }
});

// 学生撤回选题申请
router.delete('/:id', authenticateToken, requireRole('student'), async (req, res) => {
  const { id } = req.params;
  const studentId = req.user.username;

  try {
    const [selections] = await pool.query(
      'SELECT student_id, status FROM selections WHERE id = ?',
      [id]
    );

    if (selections.length === 0) {
      return res.status(404).json({ success: false, message: '选题申请不存在' });
    }

    if (selections[0].student_id !== studentId) {
      return res.status(403).json({ success: false, message: '无权操作此申请' });
    }

    if (selections[0].status === 'approved') {
      return res.status(400).json({ success: false, message: '已通过的申请无法撤回' });
    }

    await pool.query(
      'UPDATE selections SET status = "withdrawn" WHERE id = ?',
      [id]
    );

    res.json({ success: true, message: '申请已撤回' });
  } catch (error) {
    console.error('撤回申请错误:', error);
    res.status(500).json({ success: false, message: '撤回申请失败' });
  }
});

module.exports = router;
