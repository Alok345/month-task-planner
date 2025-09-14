import React, { useState, useEffect, useCallback } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO } from "date-fns";
import { Task, Category } from "../types";

// Default categories as array of strings
const CATEGORIES: Category[] = ["To Do", "In Progress", "Review", "Completed"];

// Category colors mapping
const CATEGORY_COLORS: Record<Category, string> = {
  "To Do": "#4f46e5",
  "In Progress": "#f59e0b",
  "Review": "#ec4899",
  "Completed": "#10b981"
};

interface CalendarProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
}

const Calendar: React.FC<CalendarProps> = ({ tasks, setTasks }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState<string | null>(null);
  const [selectionStart, setSelectionStart] = useState<string | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [resizingTask, setResizingTask] = useState<{ task: Task; edge: 'left' | 'right' } | null>(null);
  const [draggingTask, setDraggingTask] = useState<Task | null>(null);
  const [filters, setFilters] = useState({
    categories: CATEGORIES,
    timeFrame: "all",
    searchQuery: ""
  });

  // Load tasks from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('calendar-tasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, [setTasks]);

  // Save tasks to localStorage
  useEffect(() => {
    localStorage.setItem('calendar-tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Generate days for the current month view
  const getMonthDays = useCallback(() => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    return eachDayOfInterval({ start: monthStart, end: monthEnd });
  }, [currentDate]);

  const days = getMonthDays();

  // Group days into weeks
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  // Handle mouse events for date selection
  const handleMouseDown = (date: string) => {
    setSelectingStart(date);
    setSelectionStart(date);
    setSelectionEnd(date);
  };

  const handleMouseOver = (date: string) => {
    if (selectingStart) {
      setSelectionEnd(date);
    }
  };

  const handleMouseUp = () => {
    if (selectingStart && selectionStart && selectionEnd) {
      setModalOpen(true);
    }
    setSelectingStart(null);
  };

  // Check if a date is in the current selection
  const isInSelection = (date: string) => {
    if (!selectionStart || !selectionEnd) return false;
    const start = selectionStart < selectionEnd ? selectionStart : selectionEnd;
    const end = selectionStart > selectionEnd ? selectionStart : selectionEnd;
    return date >= start && date <= end;
  };

  // Handle task creation
  const handleSaveTask = (taskData: Omit<Task, "id">) => {
    const newTask: Task = {
      id: editingTask ? editingTask.id : Date.now().toString(),
      ...taskData
    };

    if (editingTask) {
      setTasks(tasks.map(t => t.id === editingTask.id ? newTask : t));
    } else {
      setTasks([...tasks, newTask]);
    }

    setModalOpen(false);
    setEditingTask(null);
    setSelectionStart(null);
    setSelectionEnd(null);
  };

  // Handle task deletion
  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setModalOpen(false);
    setEditingTask(null);
  };

  // Handle drag start for task movement
  const handleTaskDragStart = (e: React.DragEvent, task: Task) => {
    e.dataTransfer.setData("taskId", task.id);
    setDraggingTask(task);
  };

  // Handle drop to move task
  const handleTaskDrop = (e: React.DragEvent, date: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    const task = tasks.find(t => t.id === taskId);
    
    if (task && draggingTask) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      const duration = (new Date(draggingTask.endDate).getTime() - new Date(draggingTask.startDate).getTime()) / (1000 * 60 * 60 * 24);
      
      endDate.setDate(startDate.getDate() + duration);
      
      const updatedTask = {
        ...task,
        startDate: format(startDate, "yyyy-MM-dd"),
        endDate: format(endDate, "yyyy-MM-dd")
      };
      
      setTasks(tasks.map(t => t.id === taskId ? updatedTask : t));
    }
    
    setDraggingTask(null);
  };

  // Handle resizing of tasks
  const handleResizeStart = (e: React.MouseEvent, task: Task, edge: 'left' | 'right') => {
    e.stopPropagation();
    setResizingTask({ task, edge });
  };

  const handleResize = (e: React.MouseEvent, date: string) => {
    if (!resizingTask) return;
    
    const updatedTask = { ...resizingTask.task };
    
    if (resizingTask.edge === 'left') {
      updatedTask.startDate = date;
      if (date > updatedTask.endDate) {
        updatedTask.endDate = date;
      }
    } else {
      updatedTask.endDate = date;
      if (date < updatedTask.startDate) {
        updatedTask.startDate = date;
      }
    }
    
    setTasks(tasks.map(t => t.id === resizingTask.task.id ? updatedTask : t));
  };

  const handleResizeEnd = () => {
    setResizingTask(null);
  };

  // Filter tasks based on selected filters
  const filteredTasks = tasks.filter(task => {
    // Category filter
    if (!filters.categories.includes(task.category)) return false;
    
    // Search filter
    if (filters.searchQuery && !task.name.toLowerCase().includes(filters.searchQuery.toLowerCase())) return false;
    
    // Time frame filter
    if (filters.timeFrame !== "all") {
      const daysDiff = Math.ceil((new Date(task.startDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      
      switch (filters.timeFrame) {
        case "1week":
          if (daysDiff > 7 || daysDiff < -7) return false;
          break;
        case "2weeks":
          if (daysDiff > 14 || daysDiff < -14) return false;
          break;
        case "3weeks":
          if (daysDiff > 21 || daysDiff < -21) return false;
          break;
      }
    }
    
    return true;
  });

  // Navigation functions
  const goToPreviousMonth = () => {
    setCurrentDate(prev => subMonths(prev, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(prev => addMonths(prev, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Toggle category filter
  const toggleCategoryFilter = (category: Category) => {
    setFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  return (
    <div className="calendar-app">
      {/* Header with navigation and search */}
      <div className="calendar-header">
        <div className="navigation">
          <button onClick={goToToday}>Today</button>
          <button onClick={goToPreviousMonth}>←</button>
          <button onClick={goToNextMonth}>→</button>
          <h2>{format(currentDate, "MMMM yyyy")}</h2>
        </div>
        
        <div className="search">
          <input
            type="text"
            placeholder="Search tasks..."
            value={filters.searchQuery}
            onChange={e => setFilters({...filters, searchQuery: e.target.value})}
          />
        </div>
      </div>

      <div className="calendar-content">
        {/* Filters panel */}
        <div className="filters-panel">
          <h3>Categories</h3>
          {CATEGORIES.map(category => (
            <label key={category} className="filter-checkbox">
              <input
                type="checkbox"
                checked={filters.categories.includes(category)}
                onChange={() => toggleCategoryFilter(category)}
              />
              <span className="category-color" style={{backgroundColor: CATEGORY_COLORS[category]}}></span>
              {category}
            </label>
          ))}
          
          <h3>Time Frame</h3>
          <div className="time-filters">
            <label>
              <input
                type="radio"
                name="timeFrame"
                value="all"
                checked={filters.timeFrame === "all"}
                onChange={() => setFilters({...filters, timeFrame: "all"})}
              />
              All tasks
            </label>
            <label>
              <input
                type="radio"
                name="timeFrame"
                value="1week"
                checked={filters.timeFrame === "1week"}
                onChange={() => setFilters({...filters, timeFrame: "1week"})}
              />
              Within 1 week
            </label>
            <label>
              <input
                type="radio"
                name="timeFrame"
                value="2weeks"
                checked={filters.timeFrame === "2weeks"}
                onChange={() => setFilters({...filters, timeFrame: "2weeks"})}
              />
              Within 2 weeks
            </label>
            <label>
              <input
                type="radio"
                name="timeFrame"
                value="3weeks"
                checked={filters.timeFrame === "3weeks"}
                onChange={() => setFilters({...filters, timeFrame: "3weeks"})}
              />
              Within 3 weeks
            </label>
          </div>
        </div>

        {/* Calendar view */}
        <div className="calendar-view">
          <div className="week-header">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
              <div key={day} className="header-cell">{day}</div>
            ))}
          </div>

          <div className="weeks-container">
            {weeks.map((week, weekIdx) => (
              <div key={weekIdx} className="week-row">
                {week.map(day => {
                  const dayStr = format(day, "yyyy-MM-dd");
                  const isSelected = isInSelection(dayStr);
                  const isToday = isSameDay(day, new Date());
                  const isCurrentMonth = isSameMonth(day, currentDate);
                  
                  return (
                    <div
                      key={dayStr}
                      className={`day-tile ${isSelected ? "selected" : ""} ${isToday ? "today" : ""} ${!isCurrentMonth ? "other-month" : ""}`}
                      onMouseDown={() => handleMouseDown(dayStr)}
                      onMouseOver={() => {
                        handleMouseOver(dayStr);
                        if (resizingTask) handleResize(null as any, dayStr);
                      }}
                      onMouseUp={() => {
                        handleMouseUp();
                        if (resizingTask) handleResizeEnd();
                      }}
                      onDragOver={e => e.preventDefault()}
                      onDrop={e => handleTaskDrop(e, dayStr)}
                    >
                      <div className="date-label">{format(day, "d")}</div>
                    </div>
                  );
                })}

                {/* Task bars layer */}
                <div className="tasks-layer">
                  {filteredTasks
                    .filter(task => {
                      const taskStart = new Date(task.startDate);
                      const taskEnd = new Date(task.endDate);
                      const weekStart = week[0];
                      const weekEnd = week[week.length - 1];
                      return taskEnd >= weekStart && taskStart <= weekEnd;
                    })
                    .map(task => {
                      const taskStart = new Date(task.startDate);
                      const taskEnd = new Date(task.endDate);
                      const categoryColor = CATEGORY_COLORS[task.category];
                      
                      // Calculate the start and end positions within the week
                      let startOffset = 0;
                      let endOffset = week.length - 1;
                      
                      // Find the column where the task starts
                      for (let i = 0; i < week.length; i++) {
                        if (format(week[i], "yyyy-MM-dd") >= task.startDate) {
                          startOffset = i;
                          break;
                        }
                      }
                      
                      // Find the column where the task ends
                      for (let i = week.length - 1; i >= 0; i--) {
                        if (format(week[i], "yyyy-MM-dd") <= task.endDate) {
                          endOffset = i;
                          break;
                        }
                      }
                      
                      const span = endOffset - startOffset + 1;
                      
                      return (
                        <div
                          key={task.id}
                          className="task-bar"
                          style={{
                            gridColumn: `${startOffset + 1} / span ${span}`,
                            backgroundColor: categoryColor
                          }}
                          draggable
                          onDragStart={e => handleTaskDragStart(e, task)}
                          onDoubleClick={() => {
                            setEditingTask(task);
                            setModalOpen(true);
                          }}
                        >
                          <div 
                            className="resize-handle left"
                            onMouseDown={e => handleResizeStart(e, task, 'left')}
                          ></div>
                          {task.name}
                          <div 
                            className="resize-handle right"
                            onMouseDown={e => handleResizeStart(e, task, 'right')}
                          ></div>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          open={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingTask(null);
          }}
          onSave={handleSaveTask}
          onDelete={editingTask ? () => handleDeleteTask(editingTask.id) : undefined}
          startDate={editingTask ? editingTask.startDate : selectionStart!}
          endDate={editingTask ? editingTask.endDate : selectionEnd!}
          task={editingTask || undefined}
          categories={CATEGORIES}
        />
      )}

      <style>{`
        .calendar-app {
          max-width: 1200px;
          margin: 20px auto;
          font-family: Arial, sans-serif;
        }
        
        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding: 0 10px;
        }
        
        .navigation {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .navigation button {
          padding: 5px 10px;
          border: 1px solid #ccc;
          background: white;
          cursor: pointer;
          border-radius: 4px;
        }
        
        .navigation h2 {
          margin: 0 15px;
        }
        
        .search input {
          padding: 8px 12px;
          border: 1px solid #ccc;
          border-radius: 4px;
          width: 200px;
        }
        
        .calendar-content {
          display: flex;
          gap: 20px;
        }
        
        .filters-panel {
          width: 250px;
          padding: 15px;
          background: #f9f9f9;
          border-radius: 8px;
          height: fit-content;
        }
        
        .filters-panel h3 {
          margin-top: 0;
          margin-bottom: 10px;
        }
        
        .filter-checkbox {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
          cursor: pointer;
        }
        
        .category-color {
          display: inline-block;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin: 0 8px;
        }
        
        .time-filters label {
          display: block;
          margin-bottom: 8px;
          cursor: pointer;
        }
        
        .calendar-view {
          flex: 1;
        }
        
        .week-header {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          background: #f0f0f0;
          border-radius: 8px 8px 0 0;
        }
        
        .header-cell {
          padding: 10px;
          text-align: center;
          font-weight: bold;
        }
        
        .weeks-container {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        
        .week-row {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          position: relative;
          min-height: 80px;
        }
        
        .day-tile {
          border: 1px solid #ccc;
          min-height: 80px;
          padding: 5px;
          background: white;
          position: relative;
          cursor: pointer;
        }
        
        .day-tile.selected {
          background: #d0ebff;
        }
        
        .day-tile.today {
          border: 2px solid #007bff;
        }
        
        .day-tile.other-month {
          background: #f9f9f9;
          color: #aaa;
        }
        
        .date-label {
          font-size: 12px;
          font-weight: bold;
        }
        
        .tasks-layer {
          position: absolute;
          top: 5px;
          left: 0;
          right: 0;
          bottom: 0;
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          pointer-events: none;
        }
        
        .task-bar {
          color: white;
          font-size: 12px;
          border-radius: 3px;
          padding: 1px 4px;
          margin: 2px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          pointer-events: auto;
          cursor: pointer;
          z-index: 1;
          height: 15px;
          line-height: 15px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        
        .resize-handle {
          width: 4px;
          height: 100%;
          cursor: col-resize;
          z-index: 2;
        }
        
        .resize-handle:hover {
          background: rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
};

// Task Modal Component
const TaskModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, "id">) => void;
  onDelete?: () => void;
  startDate: string;
  endDate: string;
  task?: Task;
  categories: Category[];
}> = ({ open, onClose, onSave, onDelete, startDate, endDate, task, categories }) => {
  const [name, setName] = useState(task?.name || "");
  const [category, setCategory] = useState<Category>(task?.category || categories[0]);

  useEffect(() => {
    if (task) {
      setName(task.name);
      setCategory(task.category);
    } else {
      setName("");
      setCategory(categories[0]);
    }
  }, [task, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    onSave({
      name: name.trim(),
      category,
      startDate,
      endDate
    });
  };

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2>{task ? "Edit Task" : "Create Task"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Name</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter task name"
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label>Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as Category)}
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          
          <div className="form-group">
            <label>Date Range</label>
            <div className="date-range">
              {format(parseISO(startDate), "MMM d, yyyy")} - {format(parseISO(endDate), "MMM d, yyyy")}
            </div>
          </div>
          
          <div className="modal-actions">
            {onDelete && (
              <button type="button" className="delete-btn" onClick={onDelete}>
                Delete
              </button>
            )}
            <button type="button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" disabled={!name.trim()}>
              {task ? "Save" : "Create"}
            </button>
          </div>
        </form>
      </div>
      
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }
        
        .modal-content {
          background: white;
          padding: 20px;
          border-radius: 8px;
          width: 400px;
          max-width: 90%;
        }
        
        .modal-content h2 {
          margin-top: 0;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        
        .form-group input,
        .form-group select {
          width: 100%;
          padding: 8px;
          border: 1px solid #ccc;
          border-radius: 4px;
        }
        
        .date-range {
          padding: 8px;
          background: #f5f5f5;
          border-radius: 4px;
        }
        
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 20px;
        }
        
        .modal-actions button {
          padding: 8px 16px;
          border: 1px solid #ccc;
          background: white;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .modal-actions button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .delete-btn {
          background: #ef4444;
          color: white;
          margin-right: auto;
        }
      `}</style>
    </div>
  );
};

export default Calendar;