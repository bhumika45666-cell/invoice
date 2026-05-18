import { useState, useEffect } from 'react'

function InvoiceForm({ invoice, clients, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    yourName: '',
    yourEmail: '',
    yourAddress: '',
    logo: '',
    dueDate: '',
    notes: '',
    items: [{ description: '', quantity: 1, price: 0 }],
    taxRate: 0
  })

  useEffect(() => {
    if (invoice) {
      setForm(invoice)
    }
  }, [invoice])

  const handleClientSelect = (clientId) => {
    const client = clients.find(c => c.id === parseInt(clientId))
    if (client) {
      setForm({ ...form, clientName: client.name, clientEmail: client.email, clientAddress: client.address })
    }
  }

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      alert('Logo must be less than 2MB')
      return
    }

    const reader = new FileReader()
    reader.onloadend = () => {
      setForm({ ...form, logo: reader.result })
    }
    reader.readAsDataURL(file)
  }

  const removeLogo = () => {
    setForm({ ...form, logo: '' })
  }

  const addItem = () => {
    setForm({ ...form, items: [...form.items, { description: '', quantity: 1, price: 0 }] })
  }

  const removeItem = (index) => {
    setForm({ ...form, items: form.items.filter((_, i) => i !== index) })
  }

  const updateItem = (index, field, value) => {
    const newItems = [...form.items]
    newItems[index] = { ...newItems[index], [field]: value }
    setForm({ ...form, items: newItems })
  }

  const calculateSubtotal = () => {
    return form.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  }

  const calculateTax = () => {
    return calculateSubtotal() * (form.taxRate / 100)
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax()
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.clientName || form.items.some(i => !i.description)) return
    onSubmit(invoice ? { ...form, id: invoice.id, number: invoice.number, createdAt: invoice.createdAt, status: invoice.status } : form)
  }

  return (
    <div className="invoice-form-page">
      <div className="page-header">
        <h1>{invoice ? 'Edit Invoice' : 'Create New Invoice'}</h1>
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>

      <form onSubmit={handleSubmit} className="invoice-form">
        <div className="form-section">
          <h2>Your Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Your Name *</label>
              <input
                type="text"
                value={form.yourName}
                onChange={e => setForm({ ...form, yourName: e.target.value })}
                placeholder="Your name / Company"
                required
              />
            </div>
            <div className="form-group">
              <label>Your Email</label>
              <input
                type="email"
                value={form.yourEmail}
                onChange={e => setForm({ ...form, yourEmail: e.target.value })}
                placeholder="your@email.com"
              />
            </div>
            <div className="form-group full-width">
              <label>Your Address</label>
              <input
                type="text"
                value={form.yourAddress}
                onChange={e => setForm({ ...form, yourAddress: e.target.value })}
                placeholder="Your address"
              />
            </div>
            <div className="form-group full-width">
              <label>Company Logo</label>
              <div className="logo-upload">
                {form.logo ? (
                  <div className="logo-preview">
                    <img src={form.logo} alt="Company Logo" />
                    <button type="button" className="btn-remove-logo" onClick={removeLogo}>×</button>
                  </div>
                ) : (
                  <label className="logo-upload-btn">
                    <span>📁 Upload Logo</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} />
                  </label>
                )}
                <span className="logo-hint">PNG, JPG up to 2MB</span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Client Details</h2>
          {clients.length > 0 && (
            <div className="form-group">
              <label>Select Existing Client</label>
              <select onChange={e => handleClientSelect(e.target.value)} value="">
                <option value="">-- Select a client --</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <div className="form-grid">
            <div className="form-group">
              <label>Client Name *</label>
              <input
                type="text"
                value={form.clientName}
                onChange={e => setForm({ ...form, clientName: e.target.value })}
                placeholder="Client name"
                required
              />
            </div>
            <div className="form-group">
              <label>Client Email</label>
              <input
                type="email"
                value={form.clientEmail}
                onChange={e => setForm({ ...form, clientEmail: e.target.value })}
                placeholder="client@email.com"
              />
            </div>
            <div className="form-group full-width">
              <label>Client Address</label>
              <input
                type="text"
                value={form.clientAddress}
                onChange={e => setForm({ ...form, clientAddress: e.target.value })}
                placeholder="Client address"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Invoice Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Tax Rate (%)</label>
              <input
                type="number"
                value={form.taxRate}
                onChange={e => setForm({ ...form, taxRate: parseFloat(e.target.value) || 0 })}
                min="0"
                max="100"
                step="0.1"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Line Items</h2>
          <div className="items-header">
            <span className="item-desc">Description</span>
            <span className="item-qty">Qty</span>
            <span className="item-price">Price</span>
            <span className="item-total">Total</span>
            <span></span>
          </div>
          {form.items.map((item, index) => (
            <div key={index} className="item-row">
              <input
                type="text"
                value={item.description}
                onChange={e => updateItem(index, 'description', e.target.value)}
                placeholder="Item description"
                className="item-desc"
                required
              />
              <input
                type="number"
                value={item.quantity}
                onChange={e => updateItem(index, 'quantity', parseInt(e.target.value) || 0)}
                min="1"
                className="item-qty"
              />
              <input
                type="number"
                value={item.price}
                onChange={e => updateItem(index, 'price', parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                className="item-price"
              />
              <span className="item-total">₹{(item.quantity * item.price).toFixed(2)}</span>
              <button type="button" className="btn-remove" onClick={() => removeItem(index)} disabled={form.items.length === 1}>×</button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={addItem}>+ Add Item</button>
        </div>

        <div className="form-section">
          <h2>Notes</h2>
          <textarea
            value={form.notes}
            onChange={e => setForm({ ...form, notes: e.target.value })}
            placeholder="Payment terms, thank you message, etc."
            rows="3"
          />
        </div>

        <div className="invoice-summary">
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>₹{calculateSubtotal().toFixed(2)}</span>
          </div>
          {form.taxRate > 0 && (
            <div className="summary-row">
              <span>Tax ({form.taxRate}%):</span>
              <span>₹{calculateTax().toFixed(2)}</span>
            </div>
          )}
          <div className="summary-row total">
            <span>Total:</span>
            <span>₹{calculateTotal().toFixed(2)}</span>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary">{invoice ? 'Update Invoice' : 'Create Invoice'}</button>
        </div>
      </form>
    </div>
  )
}

export default InvoiceForm
