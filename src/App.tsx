
import { useState, useEffect } from 'react'
import { BookOpen, Plus, Layers, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import './App.css'
import WebApp from '@twa-dev/sdk'

type Card = {
  id: string
  front: string
  back: string
  plural: string
  example: string
}

const initialCards: Card[] = [
  {
    id: '1',
    front: 'die Wohnung',
    back: 'квартира',
    plural: 'die Wohnungen',
    example: 'Ich suche eine Wohnung.'
  },
  {
    id: '2',
    front: 'der Tisch',
    back: 'стол',
    plural: 'die Tische',
    example: 'Das Buch liegt auf dem Tisch.'
  },
  {
    id: '3',
    front: 'das Fenster',
    back: 'окно',
    plural: 'die Fenster',
    example: 'Mach bitte das Fenster auf.'
  }
]

const emptyCard = {
  front: '',
  back: '',
  plural: '',
  example: ''
}

function App() {
    useEffect(() => {
    WebApp.ready()
    WebApp.expand()
  }, [])
  const [cards, setCards] = useState<Card[]>(() => {
    try {
      const saved = localStorage.getItem('wortschatz-cards')
      return saved ? JSON.parse(saved) : initialCards
    } catch {
      return initialCards
    }
  })

  const [page, setPage] = useState('study')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [form, setForm] = useState(emptyCard)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem('wortschatz-cards', JSON.stringify(cards))
  }, [cards])

  const card = cards[currentIndex]

  function nextCard() {
    if (!cards.length) return
    setCurrentIndex((currentIndex + 1) % cards.length)
    setFlipped(false)
  }

  function previousCard() {
    if (!cards.length) return
    setCurrentIndex((currentIndex - 1 + cards.length) % cards.length)
    setFlipped(false)
  }

  function saveCard(e: React.FormEvent) {
    e.preventDefault()

    if (!form.front.trim() || !form.back.trim()) return

    if (editingId) {
      setCards(cards.map(c =>
        c.id === editingId ? { ...form, id: editingId } : c
      ))
    } else {
      setCards([...cards, {
        ...form,
        id: crypto.randomUUID()
      }])
    }

    setForm(emptyCard)
    setEditingId(null)
    setPage('library')
  }

  function editCard(c: Card) {
    setForm({
      front: c.front,
      back: c.back,
      plural: c.plural,
      example: c.example
    })
    setEditingId(c.id)
    setPage('add')
  }

  function deleteCard(id: string) {
    if (!window.confirm('Удалить карточку?')) return
    setCards(cards.filter(c => c.id !== id))
    setCurrentIndex(0)
    setFlipped(false)
  }

  function openAdd() {
    setForm(emptyCard)
    setEditingId(null)
    setPage('add')
  }

  return (
    <div className="app">
      <header>
        <div className="brand">
          <BookOpen size={24} />
          Wortschatz
        </div>
        <span className="level">DE · A1–A2</span>
      </header>

      <nav>
        <button
          className={page === 'study' ? 'active' : ''}
          onClick={() => setPage('study')}
        >
          <BookOpen size={18} /> Учить
        </button>

        <button
          className={page === 'library' ? 'active' : ''}
          onClick={() => setPage('library')}
        >
          <Layers size={18} /> Словарь
        </button>

        <button
          className={page === 'add' ? 'active' : ''}
          onClick={openAdd}
        >
          <Plus size={18} /> Добавить
        </button>
      </nav>

      <main>
        {page === 'study' && (
          <>
            <div className="section-heading">
              <h1>Повторение</h1>
              <span>{cards.length ? currentIndex + 1 : 0} / {cards.length}</span>
            </div>

            {card ? (
              <>
                <div className="progress">
                  <div style={{
                    width: `${(currentIndex + 1) / cards.length * 100}%`
                  }} />
                </div>

                <button
                  className="flashcard"
                  onClick={() => setFlipped(!flipped)}
                >
                  <span className="muted">
                    {flipped ? 'Перевод' : 'Deutsch'}
                  </span>

                  <h2>{flipped ? card.back : card.front}</h2>

                  {flipped && (
                    <>
                      <p className="plural">{card.plural}</p>
                      <p className="example">{card.example}</p>
                    </>
                  )}

                  <span className="hint">
                    Нажми, чтобы перевернуть
                  </span>
                </button>

                <div className="controls">
                  <button onClick={previousCard}>
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    className="primary"
                    onClick={() => setFlipped(!flipped)}
                  >
                    {flipped ? 'Скрыть ответ' : 'Показать ответ'}
                  </button>

                  <button onClick={nextCard}>
                    <ChevronRight size={20} />
                  </button>
                </div>
              </>
            ) : (
              <div className="empty">
                <p>В словаре пока нет карточек.</p>
                <button className="primary" onClick={openAdd}>
                  Добавить слово
                </button>
              </div>
            )}
          </>
        )}

        {page === 'library' && (
          <>
            <div className="section-heading">
              <h1>Мой словарь</h1>
              <span>{cards.length} слов</span>
            </div>

            <div className="word-list">
              {cards.map(c => (
                <div className="word-row" key={c.id}>
                  <div className="word-content">
                    <strong>{c.front}</strong>
                    <p>{c.back}</p>
                  </div>

                  <button onClick={() => editCard(c)} aria-label="Редактировать">
                    <Pencil size={17} />
                  </button>

                  <button onClick={() => deleteCard(c.id)} aria-label="Удалить">
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>

            <button className="primary full" onClick={openAdd}>
              <Plus size={18} /> Добавить слово
            </button>
          </>
        )}

        {page === 'add' && (
          <>
            <h1>{editingId ? 'Редактировать' : 'Новое слово'}</h1>

            <form onSubmit={saveCard}>
              <label>
                Немецкое слово
                <input
                  required
                  placeholder="die Entscheidung"
                  value={form.front}
                  onChange={e => setForm({
                    ...form, front: e.target.value
                  })}
                />
              </label>

              <label>
                Перевод
                <input
                  required
                  placeholder="решение"
                  value={form.back}
                  onChange={e => setForm({
                    ...form, back: e.target.value
                  })}
                />
              </label>

              <label>
                Множественное число
                <input
                  placeholder="die Entscheidungen"
                  value={form.plural}
                  onChange={e => setForm({
                    ...form, plural: e.target.value
                  })}
                />
              </label>

              <label>
                Пример употребления
                <textarea
                  placeholder="Das war eine gute Entscheidung."
                  value={form.example}
                  onChange={e => setForm({
                    ...form, example: e.target.value
                  })}
                />
              </label>

              <button className="primary full" type="submit">
                Сохранить карточку
              </button>
            </form>
          </>
        )}
      </main>

      <footer>Wortschatz · v0.1</footer>
    </div>
  )
}

export default App
