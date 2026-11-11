"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { axiosClient } from '@/http/axios'
import { toast } from 'sonner'
import { reachMetrikaGoal } from '@/components/helpers/metrika'

const plural = (n, f) => { const m = n % 10, h = n % 100; return h >= 11 && h <= 14 ? f[2] : m === 1 ? f[0] : m >= 2 && m <= 4 ? f[1] : f[2] }
const dateOf = (d) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })

export function Stars({ value, size = 14 }) {
  return (
    <span className="stars" role="img" aria-label={`Оценка ${value.toFixed(1)} из 5`}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8z" fill={value >= i - 0.25 ? '#F5B400' : value >= i - 0.75 ? '#F8D372' : '#D5DAE2'} />
        </svg>
      ))}
    </span>
  )
}

// published reviews and answered questions of a product (ws-b /review, /question)
export function useProductFeedback(slug) {
  const [data, setData] = useState({ reviews: [], questions: [], loaded: false })
  const load = useCallback(() => {
    if (!slug) return
    Promise.all([
      axiosClient.get('/review', { params: { slug, limit: 50 } }).then(r => r.data).catch(() => []),
      axiosClient.get('/question', { params: { slug, limit: 50 } }).then(r => r.data).catch(() => []),
    ]).then(([reviews, questions]) => setData({ reviews: reviews || [], questions: questions || [], loaded: true }))
  }, [slug])
  useEffect(() => { load() }, [load])
  return data
}

const avg = (rv) => (rv.length ? rv.reduce((a, r) => a + r.rating, 0) / rv.length : 0)

// "★ 4,8 · 12 отзывов" under the product title (v2.html rateLine)
export function RateLine({ reviews, loaded }) {
  if (!loaded) return null
  const go = () => document.getElementById('p-rev')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  if (!reviews.length) return <button type="button" className="rate-l" onClick={go}>Нет отзывов · оставить первый</button>
  const v = avg(reviews)
  return (
    <button type="button" className="rate-l" onClick={go} style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}>
      <Stars value={v} /><b>{v.toFixed(1).replace('.', ',')}</b><span>{reviews.length} {plural(reviews.length, ['отзыв', 'отзыва', 'отзывов'])}</span>
    </button>
  )
}

export default function ProductReviews({ item, feedback }) {
  const { reviews, questions, loaded } = feedback
  const [rate, setRate] = useState(5)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [question, setQuestion] = useState('')
  const [rMsg, setRMsg] = useState('')
  const [qMsg, setQMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const sendReview = async (e) => {
    e.preventDefault()
    setRMsg('')
    if (!name.trim() || text.trim().length < 5) { setRMsg('Укажите имя и напишите пару слов об отзыве'); return }
    setBusy(true)
    try {
      await axiosClient.post('/review', { productName: item.title, productSlug: String(item.slug || '').split('?')[0], author: name.trim(), rating: rate, text: text.trim() })
      reachMetrikaGoal('review_success')
      setText('')
      toast.success('Спасибо за отзыв! Он появится после проверки')
    } catch { setRMsg('Не удалось отправить отзыв. Попробуйте ещё раз.') }
    finally { setBusy(false) }
  }

  const sendQuestion = async (e) => {
    e.preventDefault()
    setQMsg('')
    if (question.trim().length < 5) { setQMsg('Напишите вопрос'); return }
    setBusy(true)
    try {
      await axiosClient.post('/question', { productName: item.title, productSlug: String(item.slug || '').split('?')[0], question: question.trim() })
      setQuestion('')
      toast.success('Вопрос отправлен — ответ появится на странице товара')
    } catch { setQMsg('Не удалось отправить вопрос. Попробуйте ещё раз.') }
    finally { setBusy(false) }
  }

  return (
    <>
      <section className="psec" id="p-rev">
        <div className="ps-h">
          <h2>Отзывы</h2>
          {reviews.length > 0 && <span className="rate-big"><Stars value={avg(reviews)} size={20} /><b>{avg(reviews).toFixed(1).replace('.', ',')}</b><span>{reviews.length} {plural(reviews.length, ['отзыв', 'отзыва', 'отзывов'])}</span></span>}
        </div>
        {reviews.length ? (
          <div className="revs">
            {reviews.map(r => (
              <figure className="rv" key={r.id}>
                <div className="rv-h"><b>{r.author}</b><Stars value={r.rating} /><span>{dateOf(r.createdAt)}</span></div>
                <blockquote>{r.text}</blockquote>
                {r.reply && <blockquote style={{ borderLeft: '3px solid var(--accent)', paddingLeft: 12, margin: 0, color: 'var(--muted)' }}><b style={{ color: 'var(--ink)' }}>Whale Store:</b> {r.reply}</blockquote>}
              </figure>
            ))}
          </div>
        ) : <p className="muted">{loaded ? 'Отзывов пока нет. Купили этот товар у нас? Расскажите, как он вам.' : 'Загружаем…'}</p>}
        <form className="mini-f" onSubmit={sendReview} noValidate>
          <b>Оставить отзыв</b>
          <div className="rate-in" role="radiogroup" aria-label="Оценка">
            {[5, 4, 3, 2, 1].map(n => (
              <React.Fragment key={n}>
                <input type="radio" name="r" id={`r${n}`} value={n} checked={rate === n} onChange={() => setRate(n)} />
                <label htmlFor={`r${n}`} title={String(n)}>★</label>
              </React.Fragment>
            ))}
          </div>
          <div className="mf-row"><label className="field" htmlFor="rn">Имя<input id="rn" value={name} onChange={(e) => setName(e.target.value)} placeholder="Как вас зовут" /></label></div>
          <label className="field" htmlFor="rt">Отзыв<textarea id="rt" value={text} onChange={(e) => setText(e.target.value)} placeholder="Что понравилось, что нет" /></label>
          <button className="btn btn-ink" type="submit" disabled={busy} style={{ alignSelf: 'flex-start' }}>Опубликовать</button>
          <span className="fine" role="status" style={{ color: '#B3261E' }}>{rMsg}</span>
        </form>
      </section>

      <section className="psec" id="p-qa">
        <h2>Вопросы и ответы</h2>
        {questions.length ? (
          <div className="qa">
            {questions.map(x => <div className="qa-i" key={x.id}><b>{x.question}</b><span>{x.answer || 'Ответ менеджера появится здесь — обычно в течение часа.'}</span></div>)}
          </div>
        ) : <p className="muted">{loaded ? 'Пока вопросов нет. Спросите — менеджер ответит здесь, а ответ увидят и другие покупатели.' : 'Загружаем…'}</p>}
        <form className="mini-f" onSubmit={sendQuestion} noValidate>
          <div className="mf-row">
            <label className="field" htmlFor="qq">Ваш вопрос<input id="qq" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Например: подойдёт ли российская SIM?" /></label>
            <button className="btn btn-ink" type="submit" disabled={busy} style={{ alignSelf: 'flex-end' }}>Спросить</button>
          </div>
          <span className="fine" role="status" style={{ color: '#B3261E' }}>{qMsg}</span>
        </form>
      </section>
    </>
  )
}
