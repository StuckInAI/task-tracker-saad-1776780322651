'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import { Plus, Check, Trash2, AlertCircle, Clock, X, Loader2, LogOut, User as UserIcon, LayoutTemplate } from 'lucide-react';

type Priority = 'low' | 'medium' | 'high';

type Todo = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: string;
  created_at: string;
  user_id: string;
};

const priorityConfig: Record<Priority, { label: string; color: string; bg: string; border: string }> = {
  low: {
    label: 'Low',
    color: 'text-emerald-400',
    bg: 'bg-emerald-400/10',
    border: 'border-emerald-400/30',
  },
  medium: {
    label: 'Medium',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-400/30',
  },
  high: {
    label: 'High',
    color: 'text-rose-400',
    bg: 'bg-rose-400/10',
    border: 'border-rose-400/30',
  },
};

function getPriorityConfig(priority: string) {
  if (priority === 'low' || priority === 'medium' || priority === 'high') {
    return priorityConfig[priority];
  }
  return priorityConfig['medium'];
}

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        window.location.href = '/login';
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      fetchTodos();
    } else if (!authLoading && !user) {
      window.location.href = '/login';
    }
  }, [authLoading, user]);

  async function fetchTodos() {
    if (!supabase) {
      setError('Supabase is not configured.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });

    if (err) {
      setError(err.message);
    } else {
      setTodos(data || []);
    }
    setLoading(false);
  }

  async function addTodo() {
    if (!supabase || !user) return;
    if (!newTitle.trim()) return;
    setSubmitting(true);
    const { error: err } = await supabase.from('todos').insert([
      {
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        completed: false,
        priority: newPriority,
        user_id: user.id,
      },
    ]);
    if (err) {
      setError(err.message);
    } else {
      setNewTitle('');
      setNewDescription('');
      setNewPriority('medium');
      setShowForm(false);
      await fetchTodos();
    }
    setSubmitting(false);
  }

  async function toggleTodo(id: string, completed: boolean) {
    if (!supabase) return;
    const { error: err } = await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id);
    if (err) {
      setError(err.message);
    } else {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
      );
    }
  }

  async function deleteTodo(id: string) {
    if (!supabase) return;
    const { error: err } = await supabase.from('todos').delete().eq('id', id);
    if (err) {
      setError(err.message);
    } else {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  const filteredTodos = todos.filter((t) => {
    const statusMatch =
      filter === 'all' ||
      (filter === 'active' && !t.completed) ||
      (filter === 'completed' && t.completed);
    const priorityMatch = priorityFilter === 'all' || t.priority === priorityFilter;
    return statusMatch && priorityMatch;
  });

  const totalCount = todos.length;
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.filter((t) => !t.completed).length;
  const progressPct = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </main>
    );
  }

  return (
    <main className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight">My Todos</h1>
            <p className="text-slate-400 text-sm mt-0.5">Stay organised. Get things done.</p>
          </div>
          {user && (
            <div className="flex items-center gap-3">
              <a
                href="/portfolio"
                className="flex items-center gap-1.5 bg-white/5 hover:bg-purple-500/10 border border-white/10 hover:border-purple-500/30 text-slate-400 hover:text-purple-400 rounded-xl px-3 py-2 text-xs font-medium transition-all"
              >
                <LayoutTemplate className="w-4 h-4" />
                Portfolio
              </a>
              <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    alt="avatar"
                    className="w-6 h-6 rounded-full"
                  />
                ) : (
                  <UserIcon className="w-4 h-4 text-slate-400" />
                )}
                <span className="text-slate-300 text-xs max-w-[120px] truncate">
                  {user.user_metadata?.full_name || user.email}
                </span>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign out"
                className="flex items-center gap-1.5 bg-white/5 hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-xl px-3 py-2 text-xs font-medium transition-all"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Total', value: totalCount, color: 'text-blue-400' },
            { label: 'Active', value: activeCount, color: 'text-amber-400' },
            { label: 'Done', value: completedCount, color: 'text-emerald-400' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/5 border border-white/10 rounded-xl p-4 text-center backdrop-blur-sm"
            >
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {totalCount > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mb-4 flex items-start gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl p-4 text-rose-300 text-sm">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add Todo Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="w-full mb-4 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-colors duration-200 shadow-lg shadow-blue-900/30"
          >
            <Plus className="w-5 h-5" />
            Add New Todo
          </button>
        )}

        {/* Add Todo Form */}
        {showForm && (
          <div className="mb-4 bg-white/5 border border-white/10 rounded-xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold">New Todo</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="What needs to be done?"
                value={newTitle}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTitle(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter') addTodo();
                }}
                className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
              <textarea
                placeholder="Description (optional)"
                value={newDescription}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setNewDescription(e.target.value)
                }
                rows={2}
                className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 transition-colors resize-none"
              />
              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-xs">Priority:</span>
                {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                  const cfg = priorityConfig[p];
                  return (
                    <button
                      key={p}
                      onClick={() => setNewPriority(p)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                        newPriority === p
                          ? `${cfg.bg} ${cfg.color} ${cfg.border}`
                          : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {cfg.label}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={addTodo}
                disabled={submitting || !newTitle.trim()}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 text-sm flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {submitting ? 'Adding...' : 'Add Todo'}
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="flex bg-white/5 border border-white/10 rounded-lg p-1 gap-1">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-all ${
                  filter === f
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="flex bg-white/5 border border-white/10 rounded-lg p-1 gap-1">
            <button
              onClick={() => setPriorityFilter('all')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                priorityFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Priority
            </button>
            {(['low', 'medium', 'high'] as Priority[]).map((p) => {
              const cfg = priorityConfig[p];
              return (
                <button
                  key={p}
                  onClick={() => setPriorityFilter(p)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    priorityFilter === p
                      ? `${cfg.bg} ${cfg.color}`
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Todo List */}
        <div className="space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-slate-500 text-4xl mb-3">📋</div>
              <p className="text-slate-400 text-sm">
                {todos.length === 0 ? 'No todos yet. Add one above!' : 'No todos match your filters.'}
              </p>
            </div>
          ) : (
            filteredTodos.map((todo) => {
              const cfg = getPriorityConfig(todo.priority);
              return (
                <div
                  key={todo.id}
                  className={`group flex items-start gap-3 bg-white/5 border border-white/10 rounded-xl p-4 transition-all duration-200 hover:bg-white/8 hover:border-white/20 ${
                    todo.completed ? 'opacity-60' : ''
                  }`}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleTodo(todo.id, todo.completed)}
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-200 ${
                      todo.completed
                        ? 'bg-emerald-500 border-emerald-500'
                        : 'border-slate-500 hover:border-blue-400'
                    }`}
                  >
                    {todo.completed && <Check className="w-3 h-3 text-white" />}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          todo.completed ? 'line-through text-slate-500' : 'text-white'
                        }`}
                      >
                        {todo.title}
                      </p>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                            cfg.bg
                          } ${cfg.color} ${cfg.border}`}
                        >
                          {cfg.label}
                        </span>
                        <button
                          onClick={() => deleteTodo(todo.id)}
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {todo.description && (
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{todo.description}</p>
                    )}
                    <div className="flex items-center gap-1 mt-1.5">
                      <Clock className="w-3 h-3 text-slate-600" />
                      <span className="text-xs text-slate-600">
                        {new Date(todo.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {todos.length > 0 && (
          <div className="mt-6 flex items-center justify-between">
            <span className="text-slate-500 text-xs">
              {activeCount} item{activeCount !== 1 ? 's' : ''} left
            </span>
            {completedCount > 0 && (
              <button
                onClick={async () => {
                  if (!supabase) return;
                  const completedIds = todos.filter((t) => t.completed).map((t) => t.id);
                  const { error: err } = await supabase
                    .from('todos')
                    .delete()
                    .in('id', completedIds);
                  if (!err) {
                    setTodos((prev) => prev.filter((t) => !t.completed));
                  }
                }}
                className="text-xs text-slate-500 hover:text-rose-400 transition-colors"
              >
                Clear completed ({completedCount})
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
