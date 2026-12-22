import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase, isSupabaseConfigured } from './supabase'
import { LayoutDashboard, CalendarDays, Target, ChartNoAxesCombined, BookOpen, Settings, Plus, Check, LogOut, Moon, Sun, Focus, CircleHelp } from 'lucide-react'

type Section = 'Hoje' | 'Agenda' | 'Objetivos' | 'Evolução' | 'Diário' | 'Configurações'
type Task = { id: number; title: string; done: boolean; time: string; tag: string }

const initialTasks: Task[] = [
  { id: 1, title: 'Organizar prioridades do dia', done: false, time: '09:00', tag: 'Pessoal' },
  { id: 2, title: 'Avançar no projeto principal', done: false, time: '11:00', tag: 'Projeto' },
  { id: 3, title: 'Revisar aprendizados', done: true, time: '16:00', tag: 'Rotina' },
]

const nav: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: 'Hoje', icon: LayoutDashboard }, { name: 'Agenda', icon: CalendarDays },
  { name: 'Objetivos', icon: Target }, { name: 'Evolução', icon: ChartNoAxesCombined },
  { name: 'Diário', icon: BookOpen }, { name: 'Configurações', icon: Settings },
]

export default function App() {
  const [section, setSection] = useState<Section>('Hoje')
  const [dark, setDark] = useState(true)
  const [tasks, setTasks] = useState(initialTasks)
  const [newTask, setNewTask] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState<string | null>(null)
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user.email ?? null))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user.email ?? null))
    return () => listener.subscription.unsubscribe()
  }, [])

  async function authenticate(e: FormEvent) {
    e.preventDefault()
    if (!supabase) { setMessage('Configure as variáveis do Supabase no arquivo .env para ativar o acesso.'); return }
    setBusy(true); setMessage('')
    const result = authMode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password })
    setBusy(false)
    if (result.error) setMessage(result.error.message)
    else if (authMode === 'signup' && !result.data.session) setMessage('Cadastro criado. Confira seu e-mail para confirmar a conta.')
    else setMessage('Acesso realizado.')
  }

  async function logout() { await supabase?.auth.signOut(); setUser(null) }
  function addTask() {
    const title = newTask.trim()
    if (!title) return
    setTasks(current => [...current, { id: Date.now(), title, done: false, time: '—', tag: 'Pessoal' }])
    setNewTask('')
  }
  function toggleTask(id: number) { setTasks(current => current.map(t => t.id === id ? { ...t, done: !t.done } : t)) }

  if (!user) return <main className="auth-page">
    <div className="auth-card">
      <div className="brand-mark">V.</div>
      <div className="eyebrow">SEU ESPAÇO, SEU RITMO</div>
      <h1>VERO</h1>
      <p className="muted">Clareza para organizar o que importa.</p>
      {!isSupabaseConfigured && <div className="notice">Conecte seu projeto Supabase no arquivo <code>.env</code> para habilitar o acesso.</div>}
      <form onSubmit={authenticate}>
        <label>E-mail</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required />
        <label>Senha</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Sua senha" minLength={6} required />
        <button className="primary full" disabled={busy}>{busy ? 'Aguarde…' : authMode === 'login' ? 'Entrar' : 'Criar conta'}</button>
      </form>
      <button className="link-button" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setMessage('') }}>
        {authMode === 'login' ? 'Ainda não tem conta? Criar conta' : 'Já tem conta? Entrar'}
      </button>
      {message && <p className="feedback">{message}</p>}
    </div>
  </main>

  return <div className={dark ? 'app dark' : 'app light'}>
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark small">V.</span><span>VERO</span></div>
      <div className="nav-label">ESPAÇO PESSOAL</div>
      <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.name} className={section === item.name ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item.name)}><Icon size={18}/>{item.name}</button> })}</nav>
      <div className="sidebar-bottom"><div className="profile-dot">{user?.[0]?.toUpperCase()}</div><div className="profile-info"><strong>Minha conta</strong><span>{user}</span></div><button className="icon-button" title="Sair" onClick={logout}><LogOut size={17}/></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">TERÇA-FEIRA, 22 DE DEZEMBRO</span><h2>{section}</h2></div><div className="top-actions"><button className="icon-button" title="Alternar tema" onClick={() => setDark(!dark)}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="icon-button" title="Ajuda"><CircleHelp size={18}/></button></div></header>
      {section === 'Hoje' ? <div className="content">
        <section className="welcome"><div><span className="eyebrow">UM PASSO DE CADA VEZ</span><h1>Faça o que importa.</h1><p className="muted">Organize seu dia com clareza e avance no seu ritmo.</p></div><div className="date-card"><span>HOJE</span><strong>22</strong><small>DEZEMBRO</small></div></section>
        <div className="stats"><div className="stat-card"><span>CONCLUÍDAS</span><strong>{tasks.filter(t => t.done).length}</strong><small>tarefas finalizadas</small></div><div className="stat-card"><span>EM ABERTO</span><strong>{tasks.filter(t => !t.done).length}</strong><small>próximos passos</small></div><div className="stat-card"><span>PROGRESSO</span><strong>{Math.round(tasks.filter(t => t.done).length / Math.max(tasks.length, 1) * 100)}%</strong><small>do que está listado</small></div></div>
        <section className="panel"><div className="panel-heading"><div><span className="eyebrow">SEU DIA</span><h3>Prioridades</h3></div><span className="subtle">{tasks.filter(t => t.done).length} de {tasks.length}</span></div>
          <div className="add-task"><input value={newTask} onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} placeholder="Adicionar uma tarefa…" /><button className="primary" onClick={addTask}><Plus size={17}/> Adicionar</button></div>
          <div className="task-list">{tasks.map(task => <div className="task" key={task.id}><button className={task.done ? 'check checked' : 'check'} onClick={() => toggleTask(task.id)}>{task.done && <Check size={14}/>}</button><div className="task-copy"><span className={task.done ? 'task-title completed' : 'task-title'}>{task.title}</span><small>{task.tag}</small></div><span className="task-time">{task.time}</span></div>)}</div>
        </section>
        <section className="focus-strip"><div className="focus-icon"><Focus size={20}/></div><div><strong>Precisa de concentração?</strong><p className="muted">Reserve um período para uma única atividade.</p></div><button className="secondary" onClick={() => setSection('Configurações')}>Explorar foco</button></section>
      </div> : <div className="content"><section className="panel empty-panel"><div className="empty-icon"><CircleHelp size={22}/></div><h3>{section}</h3><p className="muted">Este módulo faz parte do VERO e será conectado ao banco de dados na próxima etapa.</p></section></div>}
    </main>
  </div>
}