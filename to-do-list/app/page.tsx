// src/app/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useUser, SignedIn, SignedOut, SignIn } from "@clerk/nextjs";
import { Todo } from "@/types";
import TodoForm from "@/components/TodoForm";
import TodoFilter from "@/components/TodoFilter";
import TodoList from "@/components/TodoList";


function TodoApp() {
  const { user } = useUser();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] =
    useState<"all" | "done" | "pending">("all");
  const [sortBy, setSortBy] =
    useState<"created" | "deadline" | "status">("created");

  useEffect(() => {
    if (user?.id) {
      const saved = localStorage.getItem(`todo_app_${user.id}`);
      if (saved) setTodos(JSON.parse(saved));
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.id) {
      localStorage.setItem(`todo_app_${user.id}`, JSON.stringify(todos));
    }
  }, [todos, user?.id]);

  const handleAddTodo = (text: string, deadline: string) => {
    if (!user?.id) return;

    setTodos(prev => [
      {
        id: crypto.randomUUID(),
        text,
        deadline,
        status: "pending",
        finishedTime: null,
        createdAt: Date.now(),
        userId: user.id,
      },
      ...prev,
    ]);
  };

  const toggleStatus = (id: string) => {
    setTodos(todos.map(t => {
      if (t.id !== id) return t;
      const done = t.status === "pending";
      return {
        ...t,
        status: done ? "done" : "pending",
        finishedTime: done ? new Date().toISOString() : null,
      };
    }));
  };

  const deleteTodo = (id: string) => {
    if (confirm("Bạn có chắc muốn xóa công việc này?")) {
      setTodos(todos.filter(t => t.id !== id));
    }
  };

  const filteredTodos = todos
    .filter(t =>
      t.text.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (filterStatus === "all" || t.status === filterStatus)
    )
    .sort((a, b) => {
      if (sortBy === "deadline") return a.deadline.localeCompare(b.deadline);
      if (sortBy === "status") return a.status.localeCompare(b.status);
      return b.createdAt - a.createdAt;
    });

  const pendingCount = todos.filter(t => t.status === "pending").length;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* HEADER */}
      <header className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h1 className="text-3xl font-extrabold text-slate-900 mb-1">
          Xin chào, {user?.firstName} 👋
        </h1>
        <p className="text-slate-500">
          Bạn còn{" "}
          <span className="font-semibold text-blue-600">
            {pendingCount}
          </span>{" "}
          công việc cần hoàn thành
        </p>
      </header>

      {/* ADD TODO */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-4">
          ➕ Thêm công việc mới
        </h2>
        <TodoForm onAdd={handleAddTodo} />
      </section>

      {/* FILTER */}
      <section className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <TodoFilter
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />
      </section>

      {/* LIST */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <TodoList
          todos={filteredTodos}
          onToggle={toggleStatus}
          onDelete={deleteTodo}
        />
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SignedOut>
        <div className="min-h-[80vh] flex items-center justify-center px-4">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-10 text-center max-w-md w-full">
            <div className="text-5xl mb-6">📝</div>
            <h2 className="text-3xl font-extrabold mb-3 text-slate-900">
              Task Master
            </h2>
            <p className="text-slate-500 mb-8 leading-relaxed">
              Quản lý công việc đơn giản, tập trung và hiệu quả.
            </p>
            <SignIn routing="hash" />
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <TodoApp />
      </SignedIn>
    </>
  );
}
