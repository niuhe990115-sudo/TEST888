const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'public', 'template2-ecommerce.xlsx');

if (!fs.existsSync(filePath)) {
  console.log('文件不存在，尝试在 test-excel-files 目录查找');
  const altPath = path.join(__dirname, 'test-excel-files', 'template2-ecommerce.xlsx');
  if (!fs.existsSync(altPath)) {
    console.log('文件未找到，请确认文件位置');
    process.exit(1);
  }
}

const workbook = XLSX.readFile(filePath);
console.log('\n📋 工作表列表:', workbook.SheetNames);

const sheetName = workbook.SheetNames[0];
const worksheet = workbook.Sheets[sheetName];
const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

console.log('\n📊 原始数据（前 10 行）:');
data.slice(0, 10).forEach((row, idx) => {
  console.log(`\n行 ${idx}:`, row);
});

console.log('\n📊 总行数:', data.length);
