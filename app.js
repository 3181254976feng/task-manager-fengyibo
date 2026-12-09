const path = require('path');
const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Supabase 客户端：兼容 SUPABASE_SERVICE_ROLE_KEY 与 SUPABASE_ANON_KEY 两个变量名
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('警告：未配置 SUPABASE_URL / SUPABASE 密钥，数据库接口将不可用');
}

const supabase = SUPABASE_URL && SUPABASE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const PRIORITIES = ['高', '中', '低'];

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: '任务管理服务运行中' });
});

// 获取任务：支持按优先级筛选，按创建时间倒序
app.get('/api/tasks', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: '数据库未配置' });

  const { priority } = req.query;
  let query = supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (priority && PRIORITIES.includes(priority)) {
    query = query.eq('priority', priority);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 新增任务
app.post('/api/tasks', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: '数据库未配置' });

  const title = (req.body.title || '').trim();
  let priority = (req.body.priority || '中').trim();

  if (!title) return res.status(400).json({ error: '任务标题不能为空' });
  if (!PRIORITIES.includes(priority)) priority = '中';

  const { data, error } = await supabase
    .from('tasks')
    .insert({ title, priority, completed: false })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// 切换完成状态
app.patch('/api/tasks/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: '数据库未配置' });

  const { id } = req.params;
  const completed = Boolean(req.body.completed);

  const { data, error } = await supabase
    .from('tasks')
    .update({ completed })
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// 删除任务
app.delete('/api/tasks/:id', async (req, res) => {
  if (!supabase) return res.status(500).json({ error: '数据库未配置' });

  const { id } = req.params;
  const { error } = await supabase.from('tasks').delete().eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).end();
});

module.exports = app;
