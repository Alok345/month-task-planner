import React, { useState, useEffect } from "react";
import Calendar from "./components/Calendar";
import Filters from "./components/Filters";
import { Task, Category } from "./types";
import { parseISO, differenceInCalendarDays } from "date-fns";

const App = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<number>(0);
  const [searchText, setSearchText] = useState("");

  // Load tasks from localStorage when app loads
  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const filteredTasks = tasks.filter(task => {
    const inCategory = selectedCategories.length === 0 || selectedCategories.includes(task.category);
    const inDuration = selectedDuration === 0 || (() => {
      const start = parseISO(task.startDate);
      const end = parseISO(task.endDate);
      return differenceInCalendarDays(end, start) + 1 <= selectedDuration;
    })();
    const inSearch = task.name.toLowerCase().includes(searchText.toLowerCase());
    return inCategory && inDuration && inSearch;
  });

  const handleCategoryChange = (category: Category) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const handleDurationChange = (days: number) => {
    setSelectedDuration(days);
  };

  const handleSearchChange = (text: string) => {
    setSearchText(text);
  };

  return (
    <div className="app">
      <h1>Month View Task Planner</h1>
      <Filters
        selectedCategories={selectedCategories}
        onCategoryChange={handleCategoryChange}
        selectedDuration={selectedDuration}
        onDurationChange={handleDurationChange}
        searchText={searchText}
        onSearchChange={handleSearchChange}
      />
      <Calendar tasks={filteredTasks} setTasks={setTasks} />
      <style>{`
        body {
          font-family: Arial, sans-serif;
          padding: 20px;
          background: #f4f4f4;
        }
        .app {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          padding: 20px;
          border-radius: 8px;
        }
      `}</style>
    </div>
  );
};

export default App;
