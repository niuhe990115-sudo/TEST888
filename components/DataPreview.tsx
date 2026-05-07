'use client';

import { useState, useEffect } from 'react';
import { Waybill, ValidationError, TemplateMapping } from '@/types/waybill';
import { validateWaybill, exportToExcel, mapRowToWaybill } from '@/lib/excelParser';

interface DataPreviewProps {
  headers: string[];
  rows: any[][];
  initialMapping: TemplateMapping;
  onSubmit: (waybills: Waybill[], onProgress?: (progress: number) => void) => Promise<any>;
}

const FIELD_NAMES = [
  'external_code',
  'sender_name',
  'sender_phone',
  'sender_address',
  'receiver_name',
  'receiver_phone',
  'receiver_address',
  'weight',
  'quantity',
  'temperature_zone',
  'remark',
];

const FIELD_DISPLAY_NAMES: Record<string, string> = {
  external_code: '外部编码',
  sender_name: '发件人姓名',
  sender_phone: '发件人电话',
  sender_address: '发件人地址',
  receiver_name: '收件人姓名',
  receiver_phone: '收件人电话',
  receiver_address: '收件人地址',
  weight: '重量(kg)',
  quantity: '件数',
  temperature_zone: '温层',
  remark: '备注',
};

export default function DataPreview({
  headers,
  rows,
  initialMapping,
  onSubmit,
}: DataPreviewProps) {
  const [mapping, setMapping] = useState<TemplateMapping>(initialMapping);
  const [waybills, setWaybills] = useState<Waybill[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [editingCell, setEditingCell] = useState<{ row: number; field: string } | null>(null);
  const [editValue, setEditValue] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitProgress, setSubmitProgress] = useState(0);

  useEffect(() => {
    const mappedWaybills = rows.map((row, index) =>
      mapRowToWaybill(row, headers, mapping)
    );
    setWaybills(mappedWaybills as Waybill[]);
  }, [rows, headers, mapping]);

  useEffect(() => {
    const allErrors: ValidationError[] = [];
    const externalCodes = new Set<string>();

    waybills.forEach((waybill, index) => {
      const rowErrors = validateWaybill(waybill, index + 1, externalCodes);
      allErrors.push(...rowErrors);
      
      if (waybill.external_code) {
        externalCodes.add(waybill.external_code);
      }
    });

    setErrors(allErrors);
  }, [waybills]);

  const handleCellEdit = (rowIndex: number, field: string, value: string) => {
    const newWaybills = [...waybills];
    newWaybills[rowIndex] = {
      ...newWaybills[rowIndex],
      [field]: value,
    };
    setWaybills(newWaybills);
    setEditingCell(null);
  };

  const handleDeleteRow = (index: number) => {
    setWaybills(waybills.filter((_, i) => i !== index));
  };

  const handleAddRow = () => {
    const emptyWaybill: Waybill = {
      sender_name: '',
      sender_phone: '',
      sender_address: '',
      receiver_name: '',
      receiver_phone: '',
      receiver_address: '',
      weight: 0,
      quantity: 0,
      temperature_zone: '常温',
    };
    setWaybills([...waybills, emptyWaybill]);
  };

  const handleExport = () => {
    exportToExcel(waybills, `运单数据_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleSubmit = async () => {
    if (errors.length > 0) {
      alert('存在错误，请修正后再提交');
      return;
    }

    setSubmitting(true);
    setSubmitProgress(0);

    try {
      await onSubmit(waybills, (progress) => {
        setSubmitProgress(progress);
      });
      setSubmitProgress(100);
      setTimeout(() => {
        alert('提交成功！');
      }, 500);
    } catch (error) {
      alert('提交失败：' + (error as Error).message);
    } finally {
      setSubmitting(false);
      setSubmitProgress(0);
    }
  };

  const hasErrorsInRow = (rowIndex: number) => {
    return errors.some(e => e.row === rowIndex + 1);
  };

  const getErrorsForField = (rowIndex: number, field: string) => {
    return errors.filter(e => e.row === rowIndex + 1 && e.field === field);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">数据预览与编辑</h2>
        <div className="space-x-2">
          <button
            onClick={handleAddRow}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            新增行
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            导出 Excel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || errors.length > 0}
            className={`px-4 py-2 text-white rounded ${
              submitting || errors.length > 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700'
            }`}
          >
            {submitting ? '提交中...' : '提交下单'}
          </button>
        </div>
      </div>

      {submitting && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>正在提交...</span>
            <span>{submitProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${submitProgress}%` }}
            />
          </div>
        </div>
      )}

      {errors.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-red-800 font-semibold mb-2">发现 {errors.length} 个错误：</h3>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {errors.slice(0, 20).map((error, idx) => (
              <p key={idx} className="text-sm text-red-600">
                第 {error.row} 行 - {FIELD_DISPLAY_NAMES[error.field]}: {error.message}
              </p>
            ))}
            {errors.length > 20 && (
              <p className="text-sm text-red-600">...还有 {errors.length - 20} 个错误</p>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto border rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50 sticky top-0">
            <tr>
              <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                操作
              </th>
              {FIELD_NAMES.map(field => (
                <th
                  key={field}
                  className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]"
                >
                  {FIELD_DISPLAY_NAMES[field]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {waybills.map((waybill, rowIndex) => (
              <tr
                key={rowIndex}
                className={hasErrorsInRow(rowIndex) ? 'bg-red-50' : ''}
              >
                <td className="px-3 py-2 whitespace-nowrap text-sm">
                  <button
                    onClick={() => handleDeleteRow(rowIndex)}
                    className="text-red-600 hover:text-red-800"
                  >
                    删除
                  </button>
                </td>
                {FIELD_NAMES.map(field => {
                  const hasError = getErrorsForField(rowIndex, field).length > 0;
                  const isEditing = editingCell?.row === rowIndex && editingCell?.field === field;
                  const value = waybill[field as keyof Waybill] ?? '';

                  return (
                    <td
                      key={field}
                      className={`px-3 py-2 whitespace-nowrap text-sm ${
                        hasError ? 'text-red-600 font-semibold' : ''
                      }`}
                      onClick={() => {
                        if (!isEditing) {
                          setEditingCell({ row: rowIndex, field });
                          setEditValue(String(value));
                        }
                      }}
                    >
                      {isEditing ? (
                        <input
                          type="text"
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onBlur={() => handleCellEdit(rowIndex, field, editValue)}
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              handleCellEdit(rowIndex, field, editValue);
                            }
                          }}
                          autoFocus
                          className="w-full px-2 py-1 border border-blue-500 rounded focus:outline-none"
                        />
                      ) : (
                        <span className="cursor-pointer hover:bg-gray-100 block p-1 rounded">
                          {value}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="text-sm text-gray-600">
        共 {waybills.length} 条数据
      </div>
    </div>
  );
}
