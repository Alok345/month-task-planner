import React, { useState, useEffect } from "react";
import { Category, Task } from "../types";

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, "id">) => void;
  startDate: string;
  endDate: string;
}

const categories: Category[] = ["To Do", "In Progress", "Review", "Completed"];

const TaskModal: React.FC<TaskModalProps> = ({ open, onClose, onSave, startDate, endDate }) => {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("To Do");

  useEffect(() => {
    if (open) {
      setName("");
      setCategory("To Do");
    }
  }, [open]);

  const handleSubmit = () => {
    onSave({
      name,
      category,
      startDate,
      endDate,
    });
  };

  if (!open) return null;

  return (
    <div className="modal-backdrop ">
      <div className="modal">
        <h3>Add Task</h3>
        <input
          type="text"
          placeholder="Task name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <div>
          <small>From: {startDate}</small><br/>
          <small>To: {endDate}</small>
        </div>
        <div className="buttons">
          <button onClick={handleSubmit}>Save</button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
      <style>{`
        .modal-backdrop {
          position: fixed;
          top:0;
          left:0;
          width:100%;
          height:100%;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .modal {
          background: white;
          padding: 20px;
          border-radius: 8px;
          width: 300px;
        }
        input, select {
          width: 100%;
          margin-bottom: 10px;
          padding: 5px;
        }
        .buttons {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
        }
      `}</style>
    </div>
  );
};

export default TaskModal;
