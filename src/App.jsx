import { useState, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import InvoiceForm from './components/InvoiceForm'
import InvoicePreview from './components/InvoicePreview'
import InvoiceImageGenerator from './components/InvoiceImageGenerator'
import ClientManager from './components/ClientManager'

function App() {
  const [user, setUser] = useState(null)
  const [view, setView] = useState('dashboard')
  const [invoices, setInvoices] = useState([])
  const [clients, setClients] = useState([])
  const [editingInvoice, setEditingInvoice] = useState(null)
  const [previewInvoice, setPreviewInvoice] = useState(null)
  const [imageGenInvoice, setImageGenInvoice] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
    if (currentUser) {
      setUser(currentUser)
    }
  }, [])

  useEffect(() => {
    if (!user) return
    const savedInvoices = JSON.parse(localStorage.getItem(`invoices_${user.id}`) || '[]')
    const savedClients = JSON.parse(localStorage.getItem(`clients_${user.id}`) || '[]')
    setInvoices(savedInvoices)
    setClients(savedClients)
  }, [user])

  useEffect(() => {
    if (!user) return
    localStorage.setItem(`invoices_${user.id}`, JSON.stringify(invoices))
  }, [invoices, user])

  useEffect(() => {
    if (!user) return
    localStorage.setItem(`clients_${user.id}`, JSON.stringify(clients))
  }, [clients, user])

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser)
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setUser(null)
    setInvoices([])
    setClients([])
    setView('dashboard')
  }

  const addInvoice = (invoice) => {
    const newInvoice = {
      ...invoice,
      id: Date.now(),
      number: `INV-${String(invoices.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
      status: 'pending'
    }
    setInvoices([...invoices, newInvoice])
    setView('dashboard')
  }

  const updateInvoice = (updated) => {
    setInvoices(invoices.map(inv => inv.id === updated.id ? updated : inv))
    setEditingInvoice(null)
    setView('dashboard')
  }

  const deleteInvoice = (id) => {
    setInvoices(invoices.filter(inv => inv.id !== id))
  }

  const duplicateInvoice = (invoice) => {
    const newInvoice = {
      ...invoice,
      id: Date.now(),
      number: `INV-${String(invoices.length + 1).padStart(4, '0')}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
      items: invoice.items.map(item => ({ ...item }))
    }
    setInvoices([...invoices, newInvoice])
  }

  const updateStatus = (id, status) => {
    setInvoices(invoices.map(inv => inv.id === id ? { ...inv, status } : inv))
  }

  const addClient = (client) => {
    const newClient = { ...client, id: Date.now() }
    setClients([...clients, newClient])
  }

  const deleteClient = (id) => {
    setClients(clients.filter(c => c.id !== id))
  }

  const exportData = () => {
    const data = {
      invoices,
      clients,
      exportedAt: new Date().toISOString(),
      user: user.name
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `invoicepro-backup-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.number.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || inv.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const totalRevenue = invoices
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => {
      const subtotal = i.items.reduce((s, item) => s + item.quantity * item.price, 0)
      return sum + subtotal + subtotal * ((i.taxRate || 0) / 100)
    }, 0)

  const pendingAmount = invoices
    .filter(i => i.status === 'pending')
    .reduce((sum, i) => {
      const subtotal = i.items.reduce((s, item) => s + item.quantity * item.price, 0)
      return sum + subtotal + subtotal * ((i.taxRate || 0) / 100)
    }, 0)

  if (!user) {
    return <Auth onLogin={handleLogin} />
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand" onClick={() => setView('dashboard')}>
          <span className="logo">📄</span>
          <span className="brand-name">InvoicePro</span>
        </div>
        <div className="nav-links">
          <button className={view === 'dashboard' ? 'active' : ''} onClick={() => setView('dashboard')}>Dashboard</button>
          <button className={view === 'create' ? 'active' : ''} onClick={() => { setEditingInvoice(null); setView('create') }}>New Invoice</button>
          <button className={view === 'clients' ? 'active' : ''} onClick={() => setView('clients')}>Clients</button>
          <div className="user-menu">
            <span className="user-name">{user.name}</span>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        {view === 'dashboard' && (
          <Dashboard
            invoices={filteredInvoices}
            allInvoices={invoices}
            totalRevenue={totalRevenue}
            pendingAmount={pendingAmount}
            onDelete={deleteInvoice}
            onPreview={setPreviewInvoice}
            onEdit={(inv) => { setEditingInvoice(inv); setView('create') }}
            onDuplicate={duplicateInvoice}
            onStatusChange={updateStatus}
            onNew={() => setView('create')}
            onGenerateImage={(inv) => { setImageGenInvoice(inv) }}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterStatus={filterStatus}
            onFilterChange={setFilterStatus}
          />
        )}
        {view === 'create' && (
          <InvoiceForm
            invoice={editingInvoice}
            clients={clients}
            onSubmit={editingInvoice ? updateInvoice : addInvoice}
            onCancel={() => setView('dashboard')}
          />
        )}
        {view === 'clients' && (
          <ClientManager
            clients={clients}
            onAdd={addClient}
            onDelete={deleteClient}
          />
        )}
        {previewInvoice && (
          <InvoicePreview
            invoice={previewInvoice}
            onClose={() => setPreviewInvoice(null)}
            onPrint={() => window.print()}
            onGenerateImage={() => { setImageGenInvoice(previewInvoice); setPreviewInvoice(null) }}
          />
        )}
        {imageGenInvoice && (
          <InvoiceImageGenerator
            invoice={imageGenInvoice}
            onClose={() => setImageGenInvoice(null)}
          />
        )}
      </main>
    </div>
  )
}

export default App
