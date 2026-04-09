import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './App.css'

// ─────────────────────────────────────────────────────────────────────────────
// STATIC DATA
// ─────────────────────────────────────────────────────────────────────────────

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const DAY_LABELS   = ['Su','Mo','Tu','We','Th','Fr','Sa']

const HOLIDAYS = {
  US: {
    '1-1':'New Year\'s','1-15':'MLK Day','2-14':'Valentine\'s','2-19':'Presidents\'',
    '3-17':'St. Patrick\'s','4-1':'April Fools','5-27':'Memorial Day',
    '7-4':'Independence','9-2':'Labor Day','10-31':'Halloween',
    '11-11':'Veterans Day','11-28':'Thanksgiving','12-25':'Christmas','12-31':'NYE',
  },
  IN: {
    '1-26':'Republic Day','3-25':'Holi','4-14':'Ambedkar Jayanti',
    '8-15':'Independence','10-2':'Gandhi Jayanti','10-12':'Dussehra',
    '11-1':'Diwali','11-15':'Guru Nanak Jayanti','12-25':'Christmas',
  },
  UK: {
    '1-1':'New Year\'s','4-18':'Good Friday','4-21':'Easter',
    '5-5':'Early May BH','5-26':'Spring BH','8-25':'Summer BH',
    '12-25':'Christmas','12-26':'Boxing Day',
  },
}

const PHOTOS = [
  { src:'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=720&q=80', mood:'Alpine',  season:'Summer', accent:'#2E7D6E', aLight:'#E0F2EE' },
  { src:'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=720&q=80', mood:'Aurora',  season:'Winter', accent:'#6B3FA0', aLight:'#EDE3FA' },
  { src:'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=720&q=80', mood:'Forest',  season:'Autumn', accent:'#3A7D44', aLight:'#E2F2E4' },
  { src:'https://images.unsplash.com/photo-1485470733090-0aae1788d5af?w=720&q=80', mood:'Dusk',    season:'Autumn', accent:'#B5451B', aLight:'#FBEAE3' },
  { src:'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=720&q=80', mood:'Ocean',   season:'Spring', accent:'#1565A8', aLight:'#E3EEF9' },
]

// Themes with both light and dark variants
const THEMES = [
  { id: 'serene', name: 'Serene', icon: '🌿', accent: '#2E7D6E', accentLight: '#E0F2EE', bg: '#FAF7F2', paper: '#F3EEE3', paperDark: '#EAE4D8', ink: '#1A1714', inkMid: '#5C554D' },
  { id: 'sunset', name: 'Sunset', icon: '🌅', accent: '#E07B39', accentLight: '#FEF0E6', bg: '#FFF8F0', paper: '#F5EDE4', paperDark: '#EDE0D4', ink: '#2D1B0E', inkMid: '#8B5E3C' },
  { id: 'ocean',  name: 'Ocean',  icon: '🌊', accent: '#1565A8', accentLight: '#E3EEF9', bg: '#F0F6FA', paper: '#E8F0F5', paperDark: '#D8E4EC', ink: '#0D2B45', inkMid: '#3A6B8C' },
  { id: 'forest', name: 'Forest', icon: '🌲', accent: '#3A7D44', accentLight: '#E2F2E4', bg: '#F4F8F2', paper: '#EAF3E8', paperDark: '#DCE8D8', ink: '#1A3A1E', inkMid: '#4A6B3C' },
  { id: 'twilight', name: 'Twilight', icon: '🌙', accent: '#6B3FA0', accentLight: '#EDE3FA', bg: '#F8F4FF', paper: '#F0EAF8', paperDark: '#E4DAF0', ink: '#2E1A4A', inkMid: '#6B4E8E' },
  { id: 'dark', name: 'Dark Mode', icon: '🌙', accent: '#8B6B4D', accentLight: '#3A3028', bg: '#1A1A1A', paper: '#2A2A2A', paperDark: '#333333', ink: '#F0F0F0', inkMid: '#B0B0B0', isDark: true },
  { id: 'midnight', name: 'Midnight', icon: '🌌', accent: '#5B8FB9', accentLight: '#2A3A4A', bg: '#0F1722', paper: '#1A2332', paperDark: '#222D40', ink: '#E8EDF5', inkMid: '#8A9BB0', isDark: true },
  { id: 'coffee', name: 'Coffee', icon: '☕', accent: '#C47B4B', accentLight: '#3A2A20', bg: '#1C1612', paper: '#2A221C', paperDark: '#352C24', ink: '#F0E6D8', inkMid: '#B8A890', isDark: true },
]

const HABIT_DEFS = [
  { id:'exercise', label:'Exercise', color:'#E07B39' },
  { id:'read',     label:'Read',     color:'#3A7D44' },
  { id:'water',    label:'Water',    color:'#1565A8' },
  { id:'meditate', label:'Meditate', color:'#6B3FA0' },
]

const COUNTRIES = [
  { code:'US', flag:'🇺🇸', name:'United States' },
  { code:'IN', flag:'🇮🇳', name:'India' },
  { code:'UK', flag:'🇬🇧', name:'United Kingdom' },
]

// ─────────────────────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

const dateKey  = (y, m, d) => `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
const daysInMo = (y, m)    => new Date(y, m + 1, 0).getDate()
const firstDay = (y, m)    => new Date(y, m, 1).getDay()

function useLS(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init }
    catch { return init }
  })
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)) } catch {} }, [key, val])
  return [val, setVal]
}

// ─────────────────────────────────────────────────────────────────────────────
// THEME SLIDER
// ─────────────────────────────────────────────────────────────────────────────

function ThemeSlider({ currentTheme, onThemeChange }) {
  const currentIndex = THEMES.findIndex(t => t.id === currentTheme)
  
  const handlePrev = () => {
    const newIndex = (currentIndex - 1 + THEMES.length) % THEMES.length
    onThemeChange(THEMES[newIndex].id)
  }
  
  const handleNext = () => {
    const newIndex = (currentIndex + 1) % THEMES.length
    onThemeChange(THEMES[newIndex].id)
  }
  
  return (
    <div className="theme-slider-container">
      <div className="theme-slider">
        <motion.button 
          className="theme-nav" 
          onClick={handlePrev}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          ←
        </motion.button>
        <div className="theme-display">
          <motion.div
            key={currentTheme}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="theme-content"
          >
            <span className="theme-icon">{THEMES[currentIndex].icon}</span>
            <span className="theme-name">{THEMES[currentIndex].name}</span>
          </motion.div>
        </div>
        <motion.button 
          className="theme-nav" 
          onClick={handleNext}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          →
        </motion.button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// RINGS BAR
// ─────────────────────────────────────────────────────────────────────────────

function RingsBar() {
  return (
    <div className="rings-bar" aria-hidden="true">
      {Array.from({ length: 11 }).map((_, i) => (
        <div key={i} className="ring">
          <div className="ring-hole" />
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// MINI MONTH STRIP
// ─────────────────────────────────────────────────────────────────────────────

function MiniStrip({ viewYear, viewMonth, onJump }) {
  const now = new Date()
  return (
    <motion.nav 
      className="mini-strip" 
      aria-label="Month navigator"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {MONTHS_SHORT.map((name, mi) => {
        const active = mi === viewMonth
        const first  = firstDay(viewYear, mi)
        const total  = daysInMo(viewYear, mi)
        return (
          <motion.button 
            key={mi} 
            className={`mini-month${active ? ' active' : ''}`}
            onClick={() => onJump(mi)}
            aria-label={`${MONTHS[mi]} ${viewYear}`}
            aria-current={active ? 'true' : undefined}
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="mini-name">{name}</span>
            <div className="mini-grid">
              {Array.from({ length: first }).map((_, i) => <span key={`e${i}`} />)}
              {Array.from({ length: total }).map((_, i) => (
                <span key={i} className={`mini-dot${
                  i+1 === now.getDate() && mi === now.getMonth() && viewYear === now.getFullYear()
                    ? ' mini-today' : ''
                }`} />
              ))}
            </div>
          </motion.button>
        )
      })}
    </motion.nav>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// HERO PANEL
// ─────────────────────────────────────────────────────────────────────────────

function HeroPanel({ photo, photoIdx, month, year, onPrev, onNext, onPhotoChange }) {
  return (
    <div className="hero-panel">
      <div className="page-curl" aria-hidden="true" />

      <motion.button 
        className="nav-btn nav-prev" 
        onClick={onPrev} 
        aria-label="Previous month"
        whileHover={{ scale: 1.1, x: -2 }}
        whileTap={{ scale: 0.95 }}
      >
        ←
      </motion.button>
      <motion.button 
        className="nav-btn nav-next" 
        onClick={onNext} 
        aria-label="Next month"
        whileHover={{ scale: 1.1, x: 2 }}
        whileTap={{ scale: 0.95 }}
      >
        →
      </motion.button>

      <motion.button 
        className="photo-dots-btn" 
        onClick={onPhotoChange} 
        aria-label="Change photo"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        {PHOTOS.map((_, i) => (
          <span key={i} className={`pdot${i === photoIdx ? ' active' : ''}`} />
        ))}
      </motion.button>

      <motion.img 
        key={photo.src}
        src={photo.src} 
        alt={`${photo.mood} landscape`} 
        className="hero-img"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: 0.85, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />

      <span className="mood-badge">{photo.mood}</span>
      <span className="season-badge">{photo.season}</span>

      <div className="hero-footer">
        <motion.p 
          className="hero-month"
          key={month}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          {MONTHS[month]}
        </motion.p>
        <motion.p 
          className="hero-year"
          key={year}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          {year}
        </motion.p>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DATE CELL
// ─────────────────────────────────────────────────────────────────────────────

function DateCell({ day, cellState, isToday, holiday, hasNote, dayHabits, isRowStart, isRowEnd, onClick }) {
  const cls = [
    'date-cell', cellState,
    isToday && cellState !== 'start' && cellState !== 'end' ? 'today' : '',
    hasNote ? 'has-note' : '',
    isRowStart ? 'row-start' : '',
    isRowEnd   ? 'row-end'   : '',
  ].filter(Boolean).join(' ')

  return (
    <div className="date-wrapper">
      <motion.button 
        className={cls} 
        onClick={onClick}
        disabled={cellState === 'empty'} 
        tabIndex={cellState === 'empty' ? -1 : 0}
        aria-label={day ? `${day}${holiday ? `, ${holiday}` : ''}` : undefined}
        whileHover={cellState !== 'empty' ? { scale: 1.1, transition: { duration: 0.1 } } : {}}
        whileTap={cellState !== 'empty' ? { scale: 0.95 } : {}}
      >
        {day}
        {isToday && cellState !== 'start' && cellState !== 'end' && <span className="today-pip" />}
        {hasNote  && cellState !== 'start' && cellState !== 'end' && <span className="note-pip" />}
      </motion.button>

      {dayHabits && dayHabits.length > 0 && (
        <div className="habit-dots-row">
          {dayHabits.map(hid => {
            const hd = HABIT_DEFS.find(d => d.id === hid)
            return hd ? <span key={hid} className="habit-tiny" style={{ background: hd.color }} /> : null
          })}
        </div>
      )}

      {holiday && <span className="holiday-label">{holiday}</span>}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// DATE GRID
// ─────────────────────────────────────────────────────────────────────────────

function DateGrid({ year, month, startDate, endDate, notes, habits, country, onSelect }) {
  const hols  = HOLIDAYS[country] || {}
  const today = new Date()
  const first = firstDay(year, month)
  const total = daysInMo(year, month)
  const lo    = startDate && endDate ? Math.min(startDate, endDate) : startDate
  const hi    = startDate && endDate ? Math.max(startDate, endDate) : startDate

  const cells = []
  for (let i = 0; i < first; i++) cells.push(<DateCell key={`e${i}`} cellState="empty" />)

  for (let d = 1; d <= total; d++) {
    const isToday  = d === today.getDate() && month === today.getMonth() && year === today.getFullYear()
    const holiday  = hols[`${month+1}-${d}`]
    const nKey     = dateKey(year, month, d)
    const hasNote  = !!(notes[nKey] && notes[nKey].trim())
    const dayHabits = habits[nKey] || []
    const isStart  = d === startDate
    const isEnd    = endDate ? d === endDate : false
    const inRange  = lo && hi && d > lo && d < hi
    const col      = (first + d - 1) % 7

    let cellState = 'normal'
    if (isStart) cellState = 'start'
    else if (isEnd)   cellState = 'end'
    else if (inRange) cellState = 'in-range'

    cells.push(
      <DateCell key={d} day={d} cellState={cellState} isToday={isToday}
        holiday={holiday} hasNote={hasNote} dayHabits={dayHabits}
        isRowStart={inRange && col === 0} isRowEnd={inRange && col === 6}
        onClick={() => onSelect(d)}
      />
    )
  }

  return (
    <div className="date-panel">
      <div className="days-header">
        {DAY_LABELS.map(l => <span key={l} className="day-label">{l}</span>)}
      </div>
      <motion.div 
        className="dates-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {cells}
      </motion.div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// RANGE BAR
// ─────────────────────────────────────────────────────────────────────────────

function RangeBar({ month, startDate, endDate, onClear }) {
  if (!startDate) return (
    <motion.div 
      className="range-bar empty"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
    >
      Click any date to begin selection
    </motion.div>
  )
  if (!endDate) return (
    <motion.div 
      className="range-bar picking"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <span className="rb-dot s" />
      <span>{MONTHS[month]} {startDate}</span>
      <span className="rb-arrow">→</span>
      <span className="rb-hint">pick end date</span>
      <button className="rb-clear" onClick={onClear} aria-label="Clear selection">✕</button>
    </motion.div>
  )
  const lo   = Math.min(startDate, endDate)
  const hi   = Math.max(startDate, endDate)
  const diff = hi - lo + 1
  return (
    <motion.div 
      className="range-bar selected"
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="rb-dot s" />
      <strong>{MONTHS[month]} {lo}</strong>
      <span className="rb-arrow">→</span>
      <strong>{MONTHS[month]} {hi}</strong>
      <span className="rb-dot e" />
      <span className="rb-count">{diff}d</span>
      <button className="rb-clear" onClick={onClear} aria-label="Clear selection">✕</button>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// NOTES PANEL
// ─────────────────────────────────────────────────────────────────────────────

function NotesPanel({ year, month, startDate, endDate, notes, onSave }) {
  const [tab,   setTab]   = useState('month')
  const [text,  setText]  = useState('')
  const [flash, setFlash] = useState(false)

  function getNoteKey() {
    if (tab === 'month') return `MONTH::${year}-${month}`
    if (startDate && endDate) {
      const lo = Math.min(startDate, endDate), hi = Math.max(startDate, endDate)
      return `RANGE::${dateKey(year,month,lo)}::${dateKey(year,month,hi)}`
    }
    if (startDate) return dateKey(year, month, startDate)
    return `MONTH::${year}-${month}`
  }

  useEffect(() => { setText(notes[getNoteKey()] || '') }, [tab, startDate, endDate, month, year, notes])

  function handleSave() {
    onSave(getNoteKey(), text.trim())
    setFlash(true)
    setTimeout(() => setFlash(false), 1400)
  }

  const ctxLabel = tab === 'month'
    ? `${MONTHS[month]} ${year} — monthly memo`
    : startDate && endDate
      ? `${MONTHS[month]} ${Math.min(startDate,endDate)} – ${Math.max(startDate,endDate)}`
      : startDate ? `${MONTHS[month]} ${startDate}` : 'Select a date or range'

  const recent = Object.entries(notes)
    .filter(([k, v]) => v && v.trim() && (
      k.includes(`${year}-${String(month+1).padStart(2,'0')}`) ||
      k.includes(`MONTH::${year}-${month}`)
    ))
    .slice(-5)

  return (
    <div className="notes-panel">
      <div className="notes-header">
        <div className="notes-title">
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="1" y="0.5" width="11" height="12" rx="1.5"/>
            <line x1="3.5" y1="4" x2="9.5" y2="4"/>
            <line x1="3.5" y1="6.5" x2="9.5" y2="6.5"/>
            <line x1="3.5" y1="9" x2="7" y2="9"/>
          </svg>
          Notes
        </div>
        <div className="notes-controls">
          <div className="tab-group">
            <motion.button 
              className={`ntab${tab==='month'?' active':''}`} 
              onClick={() => setTab('month')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              Month
            </motion.button>
            <motion.button 
              className={`ntab${tab==='sel'?' active':''}`} 
              onClick={() => setTab('sel')}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
            >
              Selection
            </motion.button>
          </div>
          <motion.button 
            className={`save-btn${flash?' saved':''}`} 
            onClick={handleSave}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {flash ? '✓ Saved' : 'Save'}
          </motion.button>
        </div>
      </div>

      <div className="notes-body">
        <div className="notes-main">
          <p className="note-ctx">{ctxLabel}</p>
          <textarea className="notes-ta" value={text}
            onChange={e => setText(e.target.value)}
            placeholder={tab==='month' ? 'Monthly goals, events, reminders…'
              : startDate ? 'Note for this date / range…' : 'Select a date first…'}
          />
          <p className="char-hint">{text.length} chars</p>
        </div>

        {recent.length > 0 && (
          <motion.aside 
            className="notes-sidebar"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="sidebar-hd">Saved this month</p>
            {recent.map(([k, v]) => (
              <motion.button 
                key={k} 
                className="saved-chip" 
                onClick={() => setText(v)} 
                title={v}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="sc-type">
                  {k.startsWith('MONTH') ? 'Monthly' : k.startsWith('RANGE') ? 'Range' : 'Date'}
                </span>
                <span className="sc-preview">{v.length > 40 ? v.slice(0,40)+'…' : v}</span>
              </motion.button>
            ))}
          </motion.aside>
        )}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// HABIT DRAWER
// ─────────────────────────────────────────────────────────────────────────────

function HabitDrawer({ year, month, habits, onToggle, onClose }) {
  const total = daysInMo(year, month)
  const days  = Array.from({ length: total }, (_, i) => i + 1)

  return (
    <motion.div 
      className="drawer-overlay" 
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div 
        className="habit-drawer" 
        onClick={e => e.stopPropagation()}
        role="dialog" 
        aria-modal="true" 
        aria-label="Habit Tracker"
        initial={{ scale: 0.95, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.95, y: 20, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        <div className="drawer-header">
          <span className="drawer-title">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3">
              <circle cx="7" cy="7" r="6"/>
              <path d="M4.5 7l2 2L9.5 5"/>
            </svg>
            Habit Tracker — {MONTHS[month]} {year}
          </span>
          <button className="drawer-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="hg-scroll">
          <div className="hg-table">
            <div className="hg-row hg-header">
              <span className="hg-name" />
              {days.map(d => <span key={d} className="hg-cell hg-day">{d}</span>)}
              <span className="hg-streak-hd">Streak</span>
            </div>

            {HABIT_DEFS.map(hd => {
              const streak = days.reduce((acc, d) => {
                const k = dateKey(year, month, d)
                return acc + ((habits[k] || []).includes(hd.id) ? 1 : 0)
              }, 0)
              return (
                <div key={hd.id} className="hg-row">
                  <span className="hg-name" style={{ color: hd.color }}>{hd.label}</span>
                  {days.map(d => {
                    const k    = dateKey(year, month, d)
                    const done = (habits[k] || []).includes(hd.id)
                    return (
                      <motion.button 
                        key={d}
                        className={`hg-cell hg-tick${done ? ' done' : ''}`}
                        style={done ? { background: hd.color, borderColor: hd.color } : {}}
                        onClick={() => onToggle(k, hd.id)}
                        aria-label={`${hd.label} day ${d}: ${done ? 'done' : 'not done'}`}
                        aria-pressed={done}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        {done ? '✓' : ''}
                      </motion.button>
                    )
                  })}
                  <span className="hg-streak-val" style={{ color: hd.color }}>
                    {streak}d
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        <div className="habit-legend">
          {HABIT_DEFS.map(hd => (
            <span key={hd.id} className="habit-legend-item">
              <span className="hl-dot" style={{ background: hd.color }} />
              {hd.label}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// TOOLBAR
// ─────────────────────────────────────────────────────────────────────────────

function Toolbar({ country, onCountry, onHabit, weekHL, onWeekHL, onPrint }) {
  return (
    <div className="toolbar">
      <div className="tb-left">
        <label className="tb-label" aria-label="Country for holidays">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="6" cy="6" r="5"/>
            <path d="M6 1c0 0-2 2-2 5s2 5 2 5M6 1c0 0 2 2 2 5s-2 5-2 5M1 6h10"/>
          </svg>
          <select className="country-sel" value={country} onChange={e => onCountry(e.target.value)}>
            {COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name}</option>)}
          </select>
        </label>
      </div>
      <div className="tb-right">
        <motion.button 
          className={`tb-btn${weekHL ? ' tb-active' : ''}`} 
          onClick={onWeekHL} 
          title="Toggle week row highlight"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="1" y="3" width="10" height="6" rx="1"/>
            <line x1="1" y1="6" x2="11" y2="6" strokeDasharray="2 2"/>
          </svg>
          Week glow
        </motion.button>
        <motion.button 
          className="tb-btn" 
          onClick={onHabit} 
          title="Habit tracker"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="6" cy="6" r="5"/>
            <path d="M4 6l1.5 1.5L8.5 4"/>
          </svg>
          Habits
        </motion.button>
        <motion.button 
          className="tb-btn" 
          onClick={onPrint} 
          title="Print calendar"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
        >
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
            <rect x="2" y="1" width="8" height="5" rx="0.5"/>
            <rect x="2" y="6" width="8" height="5" rx="0.5"/>
            <circle cx="9.5" cy="8" r="0.8" fill="currentColor" stroke="none"/>
          </svg>
          Print
        </motion.button>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const now = new Date()

  // View
  const [year,  setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  // Selection
  const [startDate, setStartDate] = useState(null)
  const [endDate,   setEndDate]   = useState(null)

  // Persisted data
  const [notes,  setNotes]  = useLS('cal-notes-v2',  {})
  const [habits, setHabits] = useLS('cal-habits-v2', {})

  // UI state
  const [photoIdx,     setPhotoIdx]     = useState(0)
  const [country,      setCountry]      = useState('US')
  const [habitOpen,    setHabitOpen]    = useState(false)
  const [weekHL,       setWeekHL]       = useState(true)
  const [stripVisible, setStripVisible] = useState(false)
  const [currentTheme, setCurrentTheme] = useLS('calendar-theme', 'serene')
  const [direction,    setDirection]    = useState(0)

  const photo = PHOTOS[photoIdx]
  const theme = THEMES.find(t => t.id === currentTheme) || THEMES[0]

  // Apply theme CSS variables
  useEffect(() => {
    const r = document.documentElement
    r.style.setProperty('--accent', theme.accent)
    r.style.setProperty('--accent-l', theme.accentLight)
    r.style.setProperty('--cream', theme.bg)
    r.style.setProperty('--paper', theme.paper)
    r.style.setProperty('--paper-dark', theme.paperDark)
    r.style.setProperty('--ink', theme.ink)
    r.style.setProperty('--ink-mid', theme.inkMid)
  }, [theme])

  // Apply photo accent override
  useEffect(() => {
    const r = document.documentElement
    r.style.setProperty('--accent', photo.accent)
    r.style.setProperty('--accent-l', photo.aLight)
  }, [photoIdx])

  function changeMonth(delta) {
    setDirection(delta)
    setTimeout(() => {
      setMonth(prev => {
        let m = prev + delta
        if (m > 11) { m = 0; setYear(y => y + 1) }
        if (m < 0)  { m = 11; setYear(y => y - 1) }
        return m
      })
      setStartDate(null)
      setEndDate(null)
      setDirection(0)
    }, 150)
  }

  function jumpMonth(mi) {
    const delta = mi > month ? 1 : -1
    setDirection(delta)
    setTimeout(() => { 
      setMonth(mi)
      setStartDate(null)
      setEndDate(null)
      setDirection(0)
    }, 150)
  }

  function selectDate(d) {
    if (!startDate || (startDate && endDate)) {
      setStartDate(d)
      setEndDate(null)
    } else {
      if (d === startDate) setStartDate(null)
      else setEndDate(d)
    }
  }

  function saveNote(key, value) {
    setNotes(prev => { const n = { ...prev }; if (value) n[key] = value; else delete n[key]; return n })
  }

  function toggleHabit(dayKey, habitId) {
    setHabits(prev => {
      const cur  = prev[dayKey] || []
      const next = cur.includes(habitId) ? cur.filter(h => h !== habitId) : [...cur, habitId]
      return { ...prev, [dayKey]: next }
    })
  }

  const monthVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      rotateY: direction > 0 ? -15 : 15,
    }),
    center: {
      x: 0,
      opacity: 1,
      rotateY: 0,
      transition: { type: "spring", stiffness: 300, damping: 30 }
    },
    exit: (direction) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      rotateY: direction > 0 ? 15 : -15,
      transition: { duration: 0.2 }
    })
  }

  return (
    <div className={`app-root${weekHL ? ' week-hl' : ''}`}>
      <div className="grain" aria-hidden="true" />

      <ThemeSlider currentTheme={currentTheme} onThemeChange={setCurrentTheme} />

      <motion.button
        className="strip-toggle"
        onClick={() => setStripVisible(v => !v)}
        aria-expanded={stripVisible}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.98 }}
      >
        {stripVisible ? '▲ Hide months' : '▼ All months'}
      </motion.button>

      <AnimatePresence>
        {stripVisible && (
          <MiniStrip viewYear={year} viewMonth={month} onJump={jumpMonth} />
        )}
      </AnimatePresence>

      <motion.main 
        className="calendar-shell" 
        id="print-area"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <RingsBar />

        <Toolbar
          country={country} onCountry={setCountry}
          onHabit={() => setHabitOpen(true)}
          weekHL={weekHL} onWeekHL={() => setWeekHL(v => !v)}
          onPrint={() => window.print()}
        />

        <div className="calendar-body">
          <HeroPanel
            photo={photo} photoIdx={photoIdx}
            month={month} year={year}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onPhotoChange={() => setPhotoIdx(i => (i + 1) % PHOTOS.length)}
          />

          <div className="right-col">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`${year}-${month}`}
                custom={direction}
                variants={monthVariants}
                initial="enter"
                animate="center"
                exit="exit"
                style={{ width: '100%' }}
              >
                <DateGrid
                  year={year} month={month}
                  startDate={startDate} endDate={endDate}
                  notes={notes} habits={habits}
                  country={country}
                  onSelect={selectDate}
                />
              </motion.div>
            </AnimatePresence>
            <RangeBar
              month={month} startDate={startDate} endDate={endDate}
              onClear={() => { setStartDate(null); setEndDate(null) }}
            />
          </div>
        </div>

        <NotesPanel
          year={year} month={month}
          startDate={startDate} endDate={endDate}
          notes={notes} onSave={saveNote}
        />
      </motion.main>

      <AnimatePresence>
        {habitOpen && (
          <HabitDrawer
            year={year} month={month}
            habits={habits} onToggle={toggleHabit}
            onClose={() => setHabitOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}