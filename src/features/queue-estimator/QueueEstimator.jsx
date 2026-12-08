// Feature: Queue estimator - owner 2418986
// Students see "About N minutes". The shop's vendor also sees a small form to update it.
import { useState } from 'react'
import { useQueue, useIsShopOwner } from './useQueue.js'
import { saveQueue, estimateMinutes } from './queueApi.js'

function QueueEstimator({ shopId }) {
  const { queue, loading, error } = useQueue(shopId)
  const { user, isOwner } = useIsShopOwner(shopId)
  const minutes = estimateMinutes(queue)

  return (
    <div className="card" style={{ padding: '1rem', margin: '1rem 0' }}>
      {loading && <p className="muted">Checking the queue...</p>}
      {error && <p className="muted">Cannot load the waiting time right now.</p>}
      {!loading && !error && minutes === null && (
        <p className="muted">Waiting time not set yet.</p>
      )}
      {!loading && !error && minutes !== null && (
        <p>
          Waiting time: about <strong>{minutes} minutes</strong>
          {queue.openOrders > 0 && <span className="muted"> ({queue.openOrders} order(s) ahead)</span>}
        </p>
      )}
      {isOwner && !loading && <QueueEditor shopId={shopId} uid={user.uid} queue={queue} />}
    </div>
  )
}

function QueueEditor({ shopId, uid, queue }) {
  const [prep, setPrep] = useState(queue?.prepMinutes ?? 5)
  const [open, setOpen] = useState(queue?.openOrders ?? 0)
  const [status, setStatus] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('Saving...')
    try {
      await saveQueue(shopId, Number(prep), Number(open), uid)
      setStatus('Saved')
    } catch (err) {
      setStatus('Not saved: ' + err.message)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'end', marginTop: '0.75rem' }}>
      <strong style={{ width: '100%' }}>Vendor: update your queue</strong>
      <label>
        Minutes per order{' '}
        <input type="number" min="1" max="60" value={prep} onChange={(e) => setPrep(e.target.value)} required />
      </label>
      <label>
        Orders waiting{' '}
        <input type="number" min="0" max="100" value={open} onChange={(e) => setOpen(e.target.value)} required />
      </label>
      <button type="submit">Save</button>
      {status && <span className="muted">{status}</span>}
    </form>
  )
}

export default QueueEstimator
