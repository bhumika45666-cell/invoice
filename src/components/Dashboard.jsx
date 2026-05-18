function Dashboard({ invoices, allInvoices, totalRevenue, pendingAmount, onDelete, onPreview, onEdit, onDuplicate, onStatusChange, onNew, onGenerateImage, searchTerm, onSearchChange, filterStatus, onFilterChange }) {
  const getStatusClass = (status) => `status-badge status-${status}`

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
  }

  const calculateTotal = (invoice) => {
    const subtotal = invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
    const tax = subtotal * ((invoice.taxRate || 0) / 100)
    return subtotal + tax
  }

  const monthlyData = (() => {
    const months = {}
    allInvoices.forEach(inv => {
      const month = new Date(inv.createdAt).toLocaleString('en-IN', { month: 'short' })
      if (!months[month]) months[month] = { paid: 0, pending: 0 }
      const total = inv.items.reduce((s, item) => s + item.quantity * item.price, 0)
      months[month][inv.status] += total
    })
    return Object.entries(months).slice(-6)
  })()

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-info">
            <span className="stat-label">Total Invoices</span>
            <span className="stat-value">{allInvoices.length}</span>
          </div>
        </div>
        <div className="stat-card success">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <span className="stat-label">Revenue Collected</span>
            <span className="stat-value">{formatCurrency(totalRevenue)}</span>
          </div>
        </div>
        <div className="stat-card warning">
          <div className="stat-icon">⏳</div>
          <div className="stat-info">
            <span className="stat-label">Pending Amount</span>
            <span className="stat-value">{formatCurrency(pendingAmount)}</span>
          </div>
        </div>
        <div className="stat-card info">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <span className="stat-label">Paid / Total</span>
            <span className="stat-value">{allInvoices.filter(i => i.status === 'paid').length} / {allInvoices.length}</span>
          </div>
        </div>
      </div>

      {monthlyData.length > 0 && (
        <div className="chart-section">
          <h2>Monthly Overview</h2>
          <div className="chart-container">
            {monthlyData.map(([month, data]) => {
              const maxVal = Math.max(...monthlyData.map(([, d]) => Math.max(d.paid, d.pending)), 1)
              const paidHeight = (data.paid / maxVal) * 150
              const pendingHeight = (data.pending / maxVal) * 150
              return (
                <div key={month} className="chart-bar">
                  <div className="bar-group">
                    <div className="bar paid" style={{ height: `${paidHeight}px` }} title={`Paid: ${formatCurrency(data.paid)}`}></div>
                    <div className="bar pending" style={{ height: `${pendingHeight}px` }} title={`Pending: ${formatCurrency(data.pending)}`}></div>
                  </div>
                  <span className="bar-label">{month}</span>
                </div>
              )
            })}
          </div>
          <div className="chart-legend">
            <span className="legend-item"><span className="legend-dot paid"></span> Paid</span>
            <span className="legend-item"><span className="legend-dot pending"></span> Pending</span>
          </div>
        </div>
      )}

      <div className="invoices-section">
        <div className="section-header">
          <h2>Invoices</h2>
          <button className="btn-primary" onClick={onNew}>+ New Invoice</button>
        </div>

        <div className="filters-bar">
          <input
            type="text"
            className="search-input"
            placeholder="🔍 Search by client name or invoice number..."
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
          />
          <select className="filter-select" value={filterStatus} onChange={e => onFilterChange(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {invoices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h3>{searchTerm || filterStatus !== 'all' ? 'No matching invoices' : 'No invoices yet'}</h3>
            <p>{searchTerm || filterStatus !== 'all' ? 'Try adjusting your filters' : 'Create your first invoice to get started'}</p>
            {!searchTerm && filterStatus === 'all' && (
              <button className="btn-primary" onClick={onNew}>Create Invoice</button>
            )}
          </div>
        ) : (
          <div className="invoice-table">
            <div className="table-header">
              <span>Invoice #</span>
              <span>Client</span>
              <span>Date</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {invoices.slice().reverse().map(invoice => (
              <div key={invoice.id} className="table-row">
                <span className="invoice-number">{invoice.number}</span>
                <span className="client-name">{invoice.clientName}</span>
                <span>{formatDate(invoice.createdAt)}</span>
                <span className="amount">{formatCurrency(calculateTotal(invoice))}</span>
                <span>
                  <select
                    className={getStatusClass(invoice.status)}
                    value={invoice.status}
                    onChange={e => onStatusChange(invoice.id, e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </span>
                <span className="actions">
                  <button className="btn-icon" onClick={() => onPreview(invoice)} title="Preview">👁</button>
                  <button className="btn-icon" onClick={() => onGenerateImage(invoice)} title="Generate Image">📸</button>
                  <button className="btn-icon" onClick={() => onDuplicate(invoice)} title="Duplicate">📋</button>
                  <button className="btn-icon" onClick={() => onEdit(invoice)} title="Edit">✏️</button>
                  <button className="btn-icon" onClick={() => onDelete(invoice.id)} title="Delete">🗑</button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
