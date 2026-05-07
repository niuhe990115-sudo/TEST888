const readline = require('readline');
const fs = require('fs');
const path = require('path');

// 创建交互式命令行界面
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n🚀 Supabase 数据库配置助手\n');
console.log('这个脚本将帮你快速配置 Supabase 环境变量\n');

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function main() {
  try {
    console.log(' 请按照以下步骤操作：\n');
    
    console.log('1️  访问 https://supabase.com 并登录/注册');
    console.log('2️⃣  创建一个新项目（记住数据库密码）');
    console.log('3️⃣  进入项目设置 → API，复制以下信息：\n');
    
    const supabaseUrl = await question(' 请输入 Project URL (例如: https://xxxxx.supabase.co):\n');
    const anonKey = await question('🔑 请输入 anon/public key:\n');
    
    // 验证输入
    if (!supabaseUrl || !supabaseUrl.includes('supabase.co')) {
      console.log('\n❌ 错误：URL 格式不正确，应该包含 supabase.co');
      rl.close();
      return;
    }
    
    if (!anonKey || anonKey.length < 20) {
      console.log('\n❌ 错误：Key 格式不正确，请检查');
      rl.close();
      return;
    }
    
    console.log('\n✅ 信息验证通过！\n');
    
    // 创建 .env.local 文件
    const envContent = `NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}
`;
    
    const envPath = path.join(__dirname, '.env.local');
    fs.writeFileSync(envPath, envContent);
    
    console.log('✅ 已创建 .env.local 文件\n');
    console.log(' 文件内容：');
    console.log(envContent);
    
    // 询问是否配置 Vercel
    const configureVercel = await question('\n⚙️  是否同时配置 Vercel 环境变量？(y/N): ');
    
    if (configureVercel.toLowerCase() === 'y') {
      console.log('\n📦 Vercel 环境变量配置说明：\n');
      console.log('1. 访问 https://vercel.com');
      console.log('2. 进入你的项目 → Settings → Environment Variables');
      console.log('3. 添加以下两个变量：\n');
      console.log(`   NEXT_PUBLIC_SUPABASE_URL=${supabaseUrl}`);
      console.log(`   NEXT_PUBLIC_SUPABASE_ANON_KEY=${anonKey}\n`);
      console.log('4. 添加完成后，重新部署项目');
    }
    
    console.log('\n 配置完成！\n');
    console.log('📝 接下来请按照 SUPABASE_SETUP.md 中的步骤创建数据库表');
    console.log(' 然后运行以下命令测试：\n');
    console.log('   npm run dev\n');
    console.log('🌐 访问 http://localhost:3000 测试下单功能\n');
    
  } catch (error) {
    console.error('\n❌ 发生错误:', error.message);
  } finally {
    rl.close();
  }
}

main();
