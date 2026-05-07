'use client';

import { useState } from 'react';
import { parseExcel, autoDetectMapping, mapRowToWaybill } from '@/lib/excelParser';

export default function TestParse() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setResult(null);

    try {
      const data = await parseExcel(file);
      const headers = data[0].map(String);
      const mapping = autoDetectMapping(headers);
      
      console.log('=== Excel 解析调试信息 ===');
      console.log('Headers:', headers);
      console.log('Mapping:', mapping);
      
      const waybills = data.slice(1).map((row, idx) => {
        const wb = mapRowToWaybill(row, headers, mapping);
        if (idx < 3) { // 只打印前3行
          console.log(`\n--- Row ${idx + 1} ---`);
          console.log('Raw data:', row);
          console.log('Mapped:', wb);
        }
        return wb;
      });
      
      setResult({ 
        headers, 
        mapping, 
        waybills,
        totalRows: waybills.length 
      });
      
      console.log('\n=== 解析完成 ===');
      console.log(`总共 ${waybills.length} 条数据`);
    } catch (err) {
      setError((err as Error).message);
      console.error('解析错误:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🔍 Excel 解析测试工具</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">上传测试文件</h2>
          <input 
            type="file" 
            accept=".xlsx,.xls" 
            onChange={handleFile}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
              <strong>错误:</strong> {error}
            </div>
          )}
        </div>

        {result && (
          <div className="space-y-6">
            {/* Headers */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">📋 识别到的列名 (Headers)</h2>
              <div className="flex flex-wrap gap-2">
                {result.headers.map((header: string, idx: number) => (
                  <span 
                    key={idx}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {idx}: {header}
                  </span>
                ))}
              </div>
            </div>

            {/* Mapping */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">🗺️ 字段映射 (Mapping)</h2>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(result.mapping).map(([field, header]) => (
                  <div key={field} className="flex items-center justify-between p-3 bg-green-50 rounded">
                    <span className="font-medium text-green-900">{field}</span>
                    <span className="text-green-700">→</span>
                    <span className="text-green-800">{header as string}</span>
                  </div>
                ))}
              </div>
              
              {/* 检查缺失的映射 */}
              <div className="mt-4">
                <h3 className="font-semibold mb-2">未映射的字段:</h3>
                {['external_code', 'sender_name', 'sender_phone', 'sender_address', 
                  'receiver_name', 'receiver_phone', 'receiver_address', 
                  'weight', 'quantity', 'temperature_zone', 'remark'].map(field => {
                  const isMapped = result.mapping[field];
                  return !isMapped ? (
                    <span key={field} className="inline-block px-2 py-1 bg-red-100 text-red-800 rounded text-sm mr-2 mb-2">
                      ❌ {field}
                    </span>
                  ) : null;
                })}
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">📊 统计信息</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-purple-50 rounded">
                  <div className="text-2xl font-bold text-purple-900">{result.totalRows}</div>
                  <div className="text-sm text-purple-700">总行数</div>
                </div>
                <div className="p-4 bg-blue-50 rounded">
                  <div className="text-2xl font-bold text-blue-900">
                    {Object.keys(result.mapping).length}
                  </div>
                  <div className="text-sm text-blue-700">已映射字段</div>
                </div>
                <div className="p-4 bg-orange-50 rounded">
                  <div className="text-2xl font-bold text-orange-900">
                    {result.headers.length}
                  </div>
                  <div className="text-sm text-orange-700">Excel 列数</div>
                </div>
              </div>
            </div>

            {/* Sample Data */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">📝 示例数据 (前3行)</h2>
              <div className="space-y-4">
                {result.waybills.slice(0, 3).map((waybill: any, idx: number) => (
                  <div key={idx} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-2">第 {idx + 1} 行</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(waybill).map(([key, value]) => (
                        <div key={key} className="flex">
                          <span className="font-medium text-gray-600 w-32">{key}:</span>
                          <span className={value ? 'text-gray-900' : 'text-red-500'}>
                            {String(value || '(空)')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Debug Info */}
            <div className="bg-gray-900 rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 text-white">🐛 原始 JSON 数据</h2>
              <pre className="text-green-400 text-xs overflow-auto max-h-96">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
