# 智能任务管理系统

基于 **Node.js + Express + Supabase** 的任务管理应用：支持添加任务、设置优先级（高/中/低）、切换完成状态、删除任务、按优先级筛选；任务按创建时间倒序展示，已完成任务标题加删除线，界面为中文。

## 功能

- 输入框 + 优先级下拉（高 / 中 / 低）添加任务
- 任务列表展示标题、优先级、完成状态
- 每条任务提供「完成 / 未完成」切换按钮与「删除」按钮
- 按优先级筛选（全部 / 高 / 中 / 低）
- 按创建时间倒序排列，已完成任务加删除线

## 目录结构

```
task-manager/
├── app.js              # Express 应用与全部 API（导出 app）
├── server.js          # 本地启动入口（监听 3000 端口）
├── api/index.js       # Vercel serverless 函数入口
├── vercel.json         # Vercel 路由重写规则
├── package.json
├── .env.example       # 环境变量示例
├── .gitignore
├── public/
│   ├── index.html      # 前端页面
│   ├── style.css      # 样式
│   └── app.js          # 前端交互逻辑
└── supabase/
    └── schema.sql      # 建表、补列、授权与 RLS 策略脚本
```

## 本地运行

1. 安装依赖：

```bash
npm install
```

2. 复制环境变量文件并填写 Supabase 信息：

```bash
cp .env.example .env
```

填写：

```
SUPABASE_URL=https://<你的项目>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<你的密钥>
```

> 代码同时识别 `SUPABASE_SERVICE_ROLE_KEY` 与 `SUPABASE_ANON_KEY` 两个变量名。

3. 在 Supabase 的 SQL Editor 中执行 `supabase/schema.sql`，创建表与策略。

4. 启动：

```bash
npm start
```

访问 http://localhost:3000

## 部署到 Vercel

1. 将代码推送到 GitHub 仓库。
2. 在 Vercel 中 **Add New Project**，导入该仓库。
3. Framework Preset 选择 **Other**。
4. 在 Environment Variables 中配置：
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`（或 `SUPABASE_ANON_KEY`）
5. 点击 **Deploy**，完成后获得 `*.vercel.app` 公网地址。

## API 一览

| 方法   | 路径              | 说明                     |
| ------ | ----------------- | ------------------------ |
| GET    | `/api/tasks`      | 获取任务（可带 `?priority=`） |
| POST   | `/api/tasks`      | 新增任务                 |
| PATCH  | `/api/tasks/:id`  | 切换完成状态             |
| DELETE | `/api/tasks/:id`  | 删除任务                 |
