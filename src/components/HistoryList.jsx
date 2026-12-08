import { useState } from 'react';

const pad = n => String(n).padStart(2, '0');
const formatTime = ts => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export default function HistoryList({
  state,
  isAdmin,
  removingIdx,
  onDeleteTask,
  onOpenReassignModal,
  onOpenEditContribModal,
  onToggleDelay,
}) {
  const [expandedSet, setExpandedSet] = useState(new Set());
  const [page, setPage] = useState(0);
  const [filterMemberKey, setFilterMemberKey] = useState('');
  const history = state?.history || [];

  const feMembers = state?.members?.fe || [];
  const beMembers = state?.members?.be || [];
  const allMembers = [...feMembers, ...beMembers];
  const selectedMember = allMembers.find(m => `${m.type}:${m.id}` === filterMemberKey) || null;
  const activeFilterKey = selectedMember ? `${selectedMember.type}:${selectedMember.id}` : '';

  const PAGE_SIZE = 10;
  const reversed = [...history].reverse().map((h, i) => ({
    h,
    realIdx: history.length - 1 - i,
  })).filter(({ h }) => !selectedMember || (h.type === selectedMember.type && h.name === selectedMember.name));

  const totalPages = Math.ceil(reversed.length / PAGE_SIZE);
  const safePage = Math.max(0, Math.min(page, totalPages - 1));
  const items = reversed.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  const toggleExpand = (idx) => {
    setExpandedSet(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  return (
    <>
      {allMembers.length > 0 && (
        <div className="h-filter">
          <select
            value={activeFilterKey}
            onChange={e => { setFilterMemberKey(e.target.value); setPage(0); }}
          >
            <option value="">全部人员</option>
            {feMembers.length > 0 && (
              <optgroup label="前端 FE">
                {feMembers.map(m => (
                  <option key={`${m.type}:${m.id}`} value={`${m.type}:${m.id}`}>{m.name}</option>
                ))}
              </optgroup>
            )}
            {beMembers.length > 0 && (
              <optgroup label="后端 BE">
                {beMembers.map(m => (
                  <option key={`${m.type}:${m.id}`} value={`${m.type}:${m.id}`}>{m.name}</option>
                ))}
              </optgroup>
            )}
          </select>
        </div>
      )}
      {items.length === 0 && <p className="no-history">暂无记录</p>}
      {items.map(({ h, realIdx }) => {
        const expanded = expandedSet.has(realIdx);
        const taskText = h.task || '—';
        const c = h.contribution ?? 1;
        return (
          <div
            key={realIdx}
            id={`h-${realIdx}`}
            className={`history-item ${h.type}${h.delayed ? ' delayed' : ''}${removingIdx === realIdx ? ' removing' : ''}`}
          >
            {/* 上行：序号、徽章、人名、标签、操作按钮 */}
            <div className="h-top">
              <span className="h-idx">{realIdx + 1}</span>
              <span className={`h-badge ${h.type}`}>{h.type.toUpperCase()}</span>
              <span className="h-who">{h.name}</span>
              <span className="h-contrib">{c >= 0 ? `+${c}` : c}</span>
              {h.direct && <span className="h-direct">指定</span>}
              {h.delayed && <span className="h-delayed">延期</span>}
              <span style={{ flex: 1 }} />
              {isAdmin && (
                <button
                  className="h-edit-contrib"
                  onClick={() => onOpenEditContribModal(realIdx)}
                  title="编辑任务"
                >
                  ✎
                </button>
              )}
              {isAdmin && (
                <button
                  className={`h-delay${h.delayed ? ' active' : ''}`}
                  onClick={() => onToggleDelay(realIdx)}
                  title={h.delayed ? '取消延期' : '标记延期'}
                >
                  ⏸
                </button>
              )}
              {isAdmin && (
                <button
                  className="h-reassign"
                  onClick={() => onOpenReassignModal(realIdx)}
                  title="重新分配"
                >
                  ↻
                </button>
              )}
              {isAdmin && (
                <button
                  className="h-del"
                  onClick={() => onDeleteTask(realIdx)}
                  title="删除"
                >
                  ✕
                </button>
              )}
            </div>
            {/* 下行：任务名称，最多3行，点击展开 */}
            <div
              className={`h-task${expanded ? ' expanded' : ''}`}
              onClick={() => toggleExpand(realIdx)}
              title={expanded ? '点击收起' : '点击展开'}
            >
              {taskText}
            </div>
            {h.ts && <div className="h-time">{formatTime(h.ts)}</div>}
          </div>
        );
      })}
      {totalPages > 1 && (
        <div className="h-pagination">
          <button
            className="h-page-btn"
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={safePage === 0}
          >‹</button>
          <span className="h-page-info">{safePage + 1} / {totalPages}</span>
          <button
            className="h-page-btn"
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={safePage === totalPages - 1}
          >›</button>
        </div>
      )}
    </>
  );
}
