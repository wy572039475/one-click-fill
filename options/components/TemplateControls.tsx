import React from 'react';
import type { Template } from '../../scripts/templateManager';
import { t } from '../../scripts/i18n';

interface TemplateControlsProps {
  templates: Template[];
  selectedId: string;
  searchTerm: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
  onImport: () => void;
  onSearchChange: (term: string) => void;
}

export const TemplateControls: React.FC<TemplateControlsProps> = ({
  templates,
  selectedId,
  searchTerm,
  onSelect,
  onDelete,
  onAdd,
  onImport,
  onSearchChange
}) => {
  const filteredTemplates = (templates || []).filter(tpl => 
    !searchTerm || tpl.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ 
        display: 'none', 
        alignItems: 'center', 
        gap: 16, 
        flexWrap: 'wrap', 
        marginBottom: 16,
        padding: '16px 20px',
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 12,
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(10px)'
      }}>
        <button style={{
          padding: '10px 16px',
          borderRadius: 8,
          border: 'none',
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          color: 'white',
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6
        }} onClick={onAdd}>
          <span>➕</span>
          {t('addTemplate')}
        </button>
        <button style={{
          padding: '10px 16px',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'rgba(255,255,255,0.1)',
          color: 'white',
          fontSize: 14,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6
        }} onClick={onImport}>
          <span>📥</span>
          导入最近采集字段
        </button>
        
        {templates.length > 0 && (
          <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)' }}>
            📊 共 {templates.length} 个模板
          </span>
        )}
      </div>
      
      {templates.length > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          padding: '20px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(8px)'
        }}>
          <label style={{ 
            fontSize: 15, 
            fontWeight: 600, 
            color: 'rgba(255,255,255,0.9)',
            marginRight: 8
          }}>选择模板:</label>
          
          {templates.length > 3 && (
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="🔍 搜索模板..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{
                  padding: '10px 12px 10px 35px',
                  borderRadius: 8,
                  border: '1px solid rgba(255,255,255,0.15)',
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  fontSize: 14,
                  width: '160px'
                }}
              />
              <span style={{ 
                position: 'absolute', 
                left: 10, 
                top: '50%', 
                transform: 'translateY(-50%)',
                fontSize: 12,
                opacity: 0.7
              }}>🔍</span>
            </div>
          )}
          
          <select 
            value={selectedId} 
            onChange={(e) => onSelect(e.target.value)}
            style={{
              padding: '10px 35px 10px 12px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: 14,
              fontWeight: 500,
              minWidth: '180px',
              cursor: 'pointer'
            }}
          >
            <option value="" style={{ background: '#2a2a3e' }}>📋 请选择模板</option>
            {filteredTemplates.map((tpl) => (
              <option key={tpl.id} value={tpl.id} style={{ background: '#2a2a3e' }}>
                📄 {tpl.name}
              </option>
            ))}
          </select>
          
          {selectedId && (
            <button
              onClick={() => onDelete(selectedId)}
              style={{
                padding: '8px 12px',
                fontSize: 13,
                borderRadius: 6,
                background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4
              }}
            >
              <span>🗑️</span>
              删除
            </button>
          )}
          
          {filteredTemplates.length === 0 && searchTerm && (
            <span style={{ 
              fontSize: 13, 
              color: 'rgba(255,255,255,0.7)',
              background: 'rgba(255,255,255,0.08)',
              padding: '6px 12px',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              ❌ 未找到匹配模板
            </span>
          )}
        </div>
      )}
      
      {templates.length === 0 && (
        <div style={{ 
          padding: '32px 24px', 
          background: 'rgba(255,255,255,0.08)',
          borderRadius: 12,
          border: '1px dashed rgba(255,255,255,0.2)',
          textAlign: 'center',
          color: 'rgba(255,255,255,0.7)',
          fontSize: '15px',
          fontWeight: '500',
          marginTop: 16
        }}>
          📭 暂无模板，请点击上方按钮创建新模板
        </div>
      )}
    </div>
  );
};