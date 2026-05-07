# 部署指南

## 部署前准备

### 1. 创建 Supabase 项目

1. 访问 [https://supabase.com](https://supabase.com) 注册/登录
2. 点击 "New Project"
3. 填写项目信息：
   - Name: logistics-order-system（或自定义）
   - Database Password: 设置一个强密码（请保存好）
   - Region: 选择离你最近的区域
4. 等待项目创建完成（约 2-3 分钟）

### 2. 初始化数据库

1. 在 Supabase 控制台左侧菜单点击 "SQL Editor"
2. 点击 "New query"
3. 复制 `database/init.sql` 文件的全部内容
4. 粘贴到 SQL Editor 中
5. 点击 "Run" 执行

### 3. 获取 API 凭证

1. 在 Supabase 控制台左侧菜单点击 "Settings" → "API"
2. 找到 "Project URL"，复制这个 URL
3. 找到 "anon public" key，复制这个 key

### 4. 配置环境变量

在项目根目录创建 `.env.local` 文件：

```bash
# Windows PowerShell
New-Item -Path ".env.local" -ItemType File

# 或者手动创建文件
```

编辑 `.env.local`，填入：

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**注意：** 将上面的值替换为你从 Supabase 获取的实际值。

## 本地测试

在部署之前，先在本地测试应用：

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000，确认应用正常运行。

## 部署到 Vercel

### 方法一：使用 Vercel CLI（推荐）

#### 1. 安装 Vercel CLI

```bash
npm install -g vercel
```

#### 2. 登录 Vercel

```bash
vercel login
```

选择你喜欢的登录方式（GitHub、GitLab、Bitbucket 或邮箱）。

#### 3. 首次部署

在项目根目录执行：

```bash
vercel
```

按提示操作：
- Set up and deploy? **Y**
- Which scope? 选择你的账户
- Link to existing project? **N**
- What's your project's name? logistics-order-system（或自定义）
- In which directory is your code located? **.**
- Want to modify these settings? **N**

#### 4. 配置环境变量

部署完成后，需要配置环境变量：

**方式 A：通过 Vercel CLI**

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
# 粘贴你的 Supabase URL

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# 粘贴你的 Supabase anon key
```

**方式 B：通过 Vercel Web 控制台**

1. 访问 [https://vercel.com](https://vercel.com)
2. 进入你的项目
3. 点击 "Settings" → "Environment Variables"
4. 添加以下变量：
   - `NEXT_PUBLIC_SUPABASE_URL` = 你的 Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = 你的 Supabase anon key
5. 确保选择了所有环境（Production, Preview, Development）

#### 5. 重新部署

```bash
vercel --prod
```

### 方法二：通过 GitHub 集成

#### 1. 推送代码到 GitHub

```bash
# 初始化 Git（如果还没有）
git init
git add .
git commit -m "Initial commit"

# 添加远程仓库
git remote add origin https://github.com/your-username/logistics-order-system.git
git push -u origin main
```

#### 2. 在 Vercel 导入项目

1. 访问 [https://vercel.com/new](https://vercel.com/new)
2. 点击 "Import Project"
3. 选择 "Import Git Repository"
4. 选择你的 GitHub 仓库
5. 点击 "Import"

#### 3. 配置环境变量

在项目设置页面：
1. 展开 "Environment Variables"
2. 添加：
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. 点击 "Add"

#### 4. 部署

点击 "Deploy"，等待部署完成。

## 验证部署

1. 获取你的部署 URL（例如：https://logistics-order-system.vercel.app）
2. 在浏览器中打开
3. 尝试上传一个测试 Excel 文件
4. 检查数据是否正确显示
5. 尝试提交订单
6. 在 Supabase 控制台查看数据是否保存成功

## 常见问题

### Q1: 部署后无法连接数据库

**解决方案：**
- 检查 Vercel 环境变量是否正确配置
- 确认 Supabase URL 和 Key 没有多余的空格
- 在 Supabase 控制台的 "Settings" → "API" 中检查 CORS 设置

### Q2: 上传 Excel 文件失败

**解决方案：**
- 检查文件格式是否为 .xlsx 或 .xls
- 确认文件不为空
- 查看浏览器控制台的错误信息

### Q3: 提交订单时出错

**解决方案：**
- 检查 Supabase 表是否正确创建
- 查看 Vercel 函数日志：`vercel logs [deployment-url]`
- 确认数据符合验证规则（电话格式、重量为正数等）

### Q4: 本地运行正常，但部署后出错

**解决方案：**
- 对比本地和生产环境的 `.env.local` 配置
- 检查 Vercel 构建日志是否有错误
- 确认所有依赖都已正确安装

## 性能优化建议

1. **数据库索引**：已为常用查询字段创建索引
2. **批量提交**：代码已实现分批提交（每批 50 条）
3. **前端分页**：运单列表使用分页加载
4. **CDN 缓存**：Vercel 自动提供全球 CDN

## 安全建议

1. **启用 RLS**：在生产环境启用 Supabase Row Level Security
2. **添加认证**：考虑添加用户登录功能
3. **限制上传大小**：在代码中添加文件大小限制
4. **HTTPS**：Vercel 默认提供 HTTPS

## 监控和维护

### 查看日志

```bash
# 查看生产环境日志
vercel logs [your-deployment-url] --follow
```

### 更新部署

```bash
# 修改代码后
git add .
git commit -m "Update description"
git push

# 重新部署
vercel --prod
```

### 回滚部署

如果需要回滚到之前的版本：
1. 访问 Vercel 控制台
2. 进入项目 → "Deployments"
3. 找到要回滚的版本
4. 点击 "Promote to Production"

## 技术支持

如遇到问题：
1. 查看 README.md 中的常见问题
2. 检查 Vercel 和 Supabase 的控制台日志
3. 搜索相关错误信息
4. 联系技术支持

---

**恭喜！** 你的物流批量下单系统已成功部署到 Vercel！🎉
