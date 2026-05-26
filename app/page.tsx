"use client";

import { useState } from "react";
import { Task, TaskStatus, Stage } from "./types";
import CreateBriefPanel from "./components/CreateBriefPanel";
import TaskDetailPanel from "./components/TaskDetailPanel";

const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: "Замена изображений на лендинге Rose Serum",
    description:
      "Обновить 4 фото продукта на актуальные из новой фотосессии февраля. Старые фото устарели после редизайна упаковки.",
    type: "quick",
    stages: [
      { name: "Бриф получен", status: "done", responsible: "Дизайнер" },
      { name: "Правки", status: "active", responsible: "Дизайнер" },
      { name: "Согласование", status: "pending", responsible: "Заказчик" },
      { name: "Сдача", status: "pending", responsible: "Дизайнер" },
    ],
    currentStageIndex: 1,
    responsible: "Анна Козлова",
    responsibleRole: "Дизайнер",
    deadlineDisplay: "5 июня 2026",
    deadlineISO: "2026-06-05",
    taskStatus: "on_time",
    client: "Мария Петрова",
    deliverTo: "Мария Петрова",
    primaryContact: "Мария Петрова",
    secondaryContact: "Иван Орлов, +7 999 123-45-67",
    references: [],
    activity: [
      { id: 3, author: "Анна Козлова", text: "перешла к этапу «Правки»", timestamp: "26 мая, 11:30" },
      { id: 2, author: "Анна Козлова", text: "взяла задачу в работу", timestamp: "25 мая, 16:00" },
      { id: 1, author: "Мария Петрова", text: "создала бриф", timestamp: "25 мая, 15:47" },
    ],
    comments: [],
    createdAt: "25 мая 2026",
  },
  {
    id: 2,
    title: "Летняя кампания Glow Collection",
    description:
      "Разработка визуальной концепции рекламной кампании для летней линейки продуктов. Включает баннеры, соцсети, упаковочные вставки.",
    type: "project",
    stages: [
      { name: "Бриф получен", status: "done", responsible: "Дизайнер" },
      { name: "Референсы", status: "done", responsible: "Дизайнер" },
      { name: "Концепт", status: "active", responsible: "Дизайнер" },
      { name: "Правки", status: "pending", responsible: "Заказчик" },
      { name: "Согласование", status: "pending", responsible: "Заказчик" },
      { name: "Сдача", status: "pending", responsible: "Дизайнер" },
    ],
    currentStageIndex: 2,
    responsible: "Михаил Сидоров",
    responsibleRole: "Дизайнер",
    deadlineDisplay: "28 мая 2026",
    deadlineISO: "2026-05-28",
    taskStatus: "near_deadline",
    client: "Ольга Смирнова",
    deliverTo: "Ольга Смирнова",
    primaryContact: "Ольга Смирнова",
    secondaryContact: "Наталья Крот, +7 999 765-43-21",
    references: ["https://behance.net/example", "https://pinterest.com/example"],
    activity: [
      { id: 4, author: "Михаил Сидоров", text: "перешёл к этапу «Концепт»", timestamp: "23 мая, 14:20" },
      { id: 3, author: "Михаил Сидоров", text: "перешёл к этапу «Референсы»", timestamp: "21 мая, 10:00" },
      { id: 2, author: "Михаил Сидоров", text: "взял задачу в работу", timestamp: "20 мая, 09:30" },
      { id: 1, author: "Ольга Смирнова", text: "создала бриф", timestamp: "19 мая, 18:05" },
    ],
    comments: [
      { id: 1, author: "Ольга Смирнова", role: "Заказчик", initials: "ОС", text: "Михаил, обрати внимание на пастельную гамму — она ключевая для этой линейки.", timestamp: "22 мая, 11:00" },
      { id: 2, author: "Михаил Сидоров", role: "Дизайнер", initials: "МС", text: "Учёл, работаю в нужном направлении. Покажу первые варианты завтра.", timestamp: "22 мая, 12:30" },
    ],
    createdAt: "19 мая 2026",
  },
  {
    id: 3,
    title: "Упаковка коллаборации с брендом «Весна»",
    description:
      "Разработка дизайна лимитированной серии упаковок для совместной весенней коллекции. Нужно согласование с юридическим отделом и маркетингом.",
    type: "project",
    stages: [
      { name: "Бриф получен", status: "done", responsible: "Дизайнер" },
      { name: "Референсы", status: "done", responsible: "Дизайнер" },
      { name: "Концепт", status: "done", responsible: "Дизайнер" },
      { name: "Правки", status: "active", responsible: "Маркетинг" },
      { name: "Согласование", status: "pending", responsible: "Заказчик" },
      { name: "Сдача", status: "pending", responsible: "Дизайнер" },
    ],
    currentStageIndex: 3,
    responsible: "Отдел маркетинга",
    responsibleRole: "Смежная команда",
    deadlineDisplay: "20 мая 2026",
    deadlineISO: "2026-05-20",
    taskStatus: "overdue",
    isUrgent: true,
    client: "Дмитрий Волков",
    deliverTo: "Дмитрий Волков",
    primaryContact: "Дмитрий Волков",
    secondaryContact: "Светлана Белова, +7 999 222-33-44",
    references: ["https://dribbble.com/example"],
    urgencyReason: "Производство должно начаться через неделю, опоздание недопустимо.",
    activity: [
      { id: 6, author: "Система", text: "дедлайн 20 мая пройден — задача просрочена", timestamp: "21 мая, 00:00" },
      { id: 5, author: "Анна Козлова", text: "передала задачу на этап «Правки» (Маркетинг)", timestamp: "19 мая, 17:00" },
      { id: 4, author: "Анна Козлова", text: "перешла к этапу «Концепт»", timestamp: "17 мая, 10:30" },
      { id: 3, author: "Анна Козлова", text: "перешла к этапу «Референсы»", timestamp: "16 мая, 09:00" },
      { id: 2, author: "Анна Козлова", text: "взяла задачу в работу", timestamp: "15 мая, 11:00" },
      { id: 1, author: "Дмитрий Волков", text: "создал бриф", timestamp: "14 мая, 16:20" },
    ],
    comments: [
      { id: 1, author: "Анна Козлова", role: "Дизайнер", initials: "АК", text: "Концепт готов и передан маркетингу. Жду правок.", timestamp: "19 мая, 17:00" },
      { id: 2, author: "Маркетинг", role: "Смежная команда", initials: "МК", text: "Изучаем концепт, правки будут к завтрашнему утру.", timestamp: "19 мая, 18:30" },
      { id: 3, author: "Дмитрий Волков", role: "Заказчик", initials: "ДВ", text: "Когда будут правки? Дедлайн уже прошёл!", timestamp: "21 мая, 09:15" },
    ],
    createdAt: "14 мая 2026",
  },
];

const STATUS_CONFIG: Record<TaskStatus, {
  label: string; dot: string; badge: string; border: string; deadlineColor: string;
}> = {
  on_time: {
    label: "В срок",
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-l-emerald-500",
    deadlineColor: "text-gray-700",
  },
  near_deadline: {
    label: "Близко к дедлайну",
    dot: "bg-amber-400",
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    border: "border-l-amber-400",
    deadlineColor: "text-amber-600",
  },
  overdue: {
    label: "Просрочено",
    dot: "bg-red-500",
    badge: "bg-red-50 text-red-700 border-red-200",
    border: "border-l-red-500",
    deadlineColor: "text-red-600",
  },
};

const TYPE_CONFIG = {
  quick: { label: "Быстрая", style: "bg-violet-50 text-violet-700 border-violet-200" },
  project: { label: "Проектная", style: "bg-blue-50 text-blue-700 border-blue-200" },
};

function StageTracker({ stages }: { stages: Stage[] }) {
  return (
    <div className="flex items-start mt-4">
      {stages.map((stage, index) => {
        const isLast = index === stages.length - 1;
        const dotCls =
          stage.status === "done"
            ? "bg-gray-800 w-2.5 h-2.5"
            : stage.status === "active"
            ? "bg-blue-600 w-2.5 h-2.5 ring-4 ring-blue-100"
            : "bg-gray-200 w-2.5 h-2.5";
        const labelCls =
          stage.status === "active"
            ? "text-blue-600 font-semibold"
            : stage.status === "done"
            ? "text-gray-400"
            : "text-gray-300";
        const lineCls =
          stage.status === "done" ? "bg-gray-800" : "bg-gray-200";

        return (
          <div key={stage.name} className="flex items-start">
            <div className="flex flex-col items-center">
              <div className={`rounded-full shrink-0 ${dotCls}`} />
              <span className={`text-[10px] mt-1.5 whitespace-nowrap text-center leading-tight ${labelCls}`}
                style={{ maxWidth: 56 }}>
                {stage.name}
              </span>
            </div>
            {!isLast && (
              <div className={`h-px mt-[5px] min-w-[16px] max-w-[44px] flex-1 ${lineCls}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const handleCreateTask = (taskData: Omit<Task, "id">) => {
    const newTask: Task = { ...taskData, id: Date.now() };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (updated: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setSelectedTask(updated);
  };

  const counts = {
    total: tasks.length,
    on_time: tasks.filter((t) => t.taskStatus === "on_time").length,
    near_deadline: tasks.filter((t) => t.taskStatus === "near_deadline").length,
    overdue: tasks.filter((t) => t.taskStatus === "overdue").length,
  };

  return (
    <div className="min-h-screen bg-gray-50 font-[family-name:var(--font-geist-sans)]">
      {/* Main content area — shifts left when create panel is open */}
      <div className={`transition-[margin-right] duration-300 ease-in-out ${createOpen ? "mr-[480px]" : "mr-0"}`}>

        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-20">
          <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold tracking-tight">BF</span>
              </div>
              <span className="text-lg font-semibold text-gray-900 tracking-tight">BriefFlow</span>
            </div>
            <button
              onClick={() => setCreateOpen(true)}
              className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-700 active:scale-95 transition-all"
            >
              + Создать бриф
            </button>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-6 py-10">
          {/* Page heading */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Задачи</h1>
            <p className="text-sm text-gray-500">Все активные брифы и их текущие этапы</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div className="bg-white rounded-xl border border-gray-200 px-4 py-3.5">
              <p className="text-xs text-gray-500 mb-1">Всего задач</p>
              <p className="text-2xl font-bold text-gray-900">{counts.total}</p>
            </div>
            <div className="bg-white rounded-xl border border-emerald-200 px-4 py-3.5">
              <p className="text-xs text-emerald-600 mb-1">В срок</p>
              <p className="text-2xl font-bold text-emerald-700">{counts.on_time}</p>
            </div>
            <div className="bg-white rounded-xl border border-amber-200 px-4 py-3.5">
              <p className="text-xs text-amber-600 mb-1">Близко к дедлайну</p>
              <p className="text-2xl font-bold text-amber-700">{counts.near_deadline}</p>
            </div>
            <div className="bg-white rounded-xl border border-red-200 px-4 py-3.5">
              <p className="text-xs text-red-600 mb-1">Просрочено</p>
              <p className="text-2xl font-bold text-red-700">{counts.overdue}</p>
            </div>
          </div>

          {/* Task list */}
          <div className="flex flex-col gap-4">
            {tasks.map((task) => {
              const sc = STATUS_CONFIG[task.taskStatus];
              const tc = TYPE_CONFIG[task.type];
              const currentStage = task.stages[task.currentStageIndex];

              return (
                <div
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`bg-white rounded-xl border border-gray-200 border-l-4 ${sc.border} px-6 py-5 hover:shadow-md transition-shadow cursor-pointer`}
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-6">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${tc.style}`}>
                          {tc.label}
                        </span>
                        {task.isUrgent && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border bg-red-50 text-red-700 border-red-200">
                            Срочно
                          </span>
                        )}
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border flex items-center gap-1.5 ${sc.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot} inline-block shrink-0`} />
                          {sc.label}
                        </span>
                      </div>
                      <h2 className="text-[15px] font-semibold text-gray-900 leading-snug">{task.title}</h2>
                      <p className="text-sm text-gray-400 mt-0.5 truncate">{task.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-gray-400 mb-0.5">Дедлайн</p>
                      <p className={`text-sm font-semibold ${sc.deadlineColor}`}>{task.deadlineDisplay}</p>
                    </div>
                  </div>

                  <StageTracker stages={task.stages} />

                  {/* Bottom row */}
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                    <div className="flex items-center gap-5">
                      <div>
                        <p className="text-[11px] text-gray-400 mb-0.5">Текущий этап</p>
                        <p className="text-sm font-medium text-gray-800">{currentStage.name}</p>
                      </div>
                      <div>
                        <p className="text-[11px] text-gray-400 mb-0.5">Ответственный</p>
                        <p className={`text-sm font-medium ${task.taskStatus === "overdue" ? "text-red-600" : "text-gray-800"}`}>
                          {task.responsible}
                          {task.taskStatus === "overdue" && (
                            <span className="text-[11px] text-red-400 font-normal ml-1.5">— задержка</span>
                          )}
                        </p>
                        <p className="text-[11px] text-gray-400">{task.responsibleRole}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[11px] text-gray-400 mb-0.5">Заказчик</p>
                      <p className="text-sm text-gray-700">{task.client}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* Create Brief Panel (fixed, no backdrop) */}
      <CreateBriefPanel
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateTask}
      />

      {/* Task Detail Panel (with backdrop) */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleUpdateTask}
        />
      )}
    </div>
  );
}
