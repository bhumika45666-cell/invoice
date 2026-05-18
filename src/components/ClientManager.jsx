import { useState } from 'react'

function ClientManager({ clients, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.name) return
    onAdd(form)
    setForm({ name: '', email: '', phone: '', address: '' })
    setShowForm(false)
  }

  return (
    <div className="clients-page">
      <div className="page-header">
        <h1>Clients</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Client'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="client-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Client name"
                required
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="form-group">
              <label>Address</label>
              <input
                type="text"
                value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })}
                placeholder="Full address"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Save Client</button>
        </form>
      )}

      <div className="client-list">
        {clients.length === 0 ? (
          <div className="empty-state">
            <p>No clients yet. Add your first client!</p>
          </div>
        ) : (
          clients.map(client => (
            <div key={client.id} className="client-card">
              <div className="client-info">
                <h3>{client.name}</h3>
                {client.email && <p className="client-email">{client.email}</p>}
                {client.phone && <p>{client.phone}</p>}
                {client.address && <p className="client-address">{client.address}</p>}
              </div>
              <button className="btn-danger" onClick={() => onDelete(client.id)}>Delete</button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ClientManager
