"use client";

import { useState } from "react";
import { TaskType, Task, Stage } from "../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: Omit<Task, "id">) => void;
}

interface FormData {
  title: string;
  description: string;
  type: TaskType | "";
  newReference: string;
  references: string[];
  deliverTo: string;
  primaryContact: string;
  secondaryContact: string;
  deadline: string;
  urgencyReason: string;
}

const STEPS = ["Задача", "Тип", "Материалы", "Контакты", "Срок"];

const STAGE_RESPONSIBLE: Record<string, string> = {
  "Бриф получен": "Дизайнер",
  "Референсы": "Дизайнер",
  "Концепт": "Дизайнер",
  "Правки": "Заказчик",
  "Согласование": "Заказчик",
  "Сдача": "Дизайнер",
};

function addWorkingDays(from: Date, days: number): Date {
  const result = new Date(from);
  let added = 0;
  while (added < days) {
    result.setDate(result.getDate() + 1);
    const d = result.getDay();
    if (d !== 0 && d !== 6) added++;
  }
  return result;
}

function formatDateRu(iso: string): string {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

function toISO(date: Date): string {
  return date.toISOString().split("T")[0];
}

const INITIAL_FORM: FormData = {
  title: "",
  description: "",
  type: "",
  newReference: "",
  references: [],
  deliverTo: "",
  primaryContact: "",
  secondaryContact: "",
  deadline: "",
  urgencyReason: "",
};

export default function CreateBriefPanel({ isOpen, onClose, onSubmit }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [files, setFiles] = useState<string[]>([]);
  const [deadlineWarning, setDeadlineWarning] = useState(false);
  const [recommendedISO, setRecommendedISO] = useState("");

  const set = (patch: Partial<FormData>) => setForm((f) => ({ ...f, ...patch }));

  const reset = () => {
    setStep(1);
    setForm(INITIAL_FORM);
    setFiles([]);
    setDeadlineWarning(false);
    setRecommendedISO("");
  };

  const handleClose = () => { reset(); onClose(); };

  const canAdvance = (): boolean => {
    if (step === 1) return form.title.trim().length > 0 && form.description.trim().length >= 50;
    if (step === 2) return form.type !== "";
    if (step === 3) return true;
    if (step === 4)
      return form.deliverTo.trim().length > 0 &&
        form.primaryContact.trim().length > 0 &&
        form.secondaryContact.trim().length > 0;
    if (step === 5)
      return form.deadline !== "" &&
        (!deadlineWarning || form.urgencyReason.trim().length >= 20);
    return false;
  };

  const handleDeadlineChange = (value: string) => {
    set({ deadline: value, urgencyReason: "" });
    setDeadlineWarning(false);
    if (!value || !form.type) return;
    const selected = new Date(value + "T12:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const minDays = form.type === "quick" ? 2 : 5;
    const minDate = addWorkingDays(today, minDays);
    if (selected < minDate) {
      setDeadlineWarning(true);
      setRecommendedISO(toISO(minDate));
    }
  };

  const applyRecommended = () => {
    set({ deadline: recommendedISO, urgencyReason: "" });
    setDeadlineWarning(false);
  };

  const addReference = () => {
    if (!form.newReference.trim()) return;
    set({ references: [...form.references, form.newReference.trim()], newReference: "" });
  };

  const removeRef = (i: number) =>
    set({ references: form.references.filter((_, j) => j !== i) });

  const handleSubmit = () => {
    if (!form.type) return;
    const stageNames =
      form.type === "quick"
        ? ["Бриф получен", "Правки", "Согласование", "Сдача"]
        : ["Бриф получен", "Референсы", "Концепт", "Правки", "Согласование", "Сдача"];

    const stages: Stage[] = stageNames.map((name, i) => ({
      name,
      status: i === 0 ? "active" : "pending",
      responsible: STAGE_RESPONSIBLE[name],
    }));

    const deadlineDate = new Date(form.deadline + "T12:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysLeft = (deadlineDate.getTime() - today.getTime()) / 86400000;

    const nowStr = new Date().toLocaleDateString("ru-RU", {
      day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
    });

    const newTask: Omit<Task, "id"> = {
      title: form.title,
      description: form.description,
      type: form.type as TaskType,
      stages,
      currentStageIndex: 0,
      responsible: form.primaryContact,
      responsibleRole: "Дизайнер",
      deadlineDisplay: formatDateRu(form.deadline),
      deadlineISO: form.deadline,
      taskStatus: daysLeft < 0 ? "overdue" : daysLeft < 2 ? "near_deadline" : "on_time",
      isUrgent: deadlineWarning,
      client: form.primaryContact,
      deliverTo: form.deliverTo,
      primaryContact: form.primaryContact,
      secondaryContact: form.secondaryContact,
      references: form.references,
      urgencyReason: form.urgencyReason || undefined,
      activity: [{ id: 1, author: form.primaryContact, text: "создал(а) бриф", timestamp: nowStr }],
      comments: [],
      createdAt: new Date().toLocaleDateString("ru-RU"),
    };

    onSubmit(newTask);
    reset();
    onClose();
  };

  return (
    <div
      className={`fixed right-0 top-0 h-full w-[480px] bg-white border-l border-gray-200 shadow-2xl z-30 flex flex-col transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 shrink-0">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Новый бриф</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Шаг {step} из 5 — {STEPS[step - 1]}
          </p>
        </div>
        <button onClick={handleClose} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Progress bar */}
      <div className="px-6 pt-4 pb-2 shrink-0">
        <div className="flex gap-1">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i + 1 <= step ? "bg-gray-900" : "bg-gray-200"}`} />
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-4">

        {/* Step 1 */}
        {step === 1 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Название задачи <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={form.title}
                onChange={(e) => set({ title: e.target.value })}
                placeholder="Кратко опишите задачу"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
              <p className="text-[11px] text-gray-400 mt-1 text-right">{form.title.length}/80</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Подробное описание <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={5}
                value={form.description}
                onChange={(e) => set({ description: e.target.value })}
                placeholder="Опишите задачу подробно: что нужно сделать, какой результат ожидается, есть ли особые требования..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
              />
              <div className="flex justify-between mt-1">
                {form.description.length > 0 && form.description.length < 50 && (
                  <p className="text-[11px] text-amber-500">Минимум 50 символов (ещё {50 - form.description.length})</p>
                )}
                <p className="text-[11px] text-gray-400 ml-auto">{form.description.length} симв.</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="flex flex-col gap-4">
            <p className="text-sm font-medium text-gray-700">Выберите тип задачи</p>
            {[
              {
                value: "quick" as TaskType,
                label: "Быстрая задача",
                timing: "1–3 рабочих дня",
                examples: "Правки текста, замена изображений, корректировка цвета, мелкие изменения",
                activeClass: "border-violet-500 bg-violet-50",
                badgeClass: "bg-violet-100 text-violet-700",
              },
              {
                value: "project" as TaskType,
                label: "Проектная задача",
                timing: "3–14+ рабочих дней",
                examples: "Новый дизайн, рекламная кампания, мерч, коллаборация, брендинг",
                activeClass: "border-blue-500 bg-blue-50",
                badgeClass: "bg-blue-100 text-blue-700",
              },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => set({ type: opt.value })}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  form.type === opt.value ? opt.activeClass : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-900">{opt.label}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${opt.badgeClass}`}>
                    {opt.timing}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{opt.examples}</p>
              </button>
            ))}
          </div>
        )}

        {/* Step 3 */}
        {step === 3 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Файлы-помощники <span className="text-gray-400 font-normal">(необязательно)</span>
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-6 cursor-pointer hover:border-gray-300 hover:bg-gray-50 transition-colors">
                <svg className="w-7 h-7 text-gray-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm text-gray-500 text-center">
                  Перетащите файлы или <span className="font-medium text-gray-900">выберите</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">PNG, JPG, PDF, AI, PSD, ZIP — до 50 МБ</p>
                <input
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.pdf,.ai,.psd,.zip"
                  className="hidden"
                  onChange={(e) => {
                    const names = Array.from(e.target.files ?? []).map((f) => f.name);
                    setFiles((prev) => [...prev, ...names].slice(0, 10));
                  }}
                />
              </label>
              {files.length > 0 && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {files.map((name, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                      <span className="text-xs text-gray-700 truncate mr-2">{name}</span>
                      <button onClick={() => setFiles((p) => p.filter((_, j) => j !== i))} className="text-gray-400 hover:text-gray-600 shrink-0">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Ссылки-референсы <span className="text-gray-400 font-normal">(рекомендуется)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.newReference}
                  onChange={(e) => set({ newReference: e.target.value })}
                  onKeyDown={(e) => e.key === "Enter" && addReference()}
                  placeholder="https://..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
                <button
                  onClick={addReference}
                  className="px-3 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 transition-colors whitespace-nowrap"
                >
                  + Добавить
                </button>
              </div>
              {form.references.length > 0 && (
                <div className="mt-2 flex flex-col gap-1.5">
                  {form.references.map((ref, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                      <span className="text-xs text-blue-600 truncate mr-2">{ref}</span>
                      <button onClick={() => removeRef(i)} className="text-gray-400 hover:text-gray-600 shrink-0">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4 */}
        {step === 4 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Кому сдавать финальный файл <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.deliverTo}
                onChange={(e) => set({ deliverTo: e.target.value })}
                placeholder="Имя или email получателя"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Основной контакт <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.primaryContact}
                onChange={(e) => set({ primaryContact: e.target.value })}
                placeholder="Ваше имя или email"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Дополнительный контакт <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.secondaryContact}
                onChange={(e) => set({ secondaryContact: e.target.value })}
                placeholder="Имя + телефон или email"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Используется если основной контакт недоступен
              </p>
            </div>
          </div>
        )}

        {/* Step 5 */}
        {step === 5 && (
          <div className="flex flex-col gap-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Желаемый срок сдачи <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.deadline}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => handleDeadlineChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
              />
            </div>

            {deadlineWarning && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <div className="flex gap-2.5 mb-3">
                  <span className="text-base shrink-0">⚠️</span>
                  <div>
                    <p className="text-sm font-semibold text-amber-800">Срок слишком короткий</p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      Для {form.type === "quick" ? "быстрой" : "проектной"} задачи требуется минимум{" "}
                      {form.type === "quick" ? "2 рабочих дня" : "5 рабочих дней"}.
                      Рекомендуемый срок:{" "}
                      <strong>{recommendedISO ? formatDateRu(recommendedISO) : ""}</strong>
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={applyRecommended}
                    className="flex-1 py-2 text-xs font-medium bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors"
                  >
                    Использовать рекомендованный срок
                  </button>
                  <button
                    onClick={() => setDeadlineWarning(false)}
                    className="flex-1 py-2 text-xs font-medium border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors"
                  >
                    Оставить свой срок
                  </button>
                </div>
              </div>
            )}

            {deadlineWarning && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Причина срочности <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={form.urgencyReason}
                  onChange={(e) => set({ urgencyReason: e.target.value })}
                  placeholder="Объясните, почему задача требует такого срока..."
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent resize-none"
                />
                {form.urgencyReason.length > 0 && form.urgencyReason.length < 20 && (
                  <p className="text-[11px] text-amber-500 mt-1">
                    Минимум 20 символов (ещё {20 - form.urgencyReason.length})
                  </p>
                )}
              </div>
            )}

            {form.type && form.deadline && !deadlineWarning && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-gray-600 mb-3">Этапы работы</p>
                <div className="flex flex-col gap-2">
                  {(form.type === "quick"
                    ? ["Бриф получен", "Правки", "Согласование", "Сдача"]
                    : ["Бриф получен", "Референсы", "Концепт", "Правки", "Согласование", "Сдача"]
                  ).map((name, i) => (
                    <div key={name} className="flex items-center gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-semibold text-gray-500 shrink-0">
                        {i + 1}
                      </div>
                      <span className="text-xs text-gray-700">{name}</span>
                      <span className="text-[10px] text-gray-400 ml-auto">{STAGE_RESPONSIBLE[name]}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-6 py-4 flex justify-between shrink-0">
        {step > 1 ? (
          <button
            onClick={() => setStep((s) => s - 1)}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            ← Назад
          </button>
        ) : (
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Отмена
          </button>
        )}
        {step < 5 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canAdvance()}
            className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Далее →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!canAdvance()}
            className="px-4 py-2 text-sm font-medium bg-gray-900 text-white rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            Создать бриф
          </button>
        )}
      </div>
    </div>
  );
}
