# 📅 Month Task Planner

An elegant, interactive, and high-performance monthly task scheduling application. Designed to provide a fluid, calendar-native planning experience with real-time drag-and-drop interactions, robust state handling, and a modern TypeScript core.

Built with **React 19**, **TypeScript**, **@dnd-kit/core**, and **date-fns**.

---

## ⚡ Tech Stack & Badges

![React](https://img.shields.io/badge/React-19.1.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9.5-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Dnd Kit](https://img.shields.io/badge/Dnd--Kit-Drag%20%26%20Drop-FF4154?style=for-the-badge&logo=google-keep&logoColor=white)
![Date-Fns](https://img.shields.io/badge/Date--Fns-4.1.0-770A42?style=for-the-badge&logo=calendar&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-4CAF50?style=for-the-badge)

---

## ✨ Features

- **Dynamic Month Grid System** — Powered by `date-fns` to reliably handle localized calendar days, leap years, month boundaries, and overflow padding days.
- **Fluid Drag-and-Drop Interaction** — Built on `@dnd-kit/core` for seamless task rescheduling. Move tasks across calendar days with native-feeling animations and instant layouts updates.
- **Task Management Engine** — Create, view, update, and prioritize tasks with visual indicators inside a clean responsive dashboard.
- **Strongly Typed Architecture** — 100% strict TypeScript types representing Task contexts, date containers, and event handlers.
- **Optimized with React 19** — Harnesses the latest rendering optimizations, component rendering efficiencies, and modernized asset compilation.

---

## 📁 Project Structure

```bash
month-task-planner/
├── public/                  # Static assets and HTML container
├── src/
│   ├── components/          # Calendar and planner UI blocks
│   │   ├── CalendarGrid.tsx # The dynamic monthly table container
│   │   ├── DayCell.tsx      # Individual day container supporting droppable behavior
│   │   ├── TaskItem.tsx     # Draggable task item leveraging @dnd-kit/core
│   │   └── TaskModal.tsx    # Modal for creating and editing tasks
│   ├── hooks/               # Custom hooks for planner states
│   ├── types/               # Type definitions for Tasks, Days, and Filters
│   ├── utils/               # Calendar/date helpers powered by date-fns
│   ├── App.tsx              # Main orchestrator containing DnD context
│   ├── index.tsx            # React application root mount point
│   └── styles/              # Global and layout styles
├── package.json             # Workspace dependencies and lifecycle scripts
├── tsconfig.json            # Compiler configuration for TypeScript
└── README.md                # Premium documentation
```

---

## 🚀 Getting Started

Follow these steps to set up and run the Month Task Planner locally.

### Prerequisites

Ensure you have the following installed on your machine:
- **Node.js** (v18.0.0 or higher recommended)
- **npm** or **Yarn**

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Alok345/month-task-planner.git
   ```

2. **Navigate into the project directory:**
   ```bash
   cd month-task-planner
   ```

3. **Install the dependencies:**
   ```bash
   npm install
   ```

---

## 💻 Usage & Scripts

Use the following npm commands to develop, build, and test the project:

| Command | Description |
| :--- | :--- |
| `npm start` | Launches the interactive development environment at [http://localhost:3000](http://localhost:3000). |
| `npm run build` | Compiles and optimizes the project to production-ready static assets in the `/build` folder. |
| `npm test` | Launches the Jest test runner with interactive hot-reload file watching. |
| `npm run eject` | **Permanent operation**. Exposes direct config files (Webpack, Babel, etc.) from under-the-hood. |

### Running Local Development Server

```bash
npm start
```
This boots up the compiler and automatically opens a browser window. Live updates occur as you save changes inside the `/src` tree.

---

## ⚙️ Architecture & Mechanics

### Drag and Drop Mechanics
The planner relies on `@dnd-kit/core` utilizing the `<DndContext />` pattern. 
- **Draggables:** Tasks register dynamically using the `useDraggable` hook, forwarding native event bindings onto custom task list nodes.
- **Droppables:** Every single day box renders as a Droppable target using `useDroppable` with its unique identifier keyed to the ISO string format of that date.
- **State Reconciliation:** Upon dispatching `onDragEnd`, standard coordinate modifiers evaluate dropping overlaps, instantly updating the underlying state array:
  ```typescript
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
       // logic updating tasks state with target date (over.id)
    }
  };
  ```

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` inside the repository for more details.

---

## 🧑‍💻 Author

Developed with ❤️ by **[Alok345](https://github.com/Alok345)**. Reach out or open an Issue to submit features or report bugs!