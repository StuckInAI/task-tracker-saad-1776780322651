'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';
import {
  Loader2,
  LogOut,
  User as UserIcon,
  Mail,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Briefcase,
  GraduationCap,
  Code2,
  Edit3,
  Check,
  X,
  Plus,
  Trash2,
  CheckSquare,
  ExternalLink,
} from 'lucide-react';

type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  provider: string | null;
};

type PortfolioData = {
  headline: string;
  bio: string;
  location: string;
  website: string;
  github: string;
  linkedin: string;
  twitter: string;
  skills: string[];
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
};

type ExperienceItem = {
  id: string;
  title: string;
  company: string;
  period: string;
  description: string;
};

type EducationItem = {
  id: string;
  degree: string;
  school: string;
  period: string;
  description: string;
};

type ProjectItem = {
  id: string;
  name: string;
  description: string;
  tech: string;
  url: string;
};

const defaultPortfolio: PortfolioData = {
  headline: 'Full-Stack Developer',
  bio: 'Passionate developer who loves building beautiful, functional products. I enjoy working with modern web technologies and turning ideas into reality.',
  location: 'San Francisco, CA',
  website: '',
  github: '',
  linkedin: '',
  twitter: '',
  skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Supabase'],
  experience: [
    {
      id: '1',
      title: 'Senior Frontend Developer',
      company: 'Acme Corp',
      period: '2022 – Present',
      description: 'Lead frontend development for a SaaS platform serving 50k+ users.',
    },
  ],
  education: [
    {
      id: '1',
      degree: 'B.Sc. Computer Science',
      school: 'State University',
      period: '2016 – 2020',
      description: 'Focused on software engineering and distributed systems.',
    },
  ],
  projects: [
    {
      id: '1',
      name: 'Todo App',
      description: 'A beautiful full-stack todo app with auth, priorities and real-time sync.',
      tech: 'Next.js, Supabase, Tailwind CSS',
      url: '',
    },
  ],
};

function uid() {
  return Math.random().toString(36).slice(2);
}

// ─── Inline editable field ────────────────────────────────────────────────────
function EditableField({
  value,
  onSave,
  placeholder,
  multiline = false,
  className = '',
}: {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function save() {
    onSave(draft);
    setEditing(false);
  }

  function cancel() {
    setDraft(value);
    setEditing(false);
  }

  if (!editing) {
    return (
      <span
        className={`group/field relative cursor-pointer ${className}`}
        onClick={() => { setDraft(value); setEditing(true); }}
      >
        {value || <span className="text-slate-500 italic">{placeholder}</span>}
        <Edit3 className="inline-block ml-1.5 w-3 h-3 text-slate-500 opacity-0 group-hover/field:opacity-100 transition-opacity" />
      </span>
    );
  }

  return (
    <span className="inline-flex items-start gap-1.5">
      {multiline ? (
        <textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          className={`bg-white/10 border border-blue-500/50 rounded-lg px-2 py-1 text-sm focus:outline-none resize-none ${className}`}
        />
      ) : (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel(); }}
          className={`bg-white/10 border border-blue-500/50 rounded-lg px-2 py-1 text-sm focus:outline-none ${className}`}
        />
      )}
      <button onClick={save} className="text-emerald-400 hover:text-emerald-300 mt-0.5"><Check className="w-4 h-4" /></button>
      <button onClick={cancel} className="text-slate-400 hover:text-white mt-0.5"><X className="w-4 h-4" /></button>
    </span>
  );
}

export default function PortfolioPage() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [portfolio, setPortfolio] = useState<PortfolioData>(defaultPortfolio);
  const [newSkill, setNewSkill] = useState('');
  const [saved, setSaved] = useState(false);

  // Load from localStorage per user
  useEffect(() => {
    if (!supabase) { setAuthLoading(false); return; }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    // Load profile from Supabase profiles table
    if (supabase) {
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) setProfile(data as Profile);
        else {
          setProfile({
            id: user.id,
            email: user.email ?? null,
            full_name: user.user_metadata?.full_name ?? null,
            avatar_url: user.user_metadata?.avatar_url ?? null,
            provider: null,
          });
        }
      });
    }
    // Load portfolio from localStorage
    const stored = localStorage.getItem(`portfolio_${user.id}`);
    if (stored) {
      try { setPortfolio(JSON.parse(stored)); } catch {}
    }
  }, [user]);

  function update(partial: Partial<PortfolioData>) {
    setPortfolio((prev) => ({ ...prev, ...partial }));
  }

  function savePortfolio() {
    if (!user) return;
    localStorage.setItem(`portfolio_${user.id}`, JSON.stringify(portfolio));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSignOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
    window.location.href = '/login';
  }

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
      </main>
    );
  }

  if (!user) {
    if (typeof window !== 'undefined') window.location.href = '/login';
    return null;
  }

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email || 'Your Name';
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url;

  return (
    <main className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* ── Top Nav ── */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-blue-400" />
            <a href="/" className="text-slate-400 hover:text-white text-sm transition-colors">← Back to Todos</a>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={savePortfolio}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                saved
                  ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-400'
                  : 'bg-blue-600 hover:bg-blue-500 text-white'
              }`}
            >
              {saved ? <><Check className="w-4 h-4" /> Saved!</> : <><Edit3 className="w-4 h-4" /> Save Portfolio</>}
            </button>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 bg-white/5 hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 rounded-xl px-3 py-2 text-xs font-medium transition-all"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>

        {/* ── Hero Card ── */}
        <div className="relative bg-gradient-to-br from-blue-600/20 via-purple-600/10 to-slate-900/50 border border-white/10 rounded-2xl p-8 backdrop-blur-sm overflow-hidden">
          {/* Background glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-purple-600/5 pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-24 h-24 rounded-2xl object-cover border-2 border-white/20 shadow-xl" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center border-2 border-white/20 shadow-xl">
                  <UserIcon className="w-10 h-10 text-white" />
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-slate-900" />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl font-bold text-white mb-1">{displayName}</h1>
              <p className="text-blue-400 font-medium mb-2">
                <EditableField
                  value={portfolio.headline}
                  onSave={(v) => update({ headline: v })}
                  placeholder="Your headline"
                  className="text-blue-400"
                />
              </p>
              <p className="text-slate-400 text-sm mb-3 leading-relaxed">
                <EditableField
                  value={portfolio.bio}
                  onSave={(v) => update({ bio: v })}
                  placeholder="Write a short bio…"
                  multiline
                  className="text-slate-400 w-full"
                />
              </p>
              {/* Location + social */}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-slate-400">
                  <Globe className="w-3.5 h-3.5" />
                  <EditableField
                    value={portfolio.location}
                    onSave={(v) => update({ location: v })}
                    placeholder="Location"
                    className="text-slate-400"
                  />
                </span>
                {user.email && (
                  <a href={`mailto:${user.email}`} className="flex items-center gap-1 text-slate-400 hover:text-blue-400 transition-colors">
                    <Mail className="w-3.5 h-3.5" />
                    <span>{user.email}</span>
                  </a>
                )}
                {portfolio.github && (
                  <a href={`https://github.com/${portfolio.github}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors">
                    <Github className="w-3.5 h-3.5" />
                    <span>{portfolio.github}</span>
                  </a>
                )}
                {portfolio.linkedin && (
                  <a href={`https://linkedin.com/in/${portfolio.linkedin}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-slate-400 hover:text-blue-400 transition-colors">
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>{portfolio.linkedin}</span>
                  </a>
                )}
                {portfolio.twitter && (
                  <a href={`https://twitter.com/${portfolio.twitter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-slate-400 hover:text-sky-400 transition-colors">
                    <Twitter className="w-3.5 h-3.5" />
                    <span>@{portfolio.twitter}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Social Links Edit Row ── */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
          <h2 className="text-white font-semibold text-sm mb-4 flex items-center gap-2"><Globe className="w-4 h-4 text-blue-400" />Social & Links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {([
              { icon: Github, label: 'GitHub username', field: 'github' as const },
              { icon: Linkedin, label: 'LinkedIn username', field: 'linkedin' as const },
              { icon: Twitter, label: 'Twitter handle', field: 'twitter' as const },
              { icon: Globe, label: 'Website URL', field: 'website' as const },
            ] as const).map(({ icon: Icon, label, field }) => (
              <div key={field} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <Icon className="w-4 h-4 text-slate-400 shrink-0" />
                <EditableField
                  value={portfolio[field]}
                  onSave={(v) => update({ [field]: v })}
                  placeholder={label}
                  className="text-slate-300 text-sm flex-1"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left Column ── */}
          <div className="space-y-6">
            {/* Skills */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
              <h2 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-purple-400" />Skills
              </h2>
              <div className="flex flex-wrap gap-2 mb-3">
                {portfolio.skills.map((skill) => (
                  <span
                    key={skill}
                    className="group/skill flex items-center gap-1 bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs px-2.5 py-1 rounded-full"
                  >
                    {skill}
                    <button
                      onClick={() => update({ skills: portfolio.skills.filter((s) => s !== skill) })}
                      className="opacity-0 group-hover/skill:opacity-100 text-blue-400 hover:text-rose-400 transition-all"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newSkill.trim()) {
                      update({ skills: [...portfolio.skills, newSkill.trim()] });
                      setNewSkill('');
                    }
                  }}
                  placeholder="Add skill…"
                  className="flex-1 bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  onClick={() => {
                    if (newSkill.trim()) {
                      update({ skills: [...portfolio.skills, newSkill.trim()] });
                      setNewSkill('');
                    }
                  }}
                  className="bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-3 py-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* ── Right Column (2/3) ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Experience */}
            <Section
              title="Experience"
              icon={<Briefcase className="w-4 h-4 text-amber-400" />}
              onAdd={() =>
                update({
                  experience: [
                    ...portfolio.experience,
                    { id: uid(), title: 'New Role', company: 'Company', period: '20XX – Present', description: '' },
                  ],
                })
              }
            >
              {portfolio.experience.map((exp) => (
                <ItemCard
                  key={exp.id}
                  onDelete={() => update({ experience: portfolio.experience.filter((e) => e.id !== exp.id) })}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <p className="text-white font-medium text-sm">
                        <EditableField value={exp.title} onSave={(v) => update({ experience: portfolio.experience.map((e) => e.id === exp.id ? { ...e, title: v } : e) })} placeholder="Job title" className="text-white" />
                      </p>
                      <p className="text-blue-400 text-xs">
                        <EditableField value={exp.company} onSave={(v) => update({ experience: portfolio.experience.map((e) => e.id === exp.id ? { ...e, company: v } : e) })} placeholder="Company" className="text-blue-400" />
                      </p>
                    </div>
                    <span className="text-slate-500 text-xs shrink-0">
                      <EditableField value={exp.period} onSave={(v) => update({ experience: portfolio.experience.map((e) => e.id === exp.id ? { ...e, period: v } : e) })} placeholder="Period" className="text-slate-400" />
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    <EditableField value={exp.description} onSave={(v) => update({ experience: portfolio.experience.map((e) => e.id === exp.id ? { ...e, description: v } : e) })} placeholder="Description…" multiline className="text-slate-400 w-full" />
                  </p>
                </ItemCard>
              ))}
            </Section>

            {/* Education */}
            <Section
              title="Education"
              icon={<GraduationCap className="w-4 h-4 text-emerald-400" />}
              onAdd={() =>
                update({
                  education: [
                    ...portfolio.education,
                    { id: uid(), degree: 'Degree', school: 'School', period: '20XX – 20XX', description: '' },
                  ],
                })
              }
            >
              {portfolio.education.map((edu) => (
                <ItemCard
                  key={edu.id}
                  onDelete={() => update({ education: portfolio.education.filter((e) => e.id !== edu.id) })}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <p className="text-white font-medium text-sm">
                        <EditableField value={edu.degree} onSave={(v) => update({ education: portfolio.education.map((e) => e.id === edu.id ? { ...e, degree: v } : e) })} placeholder="Degree" className="text-white" />
                      </p>
                      <p className="text-emerald-400 text-xs">
                        <EditableField value={edu.school} onSave={(v) => update({ education: portfolio.education.map((e) => e.id === edu.id ? { ...e, school: v } : e) })} placeholder="School" className="text-emerald-400" />
                      </p>
                    </div>
                    <span className="text-slate-500 text-xs shrink-0">
                      <EditableField value={edu.period} onSave={(v) => update({ education: portfolio.education.map((e) => e.id === edu.id ? { ...e, period: v } : e) })} placeholder="Period" className="text-slate-400" />
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    <EditableField value={edu.description} onSave={(v) => update({ education: portfolio.education.map((e) => e.id === edu.id ? { ...e, description: v } : e) })} placeholder="Description…" multiline className="text-slate-400 w-full" />
                  </p>
                </ItemCard>
              ))}
            </Section>

            {/* Projects */}
            <Section
              title="Projects"
              icon={<Code2 className="w-4 h-4 text-blue-400" />}
              onAdd={() =>
                update({
                  projects: [
                    ...portfolio.projects,
                    { id: uid(), name: 'New Project', description: '', tech: '', url: '' },
                  ],
                })
              }
            >
              {portfolio.projects.map((proj) => (
                <ItemCard
                  key={proj.id}
                  onDelete={() => update({ projects: portfolio.projects.filter((p) => p.id !== proj.id) })}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-white font-medium text-sm">
                      <EditableField value={proj.name} onSave={(v) => update({ projects: portfolio.projects.map((p) => p.id === proj.id ? { ...p, name: v } : p) })} placeholder="Project name" className="text-white" />
                    </p>
                    {proj.url && (
                      <a href={proj.url} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-blue-400 transition-colors shrink-0">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                  <p className="text-slate-400 text-xs leading-relaxed mb-1">
                    <EditableField value={proj.description} onSave={(v) => update({ projects: portfolio.projects.map((p) => p.id === proj.id ? { ...p, description: v } : p) })} placeholder="Description…" multiline className="text-slate-400 w-full" />
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {proj.tech.split(',').map((t) => t.trim()).filter(Boolean).map((t) => (
                      <span key={t} className="text-xs bg-purple-500/10 border border-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                  <p className="text-slate-500 text-xs mt-1.5">
                    Tech: <EditableField value={proj.tech} onSave={(v) => update({ projects: portfolio.projects.map((p) => p.id === proj.id ? { ...p, tech: v } : p) })} placeholder="React, Node.js…" className="text-slate-400" />
                  </p>
                  <p className="text-slate-500 text-xs">
                    URL: <EditableField value={proj.url} onSave={(v) => update({ projects: portfolio.projects.map((p) => p.id === proj.id ? { ...p, url: v } : p) })} placeholder="https://…" className="text-slate-400" />
                  </p>
                </ItemCard>
              ))}
            </Section>
          </div>
        </div>

        <p className="text-center text-slate-600 text-xs pb-4">Click any field to edit • Hit Save Portfolio to persist changes</p>
      </div>
    </main>
  );
}

// ─── Reusable Section wrapper ─────────────────────────────────────────────────
function Section({
  title,
  icon,
  onAdd,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  onAdd: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-semibold text-sm flex items-center gap-2">
          {icon}{title}
        </h2>
        <button
          onClick={onAdd}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-400 bg-white/5 hover:bg-blue-500/10 border border-white/10 hover:border-blue-500/30 rounded-lg px-2.5 py-1.5 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />Add
        </button>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

// ─── Reusable item card ───────────────────────────────────────────────────────
function ItemCard({ children, onDelete }: { children: React.ReactNode; onDelete: () => void }) {
  return (
    <div className="group/item relative bg-white/5 border border-white/10 hover:border-white/20 rounded-xl p-4 transition-all">
      <button
        onClick={onDelete}
        className="absolute top-3 right-3 opacity-0 group-hover/item:opacity-100 text-slate-500 hover:text-rose-400 transition-all"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      {children}
    </div>
  );
}
