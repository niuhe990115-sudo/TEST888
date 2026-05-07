# Supabase 数据库配置指南

## 第一步：创建 Supabase 项目

1. **访问 Supabase 官网**
   - 打开 https://supabase.com
   - 点击 "Start your project" 或 "Sign in"

2. **注册/登录账号**
   - 可以使用 GitHub 账号快速登录
   - 或使用邮箱注册

3. **创建新项目**
   - 点击 "New project"
   - 填写项目信息：
     - **Name**: `logistics-order-system`（或你喜欢的名称）
     - **Database Password**: 设置一个强密码（务必保存！）
     - **Region**: 选择离你最近的区域（推荐 `Singapore` 或 `Tokyo`）
   - 点击 "Create new project"
   - 等待 1-2 分钟项目创建完成

## 第二步：获取 API 密钥

1. **进入项目设置**
   - 在左侧菜单点击 "Project Settings"（齿轮图标）
   - 选择 "API"

2. **复制必要信息**
   - **Project URL**: 类似 `https://xxxxx.supabase.co`
   - **anon/public key**: 类似 `eyJhbGciOiJIUzI1NiIsIn...`
   
    **请复制这两个值，后面要用到！**

## 第三步：创建数据库表

### 方法 A：使用 SQL Editor（推荐）

1. **打开 SQL Editor**
   - 在左侧菜单点击 "SQL Editor"
   - 点击 "New query"

2. **复制并执行以下 SQL**
   ```sql
   -- 创建运单表
   CREATE TABLE IF NOT EXISTS waybills (
       id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
       external_code VARCHAR(255),
       sender_name VARCHAR(255) NOT NULL,
       sender_phone VARCHAR(50) NOT NULL,
       sender_address TEXT NOT NULL,
       receiver_name VARCHAR(255) NOT NULL,
       receiver_phone VARCHAR(50) NOT NULL,
       receiver_address TEXT NOT NULL,
       weight DECIMAL(10, 2) NOT NULL CHECK (weight > 0),
       quantity INTEGER NOT NULL CHECK (quantity > 0),
       temperature_zone VARCHAR(20) NOT NULL CHECK (temperature_zone IN ('常温', '冷藏', '冷冻')),
       remark TEXT,
       status VARCHAR(20) DEFAULT 'pending',
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
       updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- 创建模板配置表
   CREATE TABLE IF NOT EXISTS templates (
       id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
       template_hash VARCHAR(255) UNIQUE NOT NULL,
       column_mapping JSONB NOT NULL,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
       updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );

   -- 创建索引
   CREATE INDEX IF NOT EXISTS idx_waybills_external_code ON waybills(external_code);
   CREATE INDEX IF NOT EXISTS idx_waybills_receiver_name ON waybills(receiver_name);
   CREATE INDEX IF NOT EXISTS idx_waybills_created_at ON waybills(created_at);
   CREATE INDEX IF NOT EXISTS idx_templates_hash ON templates(template_hash);

   -- 启用 Row Level Security（可选，但推荐）
   ALTER TABLE waybills ENABLE ROW LEVEL SECURITY;
   ALTER TABLE templates ENABLE ROW LEVEL SECURITY;

   -- 创建公开访问策略（开发阶段）
   CREATE POLICY "Allow all operations on waybills" ON waybills
       FOR ALL USING (true) WITH CHECK (true);
   
   CREATE POLICY "Allow all operations on templates" ON templates
       FOR ALL USING (true) WITH CHECK (true);
   ```

3. **点击 "Run" 执行 SQL**
   - 等待执行完成
   - 应该看到 "Success. No rows returned"

### 方法 B：使用 Table Editor

1. **创建 waybills 表**
   - 点击左侧 "Table Editor"
   - 点击 "Create a new table"
   - 表名：`waybills`
   - 添加以下列：
     - `id` (类型: uuid, 主键, 默认值: `gen_random_uuid()`)
     - `external_code` (类型: text)
     - `sender_name` (类型: text)
     - `sender_phone` (类型: text)
     - `sender_address` (类型: text)
     - `receiver_name` (类型: text)
     - `receiver_phone` (类型: text)
     - `receiver_address` (类型: text)
     - `weight` (类型: numeric)
     - `quantity` (类型: int4)
     - `temperature_zone` (类型: text)
     - `remark` (类型: text)
     - `status` (类型: text, 默认值: `pending`)
     - `created_at` (类型: timestamptz, 默认值: `now()`)
     - `updated_at` (类型: timestamptz, 默认值: `now()`)

2. **创建 templates 表**
   - 重复上述步骤创建 `templates` 表
   - 列：
     - `id` (uuid, 主键)
     - `template_hash` (text)
     - `column_mapping` (jsonb)
     - `created_at` (timestamptz)
     - `updated_at` (timestamptz)

## 第四步：配置环境变量

### 本地开发环境

1. **创建 .env.local 文件**
   在项目根目录创建 `.env.local` 文件：

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon密钥
   ```

2. **填入你的 Supabase 信息**
   - `NEXT_PUBLIC_SUPABASE_URL`: 填入第二步复制的 Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: 填入第二步复制的 anon/public key

   示例：
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY5MDAwMDAwMCwiZXhwIjoyMDA1NTY4MDAwfQ.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

### Vercel 部署环境

1. **访问 Vercel 项目设置**
   - 打开 https://vercel.com
   - 进入你的 `logistics-order-system` 项目
   - 点击 "Settings" → "Environment Variables"

2. **添加环境变量**
   - 点击 "Add New"
   - 添加 `NEXT_PUBLIC_SUPABASE_URL`，填入你的 Supabase URL
   - 再次点击 "Add New"
   - 添加 `NEXT_PUBLIC_SUPABASE_ANON_KEY`，填入你的 anon key
   - Development、Preview、Production 三个环境都要添加

3. **重新部署**
   - 添加环境变量后，需要重新部署才能生效
   - 点击 "Deployments" → 最新部署 → "..." → "Redeploy"

## 第五步：测试连接

### 测试 1：本地测试

```bash
cd logistics-order-system
npm run dev
```

访问 http://localhost:3000，上传一个 Excel 文件并尝试下单。

### 测试 2：检查数据库

1. 打开 Supabase 控制台
2. 点击 "Table Editor"
3. 选择 `waybills` 表
4. 应该能看到你提交的运单数据

### 测试 3：API 测试

打开浏览器控制台（F12），在下单时查看 Network 标签：
- 应该看到对 `/api/waybills` 的 POST 请求
- 响应状态码应该是 200
- 响应内容应该类似：`{"success": 5, "failed": 0, "errors": []}`

## 常见问题

### Q1: 提示 "supabaseUrl is required"
**A**: 检查 `.env.local` 文件是否正确创建，以及环境变量名称是否完全正确。

### Q2: 提示 "Invalid API key"
**A**: 确保复制的是 `anon/public` key，不是 `service_role` key。

### Q3: 下单失败，提示表不存在
**A**: 确保已经在 Supabase 中执行了创建表的 SQL 语句。

### Q4: 本地可以下单，但 Vercel 部署后失败
**A**: 
1. 检查 Vercel 环境变量是否正确配置
2. 重新部署项目（添加环境变量后必须重新部署）
3. 检查 Supabase 的 Row Level Security 策略

### Q5: 如何查看详细的错误信息？
**A**: 
1. 打开浏览器开发者工具（F12）
2. 切换到 Console 标签
3. 查看红色错误信息
4. 同时查看 Network 标签中的 API 响应

## 安全建议（生产环境）

1. **启用 Row Level Security (RLS)**
   ```sql
   -- 创建认证策略（需要用户登录）
   CREATE POLICY "Users can only access their own waybills" ON waybills
       FOR ALL USING (auth.uid() = user_id);
   ```

2. **限制 API 访问频率**
   - 在 Supabase 设置中配置 Rate Limiting

3. **使用 service_role key 仅在后端**
   - 永远不要在客户端使用 service_role key

4. **定期备份数据库**
   - Supabase 提供自动备份功能
   - 可以在 Settings → Database 中配置

## 下一步

配置完成后，你的应用就可以：
- ✅ 上传 Excel 文件并自动识别列名
- ✅ 预览和编辑数据
- ✅ 提交订单到 Supabase 数据库
- ✅ 查看历史运单记录
- ✅ 搜索和筛选运单

如有问题，请查看浏览器控制台的错误信息，或提供具体的报错内容！
