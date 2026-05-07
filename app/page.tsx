'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import DataPreview from '@/components/DataPreview';
import WaybillList from '@/components/WaybillList';
import { Waybill } from '@/types/waybill';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'upload' | 'list'>('upload');
  const [fileData, setFileData] = useState<{
    headers: string[];
    rows: any[][];
    mapping: any;
  } | null>(null);

  const handleSubmitWaybills = async (waybills: Waybill[], onProgress?: (progress: number) => void) => {
    const total = waybills.length;
    const batchSize = Math.max(1, Math.floor(total / 10)); // 分10批提交
    
    let successCount = 0;
    let failedCount = 0;
    const allErrors: any[] = [];
    
    for (let i = 0; i < total; i += batchSize) {
      const batch = waybills.slice(i, i + batchSize);
      
      const response = await fetch('/api/waybills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ waybills: batch }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || '提交失败');
      }

      const result = await response.json();
      successCount += result.success || 0;
      failedCount += result.failed || 0;
      if (result.errors) {
        allErrors.push(...result.errors.map((e: any) => ({...e, row: e.row + i})));
      }
      
      // 更新进度
      const progress = Math.min(100, Math.floor(((i + batchSize) / total) * 100));
      if (onProgress) {
        onProgress(progress);
      }
    }
    
    return { success: successCount, failed: failedCount, errors: allErrors };
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">物流批量下单系统</h1>
            <nav className="flex space-x-4">
              <button
                onClick={() => setActiveTab('upload')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'upload'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                批量导入
              </button>
              <button
                onClick={() => setActiveTab('list')}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  activeTab === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                运单列表
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'upload' ? (
          <div className="space-y-6">
            {!fileData ? (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">上传 Excel 文件</h2>
                <FileUpload
                  onDataLoaded={(headers, rows, mapping) => {
                    setFileData({ headers, rows, mapping });
                  }}
                />
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-6">
                <button
                  onClick={() => setFileData(null)}
                  className="mb-4 text-blue-600 hover:text-blue-800"
                >
                  ← 返回上传页面
                </button>
                <DataPreview
                  headers={fileData.headers}
                  rows={fileData.rows}
                  initialMapping={fileData.mapping.mapping}
                  onSubmit={handleSubmitWaybills}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-6">
            <WaybillList />
          </div>
        )}
      </main>
    </div>
  );
}
