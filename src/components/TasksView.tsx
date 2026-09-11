import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Plus, 
  Trash2, 
  Calendar, 
  Check, 
  Edit,
  ClipboardList
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types';

interface TasksViewProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (task: Task) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onUpdateTask,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [isAdding, setIsAdding] = useState<boolean>(false);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDueDate, setNewDueDate] = useState('2026-09-15');
  const [newPriority, setNewPriority] = useState<TaskPriority>('medium');
  const [newNotes, setNewNotes] = useState('');

  const filteredTasks = tasks.filter((t) => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    return true;
  });

  const handleSubmitNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    onAddTask({
      title: newTitle.trim(),
      dueDate: newDueDate,
      priority: newPriority,
      status: 'pending',
      notes: newNotes.trim(),
    });

    setNewTitle('');
    setNewNotes('');
    setIsAdding(false);
  };

  const completedCount = tasks.filter(t => t.status === 'completed').length;
  const inProgressCount = tasks.filter(t => t.status === 'in_progress').length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-stone-900">Kế Hoạch & Nhiệm Vụ Công Tác Chủ Nhiệm</h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Theo dõi tiến độ các đầu việc tuần, tháng và công tác trọng tâm của GVCN Lê Ngọc Lạc.
            </p>
          </div>

          <button
            onClick={() => setIsAdding(!isAdding)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{isAdding ? 'Đóng Biểu Mẫu' : 'Thêm Nhiệm Vụ Mới'}</span>
          </button>
        </div>

        {/* Stats and Filter Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-stone-100">
          <div 
            onClick={() => setFilterStatus('all')}
            className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'all' ? 'bg-stone-200/80 border-stone-400' : 'bg-stone-50 border-stone-200'
            }`}
          >
            <span className="text-xs text-stone-500 block">Tất cả việc</span>
            <span className="text-xl font-black text-stone-900">{tasks.length}</span>
          </div>

          <div 
            onClick={() => setFilterStatus('pending')}
            className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'pending' ? 'bg-amber-100 border-amber-400' : 'bg-amber-50/70 border-amber-200'
            }`}
          >
            <span className="text-xs text-amber-800 font-semibold block">Chưa thực hiện</span>
            <span className="text-xl font-black text-amber-700">{pendingCount}</span>
          </div>

          <div 
            onClick={() => setFilterStatus('in_progress')}
            className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'in_progress' ? 'bg-blue-100 border-blue-400' : 'bg-blue-50/70 border-blue-200'
            }`}
          >
            <span className="text-xs text-blue-800 font-semibold block">Đang triển khai</span>
            <span className="text-xl font-black text-blue-700">{inProgressCount}</span>
          </div>

          <div 
            onClick={() => setFilterStatus('completed')}
            className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'completed' ? 'bg-emerald-100 border-emerald-400' : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <span className="text-xs text-emerald-800 font-semibold block">Đã hoàn thành</span>
            <span className="text-xl font-black text-emerald-700">{completedCount}</span>
          </div>
        </div>
      </div>

      {/* Add Task Form Collapsible */}
      {isAdding && (
        <div className="bg-white p-5 rounded-2xl border border-emerald-300 shadow-sm">
          <h3 className="font-bold text-stone-900 text-sm mb-3">Tạo Kế Hoạch Công Tác Mới</h3>
          <form onSubmit={handleSubmitNewTask} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Nội dung nhiệm vụ</label>
              <input
                type="text"
                placeholder="VD: Thu phiếu thông tin PHHS đầu năm..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-stone-50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Hạn hoàn thành</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Mức độ ưu tiên</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as TaskPriority)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="high">Ưu tiên cao (Gấp)</option>
                  <option value="medium">Trung bình</option>
                  <option value="low">Thấp</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Ghi chú thực hiện</label>
              <textarea
                placeholder="Chi tiết phân công, tài liệu cần chuẩn bị..."
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
              >
                Lưu Nhiệm Vụ
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Task List Items */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-stone-200 text-center text-stone-400">
            Không có nhiệm vụ nào phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isCompleted = task.status === 'completed';
            const isInProgress = task.status === 'in_progress';

            return (
              <div
                key={task.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isCompleted
                    ? 'bg-stone-50 border-stone-200 opacity-70'
                    : task.priority === 'high'
                    ? 'bg-white border-rose-200 shadow-xs hover:border-rose-400'
                    : 'bg-white border-stone-200 shadow-xs hover:border-emerald-300'
                }`}
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                      isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isInProgress
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-stone-300 hover:border-emerald-600 bg-white'
                    }`}
                    title={isCompleted ? "Đánh dấu chưa hoàn thành" : "Đánh dấu hoàn thành"}
                  >
                    {isCompleted && <Check className="w-4 h-4" />}
                    {isInProgress && <Clock className="w-3.5 h-3.5" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <h4 className={`font-bold text-sm sm:text-base ${
                        isCompleted ? 'line-through text-stone-500' : 'text-stone-900'
                      }`}>
                        {task.title}
                      </h4>

                      {task.priority === 'high' && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          Ưu tiên cao
                        </span>
                      )}

                      {task.status === 'in_progress' && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                          Đang làm
                        </span>
                      )}
                    </div>

                    {task.notes && (
                      <p className="text-xs text-stone-600 mb-2 leading-relaxed">
                        {task.notes}
                      </p>
                    )}

                    <div className="flex items-center gap-3 text-xs text-stone-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        Hạn: <strong className="text-stone-700">{task.dueDate}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                  <select
                    value={task.status}
                    onChange={(e) => onUpdateTask({ ...task, status: e.target.value as TaskStatus })}
                    className="text-xs py-1 px-2.5 rounded-lg border border-stone-300 bg-white font-medium"
                  >
                    <option value="pending">Chưa xong</option>
                    <option value="in_progress">Đang làm</option>
                    <option value="completed">Đã xong</option>
                  </select>

                  <button
                    onClick={() => {
                      if (window.confirm(`Xác nhận xóa nhiệm vụ: "${task.title}"?`)) {
                        onDeleteTask(task.id);
                      }
                    }}
                    title="Xóa nhiệm vụ"
                    className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
