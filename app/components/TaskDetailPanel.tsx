"use client";

import { useState } from "react";
import { Task, TaskStatus } from "../types";

interface Props {
  task: Task;
  onClose: () => void;
  onUpdate: (task: Task) => void;
}

const STATUS_BADGE: Record<TaskStatus, { label: string; cls: string }> = {
  on_time: { label: "В срок", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  near_deadline: { label: "Близко к дедлайну", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  overdue: { label: "Просрочено", cls: "bg-red-50 text-red-700 border-red-200" },
};
const STATUS_DOT: Record<TaskStatus, string> = {
  on_time: "bg-emerald-500",
  near_deadline: "bg-amber-400",
  overdue: "bg-red-500",
};
const TYPE_BADGE = {
  quick: "bg-violet-50 text-violet-700 border-violet-200",
  project: "bg-blue-50 text-blue-700 border-blue-200",
};
const TYPE_LABEL = { quick: "Быстрая", project: "Проектная" };

function initials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
      {children}
    </p>
  );
}

export default function TaskDetailPanel({ task, onClose, onUpdate }: Props) {
  const [commentText, setCommentText] = useState("");

  const currentStage = task.stages[task.currentStageIndex];
  const isLastStage = task.currentStageIndex === task.stages.length - 1;

  const advanceStage = () => {
    if (isLastStage) return;
    const nowStr = new Date().toLocaleDateString("ru-RU", {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    });
    const nextIndex = task.currentStageIndex + 1;
    const nextStage = task.stages[nextIndex];

    const updatedTask: Task = {
      ...task,
      stages: task.stages.map((s, i) => {
        if (i === task.currentStageIndex) return { ...s, status: "done" };
        if (i === nextIndex) return { ...s, status: "active" };
        return s;
      }),
      currentStageIndex: nextIndex,
      responsible: nextStage.responsible,
      activity: [
        {
          id: Date.now(),
          author: "Вы",
          text: `перешли к этапу «${nextStage.name}»`,
          timestamp: nowStr,
        },
        ...task.activity,
      ],
    };
    onUpdate(updatedTask);
  };

  const addComment = () => {
    if (!commentText.trim()) return;
    const nowStr = new Date().toLocaleDateString("ru-RU", {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    });
    const updatedTask: Task = {
      ...task,
      comments: [
        ...task.comments,
        {
          id: Date.now(),
          author: "Вы",
          role: "Заказчик",
          initials: "ВЫ",
          text: commentText.trim(),
          timestamp: nowStr,
        },
      ],
      activity: [
        { id: Date.now() + 1, author: "Вы", text: "оставили комментарий", timestamp: nowStr },
        ...task.activity,
      ],
    };
    onUpdate(updatedTask);
    setCommentText("");
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 z-40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 h-full w-[560px] bg-white shadow-2xl z-50 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${TYPE_BADGE[task.type]}`}>
                  {TYPE_LABEL[task.type]}
                </span>
                {task.isUrgent && (
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border bg-red-50 text-red-700 border-red-200">
                    Срочно
                  </span>
                )}
                <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border flex items-center gap-1.5 ${STATUS_BADGE[task.taskStatus].cls}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[task.taskStatus]} inline-block`} />
                  {STATUS_BADGE[task.taskStatus].label}
                </span>
              </div>
              <h2 className="text-base font-semibold text-gray-900 leading-snug">{task.title}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Создан {task.createdAt} · Заказчик: {task.client}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors shrink-0"
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-5 flex flex-col gap-6">

            {/* Stage progress */}
            <div>
              <SectionTitle>Прогресс задачи</SectionTitle>
              <div className="flex flex-col">
                {task.stages.map((stage, i) => {
                  const isActive = stage.status === "active";
                  const isDone = stage.status === "done";
                  const isLast = i === task.stages.length - 1;
                  return (
                    <div key={stage.name} className="flex gap-3">
                      {/* Timeline */}
                      <div className="flex flex-col items-center w-5 shrink-0">
                        <div className={`w-2.5 h-2.5 rounded-full mt-0.5 shrink-0 ${
                          isDone ? "bg-gray-800" : isActive ? "bg-blue-600 ring-4 ring-blue-100" : "bg-gray-200"
                        }`} />
                        {!isLast && <div className={`w-px flex-1 my-1 ${isDone ? "bg-gray-800" : "bg-gray-200"}`} />}
                      </div>
                      {/* Content */}
                      <div className={`pb-4 flex-1 ${isLast ? "pb-0" : ""}`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-medium ${
                            isActive ? "text-blue-700" : isDone ? "text-gray-500" : "text-gray-300"
                          }`}>
                            {stage.name}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className={`text-[11px] ${
                              isActive ? "text-blue-500" : isDone ? "text-gray-400" : "text-gray-300"
                            }`}>
                              {stage.responsible}
                            </span>
                            {isDone && (
                              <span className="text-[11px] text-emerald-600 font-medium">✓</span>
                            )}
                            {isActive && (
                              <span className="text-[11px] text-blue-600 font-medium bg-blue-50 px-1.5 py-0.5 rounded">
                                В работе
                              </span>
                            )}
                          </div>
                        </div>
                        {task.taskStatus === "overdue" && isActive && (
                          <p className="text-[11px] text-red-500 mt-0.5">Просрочено — {stage.responsible}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Advance button */}
              <div className="mt-4">
                {!isLastStage ? (
                  <button
                    onClick={advanceStage}
                    className="w-full py-2.5 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Перейти к следующему этапу: {task.stages[task.currentStageIndex + 1]?.name} →
                  </button>
                ) : currentStage.status === "active" ? (
                  <button
                    onClick={advanceStage}
                    className="w-full py-2.5 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Завершить задачу ✓
                  </button>
                ) : (
                  <div className="w-full py-2.5 text-sm font-medium text-center text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg">
                    Задача завершена ✓
                  </div>
                )}
              </div>
            </div>

            {/* Brief details */}
            <div>
              <SectionTitle>О задаче</SectionTitle>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Описание</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{task.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Дедлайн</p>
                    <p className={`text-sm font-medium ${
                      task.taskStatus === "overdue" ? "text-red-600" :
                      task.taskStatus === "near_deadline" ? "text-amber-600" : "text-gray-800"
                    }`}>{task.deadlineDisplay}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Кому сдать</p>
                    <p className="text-sm text-gray-800">{task.deliverTo || "—"}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contacts */}
            <div>
              <SectionTitle>Контакты</SectionTitle>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-start gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
                  <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-semibold text-gray-600 shrink-0">
                    {initials(task.primaryContact || task.client)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Основной контакт</p>
                    <p className="text-sm text-gray-800">{task.primaryContact || task.client}</p>
                  </div>
                </div>
                {task.secondaryContact && (
                  <div className="flex items-start gap-3 bg-gray-50 rounded-lg px-3 py-2.5">
                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-semibold text-gray-500 shrink-0">
                      {initials(task.secondaryContact)}
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">Дополнительный контакт</p>
                      <p className="text-sm text-gray-800">{task.secondaryContact}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* References */}
            {task.references.length > 0 && (
              <div>
                <SectionTitle>Референсы</SectionTitle>
                <div className="flex flex-col gap-1.5">
                  {task.references.map((ref, i) => (
                    <a
                      key={i}
                      href={ref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-600 hover:underline truncate"
                    >
                      {ref}
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Activity */}
            <div>
              <SectionTitle>Активность</SectionTitle>
              <div className="flex flex-col gap-2">
                {task.activity.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[9px] font-bold text-gray-500 shrink-0 mt-0.5">
                      {initials(entry.author)}
                    </div>
                    <div>
                      <p className="text-xs text-gray-700">
                        <span className="font-medium">{entry.author}</span> {entry.text}
                      </p>
                      <p className="text-[11px] text-gray-400">{entry.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div>
              <SectionTitle>Комментарии</SectionTitle>
              {task.comments.length > 0 && (
                <div className="flex flex-col gap-3 mb-4">
                  {task.comments.map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-gray-900 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
                        {c.initials}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <p className="text-xs font-semibold text-gray-800">{c.author}</p>
                          <p className="text-[11px] text-gray-400">{c.role}</p>
                          <p className="text-[11px] text-gray-400 ml-auto">{c.timestamp}</p>
                        </div>
                        <p className="text-sm text-gray-700 mt-1 leading-relaxed">{c.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) addComment();
                  }}
                  placeholder="Написать комментарий... (Ctrl+Enter для отправки)"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                />
                <button
                  onClick={addComment}
                  disabled={!commentText.trim()}
                  className="px-3 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all self-end"
                >
                  →
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
