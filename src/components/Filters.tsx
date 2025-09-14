import React from "react";
import { Category } from "../types";

interface FiltersProps {
  selectedCategories: Category[];
  onCategoryChange: (cat: Category) => void;
  selectedDuration: number;
  onDurationChange: (days: number) => void;
  searchText: string;
  onSearchChange: (text: string) => void;
}

const Filters: React.FC<FiltersProps> = ({
  selectedCategories,
  onCategoryChange,
  selectedDuration,
  onDurationChange,
  searchText,
  onSearchChange,
}) => {
  const categories: Category[] = ["To Do", "In Progress", "Review", "Completed"];
  const durations = [
    { label: "Tasks within 1 week", value: 7 },
    { label: "Tasks within 2 weeks", value: 14 },
    { label: "Tasks within 3 weeks", value: 21 },
  ];

  return (
    <div className="filters">
      <div>
        <input type="text" value={searchText} placeholder="Search tasks" onChange={(e) => onSearchChange(e.target.value)} />
      </div>
      <div>
        <h4>Categories</h4>
        {categories.map((cat) => (
          <label key={cat}>
            <input
              type="checkbox"
              checked={selectedCategories.includes(cat)}
              onChange={() => onCategoryChange(cat)}
            />
            {cat}
          </label>
        ))}
      </div>
      <div>
        <h4>Duration</h4>
        {durations.map((dur) => (
          <label key={dur.value}>
            <input
              type="radio"
              name="duration"
              checked={selectedDuration === dur.value}
              onChange={() => onDurationChange(dur.value)}
            />
            {dur.label}
          </label>
        ))}
      </div>
      <style>{`
        .filters {
          margin-bottom: 20px;
        }
        label {
          display: block;
        }
        input[type="text"] {
          width: 100%;
          margin-bottom: 10px;
        }
      `}</style>
    </div>
  );
};

export default Filters;
