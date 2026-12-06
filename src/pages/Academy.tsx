import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock3, LockKeyhole, RefreshCw, Send, Sparkles } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';

type Course = { _id: string; title: string; description: string; category: string; level: string; duration_days: number; price: number; status: string };
type AcademyPayload = { courses: Course[]; enrollments: any[]; requests: any[] };

export default function Academy() {
  const { courseId, lessonId } = useParams();
  const { token } = useAuth();
  const [data, setData] = useState<AcademyPayload | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [lesson, setLesson] = useState<any>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true); setMessage(null);
    try {
      if (lessonId) setLesson(await apiRequest(`/academy/lessons/${lessonId}`, { token }));
      else if (courseId) setDetail(await apiRequest(`/academy/courses/${courseId}`, { token }));
      else setData(await apiRequest<AcademyPayload>('/academy/courses', { token }));
    } catch (error: any) { setMessage(error.message || 'Academy data could not be loaded.'); }
    finally { setLoading(false); }
  }, [token, courseId, lessonId]);

  useEffect(() => { load(); }, [load]);

  const requestAccess = async (id: string) => {
    try { await apiRequest('/academy/access-requests', { method: 'POST', token, body: JSON.stringify({ course_id: id }) }); setMessage('Access request submitted. An administrator will verify access before lessons open.'); await load(); }
    catch (error: any) { setMessage(error.message || 'Could not submit the access request.'); }
  };

  const markProgress = async (contentCompleted: boolean, knowledgeCheckPassed: boolean) => {
    if (!lessonId) return;
    try { await apiRequest(`/academy/lessons/${lessonId}/progress`, { method: 'PUT', token, body: JSON.stringify({ content_completed: contentCompleted, knowledge_check_passed: knowledgeCheckPassed, last_position: 'lesson-end' }) }); setMessage('Progress saved. A lesson is complete only after the content and knowledge check are both completed.'); }
    catch (error: any) { setMessage(error.message || 'Progress could not be saved.'); }
  };

  if (loading) return <div className="grid min-h-[60vh] place-items-center text-slate-400"><RefreshCw className="animate-spin" /></div>;
  return <main className="min-h-screen bg-[#f7f9fc] px-4 py-8 text-slate-900 sm:px-6 lg:px-8"><div className="mx-auto max-w-6xl">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">Skill DNA Academy</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Learn with a clear path</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Structured learning paths, detailed notes, practical exercises and industry-oriented assignments.</p></div><Link to="/learning" className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">Back to Learning Hub</Link></header>
    {message && <div role="status" className="mt-6 rounded-xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-cyan-900">{message}</div>}
    {lesson ? <Lesson lesson={lesson} onProgress={markProgress} /> : detail ? <CourseDetail detail={detail} onRequest={requestAccess} /> : <CourseList data={data} onRequest={requestAccess} />}
  </div></main>;
}

function CourseList({ data, onRequest }: { data: AcademyPayload | null; onRequest: (id: string) => void }) {
  const active = new Set((data?.enrollments || []).filter((item) => item.status === 'ACTIVE').map((item) => item.course_id));
  const requested = new Set((data?.requests || []).filter((item) => item.status === 'PENDING').map((item) => item.course_id));
  return <section className="mt-8"><div className="grid gap-4 md:grid-cols-2">{(data?.courses || []).map((course) => <article key={course._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">{course.level}</span><BookOpen className="h-5 w-5 text-cyan-600" /></div><h2 className="mt-5 text-xl font-bold">{course.title}</h2><p className="mt-2 text-sm leading-6 text-slate-600">{course.description}</p><div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500"><span>{course.category}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{course.duration_days} days</span>{course.price > 0 && <span>Manual access verification</span>}</div><div className="mt-6">{active.has(course._id) ? <Link to={`/learning/academy/courses/${course._id}`} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white">Open course <ArrowRight className="h-4 w-4" /></Link> : requested.has(course._id) ? <span className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-800"><Clock3 className="h-4 w-4" />Access under review</span> : <button onClick={() => onRequest(course._id)} className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-cyan-700">Request access</button>}</div></article>)}</div>{!data?.courses?.length && <Empty text="No published Academy courses are available yet." />}</section>;
}

function CourseDetail({ detail, onRequest }: { detail: any; onRequest: (id: string) => void }) {
  const course = detail.course; const enrolled = Boolean(detail.enrollment);
  return <section className="mt-8 space-y-6"><div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">{course.category} · {course.level}</p><h2 className="mt-2 text-2xl font-bold">{course.title}</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">{course.description}</p></div>{enrolled ? <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">Active enrollment</span> : <button onClick={() => onRequest(course._id)} className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-bold text-white">Request access</button>}</div></div>{enrolled ? <div className="grid gap-4 sm:grid-cols-3"><Link to={`/learning/academy/courses/${course._id}/roadmap`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Sparkles className="h-5 w-5 text-cyan-600" /><h3 className="mt-3 font-bold">Roadmap</h3><p className="mt-1 text-sm text-slate-500">Follow the intended sequence.</p></Link><Link to="/learning/academy/progress" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><CheckCircle2 className="h-5 w-5 text-emerald-600" /><h3 className="mt-3 font-bold">Progress</h3><p className="mt-1 text-sm text-slate-500">Resume where you stopped.</p></Link><Link to="/learning/academy/assignments" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><Send className="h-5 w-5 text-violet-600" /><h3 className="mt-3 font-bold">Assignments</h3><p className="mt-1 text-sm text-slate-500">Submit practical ZIP work.</p></Link></div> : <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"><LockKeyhole className="mb-2 h-5 w-5" />Course lessons remain protected until an administrator approves your access request.</div>}</section>;
}

function Lesson({ lesson, onProgress }: { lesson: any; onProgress: (content: boolean, check: boolean) => void }) { const notes = lesson.notes || {}; return <article className="mt-8 max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">{lesson.module_title} · {lesson.topic_title}</p><h2 className="mt-2 text-3xl font-bold">{lesson.title}</h2><div className="prose prose-slate mt-8 max-w-none"><Section title="Introduction" text={notes.introduction} /><Section title="Definition and purpose" text={notes.definition || notes.purpose} /><Section title="How it works" text={notes.explanation || notes.internal_behavior} /><Section title="Syntax and steps" text={notes.syntax || notes.step_by_step} /><Section title="Common mistakes and fixes" text={notes.common_mistakes || notes.error_corrections} /><Section title="Best practices and interview relevance" text={notes.best_practices || notes.interview_relevance} /><Section title="Summary and takeaways" text={notes.summary || notes.key_takeaways} />{lesson.examples?.map((example: any, i: number) => <section key={i} className="my-6 rounded-xl bg-slate-50 p-4"><h3>Example {i + 1}: {example.title || example.level || 'Practical case'}</h3><pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100">{example.code || example.input || example.scenario || JSON.stringify(example, null, 2)}</pre><p>{example.explanation || example.expected_output || ''}</p></section>)}</div><div className="mt-8 flex flex-wrap gap-3 border-t border-slate-100 pt-6"><button onClick={() => onProgress(true, false)} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold">Save content complete</button><button onClick={() => onProgress(true, true)} className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-bold text-white">Pass knowledge check & complete</button></div></article>; }
const Section = ({ title, text }: { title: string; text?: any }) => text ? <section><h3>{title}</h3><p className="whitespace-pre-line">{Array.isArray(text) ? text.join('\n') : String(text)}</p></section> : null;
const Empty = ({ text }: { text: string }) => <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">{text}</div>;
