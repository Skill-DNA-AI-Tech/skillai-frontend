import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Archive,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileArchive,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type Section =
  | 'overview'
  | 'courses'
  | 'curriculum'
  | 'content'
  | 'questions'
  | 'assignments'
  | 'enrollments'
  | 'progress'
  | 'submissions'
  | 'evaluations'
  | 'pricing';

type CourseForm = {
  title: string;
  description: string;
  category: string;
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  duration_days: number;
  daily_hours: number;
  price: number;
  objectives: string[];
  prerequisites: string[];
};

const sections: Array<{ id: Section; label: string; icon: typeof BookOpen }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'courses', label: 'Course Management', icon: BookOpen },
  { id: 'curriculum', label: 'Curriculum & Roadmaps', icon: Archive },
  { id: 'content', label: 'Notes & Content Review', icon: ClipboardCheck },
  { id: 'questions', label: 'Questions & Answers', icon: CheckCircle2 },
  { id: 'assignments', label: 'Assignments', icon: FileArchive },
  { id: 'enrollments', label: 'Enrollment Requests', icon: Users },
  { id: 'progress', label: 'Student Progress', icon: BarChart3 },
  { id: 'submissions', label: 'ZIP Submission Review', icon: FileArchive },
  { id: 'evaluations', label: 'Evaluations', icon: ShieldCheck },
  { id: 'pricing', label: 'Pricing Management', icon: Archive },
];

export default function AcademyManagement() {
  const { token } = useAuth();
  const [section, setSection] = useState<Section>('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [dashboard, setDashboard] = useState<any>(null);
  const [courses, setCourses] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showContentEditor, setShowContentEditor] = useState(false);

  const load = useCallback(async () => {
    if (!token) return;
    setError('');
    try {
      const [dashboardData, courseData, requestData, submissionData] = await Promise.all([
        apiRequest('/academy/admin/dashboard', { token }),
        apiRequest<any[]>('/academy/admin/courses', { token }),
        apiRequest<any[]>('/academy/admin/access-requests', { token }),
        apiRequest<any[]>('/academy/admin/submissions', { token }),
      ]);
      setDashboard(dashboardData);
      setCourses(courseData);
      setRequests(requestData);
      setSubmissions(submissionData);
    } catch (caught: any) {
      setError(caught.message || 'Academy administration could not be loaded.');
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const review = async (id: string, value: 'APPROVED' | 'REJECTED') => {
    setBusy(true);
    try {
      await apiRequest(`/academy/admin/access-requests/${id}?status_value=${value}`, {
        method: 'PATCH',
        token,
      });
      await load();
    } catch (caught: any) {
      setError(caught.message || 'Review failed.');
    } finally {
      setBusy(false);
    }
  };

  const updateCourseStatus = async (id: string, status: 'PUBLISHED' | 'DRAFT' | 'ARCHIVED') => {
    setBusy(true);
    setError('');
    try {
      await apiRequest(`/academy/admin/courses/${id}/status?status_value=${status}`, { method: 'PATCH', token });
      await load();
    } catch (caught: any) {
      setError(caught.message || 'Course status could not be updated.');
    } finally {
      setBusy(false);
    }
  };

  const currentLabel = sections.find((item) => item.id === section)?.label || 'Academy section';

  return (
    <main className="min-h-screen bg-[#f5f7fb] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNav(!mobileNav)}
              className="rounded-lg border border-slate-200 p-2 lg:hidden"
              aria-label="Open Academy management navigation"
            >
              {mobileNav ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Skill DNA</p>
              <h1 className="text-lg font-bold">Academy Management</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:inline">Governance workspace</span>
            <button
              onClick={load}
              className="rounded-lg border border-slate-200 p-2 text-slate-500"
              aria-label="Refresh Academy management"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="grid lg:grid-cols-[250px_1fr]">
        <aside className={`${mobileNav ? 'block' : 'hidden'} border-r border-slate-200 bg-white lg:block`}>
          <nav className="sticky top-0 space-y-1 p-4">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setSection(id);
                  setMobileNav(false);
                }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                  section === id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <section className="min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">Academy / {currentLabel}</p>
              <h2 className="mt-2 text-2xl font-bold">{currentLabel}</h2>
              <p className="mt-1 text-sm text-slate-500">Manage structured learning content, student access and evidence of progress.</p>
            </div>
            {section === 'courses' && <div className="flex flex-wrap gap-2"><button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" />Create course</button><button onClick={() => setShowCreate(true)} className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-bold text-purple-700"><Sparkles className="h-4 w-4" />Suggest with AI</button></div>}
            {section === 'content' && <button onClick={() => setShowContentEditor(true)} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" />Create learning content</button>}
          </div>

          {error && <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
          {section === 'overview' && <Overview dashboard={dashboard} courses={courses} requests={requests} submissions={submissions} onCreate={() => setShowCreate(true)} onSection={setSection} />}
          {section === 'courses' && <CourseManagement courses={courses} busy={busy} onStatus={updateCourseStatus} />}
          {section === 'content' && <ContentWorkspace courses={courses} onCreate={() => setShowContentEditor(true)} />}
          {section === 'enrollments' && <EnrollmentQueue requests={requests} busy={busy} review={review} />}
          {section === 'submissions' && <SubmissionQueue submissions={submissions} />}
          {!['overview', 'courses', 'content', 'enrollments', 'submissions'].includes(section) && <ModuleWorkspace section={section} courses={courses} onCreateCourse={() => setShowCreate(true)} onOpenCourses={() => setSection('courses')} />}
        </section>
      </div>

      {showCreate && <CreateCourse token={token} onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); load(); }} />}
      {showContentEditor && <ContentEditor token={token} courses={courses} onClose={() => setShowContentEditor(false)} onSaved={() => { setShowContentEditor(false); load(); }} />}
    </main>
  );
}

function Overview({ dashboard, courses, requests, submissions, onCreate, onSection }: any) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-700">Start here</p>
            <h3 className="mt-1 text-xl font-bold text-slate-900">Build your first Academy course</h3>
            <p className="mt-1 max-w-2xl text-sm text-slate-600">Create a draft course first. Then add learning points, review the content, and publish only after approval.</p>
          </div>
          <button onClick={onCreate} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-indigo-700">
            <Plus className="h-4 w-4" />
            Create Academy Course
          </button>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <Stat label="Total courses" value={dashboard?.courses ?? 0} icon={<BookOpen />} />
        <Stat label="Published" value={dashboard?.published_courses ?? 0} icon={<CheckCircle2 />} />
        <Stat label="Pending access" value={dashboard?.pending_access_requests ?? 0} icon={<Users />} />
        <Stat label="Active students" value={dashboard?.active_students ?? 0} icon={<Users />} />
        <Stat label="Pending ZIPs" value={dashboard?.pending_submissions ?? 0} icon={<FileArchive />} />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Course performance">
          {courses.length ? courses.slice(0, 6).map((course: any) => (
            <div key={course._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
              <div><p className="font-semibold">{course.title}</p><p className="mt-1 text-xs text-slate-500">{course.category} · {course.level}</p></div>
              <span className="text-xs font-bold text-slate-500">{course.status}</span>
            </div>
          )) : <Empty text="No courses yet. Use Create Academy Course above to create the first draft." />}
        </Panel>
        <Panel title="Review queues">
          <div className="space-y-3"><p className="text-sm text-slate-600">{requests.length} enrollment request(s) and {submissions.length} submission(s) currently require attention.</p><div className="flex flex-wrap gap-2"><button onClick={() => onSection('enrollments')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Review enrollments</button><button onClick={() => onSection('submissions')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700">Review ZIP submissions</button></div></div>
        </Panel>
      </div>
    </div>
  );
}

function CreateCourse({ token, onClose, onSaved }: { token?: string; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<CourseForm>({ title: '', description: '', category: '', level: 'BEGINNER', duration_days: 30, daily_hours: 1, price: 0, objectives: [], prerequisites: [] });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [suggesting, setSuggesting] = useState(false);

  const update = <K extends keyof CourseForm>(key: K, value: CourseForm[K]) => setForm((current) => ({ ...current, [key]: value }));

  const suggest = async () => {
    setError('');
    setNotice('');
    if (form.title.trim().length < 2) {
      setError('Enter a course topic or title first, such as Python or Financial Accounting.');
      return;
    }
    setSuggesting(true);
    try {
      const suggestion = await apiRequest<CourseForm>('/academy/admin/courses/suggestions', {
        method: 'POST',
        token,
        body: JSON.stringify({ topic: form.title.trim(), category: form.category.trim() || undefined, level: form.level, duration_days: form.duration_days, target_audience: 'students and career-focused learners' }),
      });
      setForm((current) => ({ ...current, ...suggestion, price: current.price }));
      setNotice('AI suggestions added as editable draft values. Review them before saving.');
    } catch (caught: any) {
      setError(caught.message || 'AI suggestions could not be generated. You can still create the course manually.');
    } finally {
      setSuggesting(false);
    }
  };

  const save = async () => {
    setError('');
    setNotice('');
    if (form.title.trim().length < 3) return setError('Course title must be at least 3 characters.');
    if (form.description.trim().length < 20) return setError('Description must be at least 20 characters. Add what students will learn.');
    if (form.category.trim().length < 2) return setError('Category must be at least 2 characters.');
    setSaving(true);
    try {
      await apiRequest('/academy/admin/courses', { method: 'POST', token, body: JSON.stringify({ ...form, title: form.title.trim(), description: form.description.trim(), category: form.category.trim() }) });
      onSaved();
    } catch (caught: any) {
      setError(caught.message || 'Course creation failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 p-4 sm:grid sm:place-items-center">
      <div className="my-4 w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl sm:my-0 sm:p-6">
        <div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-bold">Create Academy course</h3><p className="mt-1 text-sm text-slate-500">Save a draft manually or let AI suggest editable course details.</p></div><button onClick={onClose} aria-label="Close create course dialog"><X /></button></div>
        {error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        {notice && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        <div className="mt-5 grid gap-4">
          <Field label="Course title or topic" hint="Example: Python fundamentals"><input aria-label="Course title or topic" value={form.title} onChange={(event) => update('title', event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Python" /></Field>
          <Field label="Description" hint="At least 20 characters"><textarea aria-label="Course description" value={form.description} onChange={(event) => update('description', event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" rows={4} placeholder="Learn Python from core syntax through practical application." /></Field>
          <Field label="Category"><input aria-label="Course category" value={form.category} onChange={(event) => update('category', event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Software development" /></Field>
          <div className="grid gap-4 sm:grid-cols-3"><Field label="Level"><select aria-label="Course level" value={form.level} onChange={(event) => update('level', event.target.value as CourseForm['level'])} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"><option>BEGINNER</option><option>INTERMEDIATE</option><option>ADVANCED</option></select></Field><Field label="Duration (days)"><input aria-label="Course duration in days" type="number" min="1" max="365" value={form.duration_days} onChange={(event) => update('duration_days', Number(event.target.value))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /></Field><Field label="Price"><input aria-label="Course price" type="number" min="0" value={form.price} onChange={(event) => update('price', Number(event.target.value))} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" /></Field></div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between"><button onClick={suggest} disabled={suggesting} className="inline-flex items-center justify-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-bold text-purple-700 disabled:opacity-60"><Sparkles className="h-4 w-4" />{suggesting ? 'Generating suggestions…' : 'Suggest with AI'}</button><div className="flex justify-end gap-3"><button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold">Cancel</button><button onClick={save} disabled={saving} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Saving…' : 'Save draft'}</button></div></div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) { return <label className="grid gap-1.5 text-sm font-semibold text-slate-700">{label}{hint && <span className="font-normal text-slate-500">{hint}</span>}{children}</label>; }
const Stat = ({ label, value, icon }: any) => <div className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{label}</span><span className="text-indigo-600">{icon}</span></div><p className="mt-3 text-2xl font-bold">{value ?? '—'}</p></div>;
const Panel = ({ title, subtitle, children }: any) => <section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-bold">{title}</h3>{subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}<div className="mt-4 space-y-3">{children}</div></section>;
const Empty = ({ text }: { text: string }) => <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">{text}</p>;
const CourseManagement = ({ courses, busy, onStatus }: any) => <Panel title="Course list" subtitle="Use backend-controlled lifecycle actions. Publishing is explicit and never automatic.">{courses.length ? courses.map((course: any) => <div key={course._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><p className="font-semibold">{course.title}</p><p className="mt-1 text-xs text-slate-500">{course.category} · {course.level} · {course.duration_days} days</p></div><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-bold ${course.status === 'PUBLISHED' ? 'bg-emerald-50 text-emerald-700' : course.status === 'ARCHIVED' ? 'bg-slate-100 text-slate-600' : 'bg-orange-50 text-orange-700'}`}>{course.status}</span>{course.status === 'DRAFT' && <button disabled={busy} onClick={() => onStatus(course._id, 'PUBLISHED')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50">Publish</button>}{course.status === 'PUBLISHED' && <button disabled={busy} onClick={() => onStatus(course._id, 'DRAFT')} className="rounded-lg border border-orange-200 px-3 py-2 text-xs font-bold text-orange-700 disabled:opacity-50">Unpublish</button>}{course.status !== 'ARCHIVED' && <button disabled={busy} onClick={() => onStatus(course._id, 'ARCHIVED')} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-50">Archive</button>}</div></div>) : <Empty text="No Academy courses have been created yet." />}</Panel>;
const ContentWorkspace = ({ courses, onCreate }: { courses: any[]; onCreate: () => void }) => <Panel title="Notes & Content Review" subtitle="Create a learning point, then generate or edit its notes, examples and questions in the same workflow."><div className="rounded-xl border border-indigo-200 bg-indigo-50 p-5"><h3 className="font-bold text-slate-900">{courses.length ? 'Create content for an Academy course' : 'Create a course before adding content'}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{courses.length ? 'Choose a course, add the module and topic, save a draft, then use Generate with AI. AI output remains editable and is never published automatically.' : 'Learning notes belong to a course learning point. Start with Course Management before creating notes.'}</p><button onClick={onCreate} disabled={!courses.length} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"><Plus className="h-4 w-4" />{courses.length ? 'Open content editor' : 'Create a course first'}</button></div></Panel>;

function ContentEditor({ token, courses, onClose, onSaved }: { token?: string; courses: any[]; onClose: () => void; onSaved: () => void }) {
  const [courseId, setCourseId] = useState(courses[0]?._id || '');
  const [moduleTitle, setModuleTitle] = useState('');
  const [topicTitle, setTopicTitle] = useState('');
  const [title, setTitle] = useState('');
  const [noteText, setNoteText] = useState('');
  const [contentId, setContentId] = useState('');
  const [draftNoteText, setDraftNoteText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const createDraft = async () => {
    setError(''); setMessage('');
    if (!courseId || moduleTitle.trim().length < 2 || topicTitle.trim().length < 2 || title.trim().length < 2) {
      setError('Select a course and enter module, topic and learning-point titles.'); return;
    }
    setBusy(true);
    try {
      const created = await apiRequest<any>('/academy/admin/content', { method: 'POST', token, body: JSON.stringify({ course_id: courseId, module_title: moduleTitle.trim(), topic_title: topicTitle.trim(), title: title.trim(), notes: noteText.trim() ? { explanation: noteText.trim(), summary: noteText.trim() } : {}, examples: [], questions: [], status: 'DRAFT' }) });
      setContentId(created._id);
      setDraftNoteText(noteText.trim());
      setMessage(noteText.trim() ? 'Draft created and manual notes saved. You can continue editing or use AI generation as an optional assistant.' : 'Draft created. Add the note content below and save it, or use AI generation as an optional assistant.');
    } catch (caught: any) { setError(caught.message || 'Content draft could not be created.'); } finally { setBusy(false); }
  };

  const saveManualNotes = async () => {
    if (!contentId) { setError('Save the content draft before saving notes.'); return; }
    if (noteText.trim().length < 20) { setError('Add at least 20 characters of note content before saving.'); return; }
    setError(''); setMessage(''); setBusy(true);
    try {
      if (draftNoteText && draftNoteText === noteText.trim()) {
        setMessage('Notes are already saved with this draft. You can continue editing or generate additional examples with AI.');
        return;
      }
      await apiRequest(`/academy/admin/content/${contentId}`, { method: 'PUT', token, body: JSON.stringify({ notes: { explanation: noteText.trim(), summary: noteText.trim() }, status: 'DRAFT' }) });
      setDraftNoteText(noteText.trim());
      setMessage('Notes saved as a draft. You can continue editing or generate additional examples with AI.');
    } catch (caught: any) { setError(caught.message || 'Notes could not be saved.'); } finally { setBusy(false); }
  };

  const generate = async () => {
    if (!contentId) { setError('Save the content draft before generating AI notes.'); return; }
    setError(''); setMessage(''); setBusy(true);
    try { await apiRequest(`/academy/admin/content/${contentId}/generate`, { method: 'POST', token }); setMessage('AI notes, examples and questions were generated and saved as editable draft content.'); } catch (caught: any) { setError(caught.message || 'AI content generation failed.'); } finally { setBusy(false); }
  };

  return <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 p-4 sm:grid sm:place-items-center"><div className="my-4 w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl sm:my-0 sm:p-6"><div className="flex items-start justify-between gap-4"><div><h3 className="text-xl font-bold">Create learning content</h3><p className="mt-1 text-sm text-slate-500">Write and save notes manually, then use AI as an optional assistant.</p></div><button onClick={onClose} aria-label="Close content editor"><X /></button></div>{error && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}{message && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}<div className="mt-5 grid gap-4"><Field label="Course"><select aria-label="Content course" value={courseId} onChange={(event) => setCourseId(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm">{courses.map((course: any) => <option key={course._id} value={course._id}>{course.title}</option>)}</select></Field><Field label="Module"><input aria-label="Module title" value={moduleTitle} onChange={(event) => setModuleTitle(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" placeholder="Python fundamentals" /></Field><Field label="Topic"><input aria-label="Topic title" value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" placeholder="Variables and data types" /></Field><Field label="Learning point"><input aria-label="Learning point title" value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm" placeholder="Understanding variables" /></Field><Field label="Note content" hint="Write the explanation, examples and key takeaways here."><textarea aria-label="Note content" value={noteText} onChange={(event) => setNoteText(event.target.value)} className="min-h-40 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm leading-6 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" placeholder="Explain the concept clearly with a practical example and common mistakes." /></Field></div><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:justify-end"><button onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold">Close</button><button onClick={createDraft} disabled={busy || Boolean(contentId)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{contentId ? 'Draft saved' : 'Save content draft'}</button><button onClick={saveManualNotes} disabled={busy || !contentId} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">Save notes</button><button onClick={generate} disabled={busy || !contentId} className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"><Sparkles className="h-4 w-4" />{busy ? 'Working…' : 'Generate with AI'}</button></div></div></div>;
}
const EnrollmentQueue = ({ requests, busy, review }: any) => <Panel title="Enrollment requests" subtitle="Approve access only after manual review/payment verification.">{requests.length ? requests.map((request: any) => <div key={request._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"><div><p className="font-semibold">{request.email || request.student_id}</p><p className="mt-1 text-xs text-slate-500">Course {request.course_id} · requested {request.created_at ? new Date(request.created_at).toLocaleDateString() : '—'}</p></div><div className="flex gap-2"><button disabled={busy} onClick={() => review(request._id, 'APPROVED')} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Approve</button><button disabled={busy} onClick={() => review(request._id, 'REJECTED')} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-700">Reject</button></div></div>) : <Empty text="No pending enrollment requests." />}</Panel>;
const SubmissionQueue = ({ submissions }: any) => <Panel title="ZIP submission review" subtitle="Uploaded code is stored privately and is never executed by the application server.">{submissions.length ? submissions.map((submission: any) => <div key={submission._id} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex justify-between gap-3"><p className="font-semibold">{submission.filename}</p><span className="text-xs font-bold text-orange-700">{submission.status}</span></div><p className="mt-1 text-xs text-slate-500">Student {submission.student_id} · {submission.size} bytes</p></div>) : <Empty text="No submissions are waiting for evaluation." />}</Panel>;
const ModuleWorkspace = ({ section, courses, onCreateCourse, onOpenCourses }: { section: Section; courses: any[]; onCreateCourse: () => void; onOpenCourses: () => void }) => {
  const label = sections.find((item) => item.id === section)?.label || 'Academy module';
  const isContent = section === 'content';
  return <div className="space-y-5"><Panel title={`${label} workspace`} subtitle="Use this workspace to manage Academy records. Actions remain in this page and never open a new browser tab."><div className="rounded-xl border border-slate-200 bg-slate-50 p-5"><h3 className="font-bold text-slate-900">{courses.length ? 'Choose a course workflow' : 'Start by creating a course'}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{courses.length ? `There are ${courses.length} course record(s) available. Open Course Management to edit lifecycle status and use the course editor.` : 'Create a draft course before adding curriculum, notes, questions, assignments or roadmap data.'}</p><div className="mt-4 flex flex-wrap gap-2"><button onClick={courses.length ? onOpenCourses : onCreateCourse} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">{courses.length ? 'Open Course Management' : 'Create first course'}</button>{isContent && <button onClick={onOpenCourses} className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-bold text-purple-700"><Sparkles className="h-4 w-4" />Use AI from the course editor</button>}</div></div></Panel><Panel title="Available actions"><div className="grid gap-3 sm:grid-cols-2"><ActionRow title="Manual editing" text="Create and review records with explicit save actions." /><ActionRow title="AI assistance" text="AI suggestions are placed inside the relevant editor and remain editable drafts." /></div></Panel></div>;
};
const ActionRow = ({ title, text }: { title: string; text: string }) => <div className="rounded-xl border border-slate-200 p-4"><p className="font-semibold text-slate-900">{title}</p><p className="mt-1 text-sm text-slate-600">{text}</p></div>;
