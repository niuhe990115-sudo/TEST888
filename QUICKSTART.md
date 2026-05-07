# 快速开始指南

## 🚀 5分钟快速启动

### 步骤 1：创建 Supabase 数据库（2分钟）

1. 访问 [https://supabase.com](https://supabase.com)
2. 点击 "Start your project" → "New Project"
3. 填写项目信息并等待创建完成
4. 进入 SQL Editor，复制粘贴 `database/init.sql` 的内容并执行
5. 在 Settings → API 中复制：
   - Project URL
   - anon public key

### 步骤 2：配置环境变量（1分钟）

在项目根目录创建 `.env.local` 文件：

```env
NEXT_PUBLIC_SUPABASE_URL=https://你的项目ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon-key
```

### 步骤 3：安装依赖并运行（2分钟）

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

访问 http://localhost:3000 🎉

---

## 📦 项目结构

```
logistics-order-system/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   │   ├── waybills/      # 运单 API
│   │   └── templates/     # 模板 API
│   ├── page.tsx           # 主页面
│   └── layout.tsx         # 布局文件
├── components/            # React 组件
│   ├── FileUpload.tsx     # 文件上传组件
│   ├── DataPreview.tsx    # 数据预览组件
│   └── WaybillList.tsx    # 运单列表组件
├── lib/                   # 工具库
│   ├── supabase.ts        # Supabase 客户端
│   └── excelParser.ts     # Excel 解析器
├── types/                 # TypeScript 类型定义
│   └── waybill.ts         # 运单类型
├── database/              # 数据库脚本
│   └── init.sql           # 初始化脚本
├── .env.local.example     # 环境变量示例
├── README.md              # 完整文档
├── DEPLOYMENT.md          # 部署指南
└── EXCEL_TEMPLATE.md      # Excel 模板说明
```

---

## 🎯 核心功能演示

### 1. 批量导入流程

```
上传 Excel → 自动识别 → 数据预览 → 修正错误 → 提交订单
```

### 2. 支持的 Excel 格式

系统可以自动识别各种列名：
- ✅ 外部编码 / 订单号 / Order_ID
- ✅ 发件人姓名 / 寄件人 / Sender_Name
- ✅ 收件人电话 / 收货人联系方式 / Receiver_Phone
- ✅ 重量(kg) / 公斤 / Weight_KG
- ✅ 温层 / 温度 / Temperature

### 3. 数据验证

实时验证以下规则：
- 🔴 必填字段缺失
- 🔴 电话格式错误（必须11位）
- 🔴 重量非正数
- 🔴 件数非正整数
- 🔴 温层值不在范围内
- 🔴 外部编码重复

---

## 🧪 测试数据

### 方法一：手动创建 Excel

创建包含以下数据的 Excel 文件：

| 外部编码 | 发件人姓名 | 发件人电话 | 发件人地址 | 收件人姓名 | 收件人电话 | 收件人地址 | 重量(kg) | 件数 | 温层 | 备注 |
|---------|----------|----------|----------|----------|----------|----------|---------|------|------|------|
| TEST001 | 张三 | 13800138000 | 北京市朝阳区测试路1号 | 李四 | 13900139000 | 上海市浦东新区测试路2号 | 5.5 | 2 | 常温 | 测试订单 |
| TEST002 | 王五 | 13700137000 | 广州市天河区测试路3号 | 赵六 | 13600136000 | 深圳市南山区测试路4号 | 3.2 | 1 | 冷藏 | 保持低温 |

### 方法二：使用 Python 生成

查看 `EXCEL_TEMPLATE.md` 中的批量数据生成脚本。

---

## 🌐 部署到 Vercel

### 快速部署（3步）

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录
vercel login

# 3. 部署
vercel --prod
```

然后在 Vercel 控制台配置环境变量即可。

详细部署步骤请查看 [DEPLOYMENT.md](./DEPLOYMENT.md)

---

## ❓ 常见问题速查

### Q: 如何修改数据库连接？
A: 编辑 `.env.local` 文件中的 Supabase 配置

### Q: 支持哪些 Excel 格式？
A: .xlsx 和 .xls 格式

### Q: 一次能上传多少条数据？
A: 建议不超过 2000 条，系统会自动分批处理

### Q: 如何自定义列名识别？
A: 修改 `lib/excelParser.ts` 中的 `fieldPatterns` 对象

### Q: 部署后无法连接数据库？
A: 检查 Vercel 环境变量是否正确配置

### Q: 如何查看错误日志？
A: 
- 本地：浏览器控制台
- Vercel：`vercel logs [deployment-url]`

---

## 📚 更多资源

- 📖 [完整文档](./README.md)
- 🚀 [部署指南](./DEPLOYMENT.md)
- 📊 [Excel 模板说明](./EXCEL_TEMPLATE.md)
- 💾 [数据库脚本](./database/init.sql)

---

## 🆘 需要帮助？

1. 查看相关文档
2. 检查浏览器控制台错误
3. 查看 Vercel/Supabase 日志
4. 搜索错误信息

---

**祝你使用愉快！** 🎊
