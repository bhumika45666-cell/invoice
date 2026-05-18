import { jsPDF } from 'jspdf'

function InvoicePreview({ invoice, onClose, onPrint, onGenerateImage }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount)
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-IN', { year: 'numeric', month: '2-digit', day: '2-digit' })
  }

  const calculateSubtotal = () => {
    return invoice.items.reduce((sum, item) => sum + item.quantity * item.price, 0)
  }

  const calculateTax = () => {
    return calculateSubtotal() * ((invoice.taxRate || 0) / 100)
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax()
  }

  const generatePDF = () => {
    const doc = new jsPDF('p', 'mm', 'a4')
    const pw = 210
    const ph = 297
    const m = 25
    let y = 30

    // Logo
    let logoOffset = 0
    if (invoice.logo) {
      try {
        doc.addImage(invoice.logo, 'PNG', m, y - 5, 25, 25)
        logoOffset = 30
      } catch (e) {}
    }

    // INVOICE title
    doc.setFontSize(36)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('INVOICE', m + logoOffset, y + 10)
    y += 25

    // Invoice details
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text('No:', m + logoOffset, y)
    doc.setFont('helvetica', 'normal')
    doc.text(invoice.number, m + logoOffset + 10, y)
    y += 6

    doc.setFont('helvetica', 'bold')
    doc.text('Date:', m + logoOffset, y)
    doc.setFont('helvetica', 'normal')
    doc.text(formatDate(invoice.createdAt), m + logoOffset + 12, y)
    y += 6

    if (invoice.dueDate) {
      doc.setFont('helvetica', 'bold')
      doc.text('Due Date:', m + logoOffset, y)
      doc.setFont('helvetica', 'normal')
      doc.text(formatDate(invoice.dueDate), m + logoOffset + 18, y)
      y += 6
    }

    y += 10

    // Separator line
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.8)
    doc.line(m, y, pw - m, y)
    y += 10

    // Two columns - save starting Y
    const colStartY = y
    const colWidth = (pw - m * 2 - 10) / 2
    const leftX = m
    const rightX = m + colWidth + 10

    // Column labels
    doc.setFontSize(9)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(60, 60, 60)
    doc.text('Sent to:', leftX, y)
    doc.text('Sent by:', rightX, y)
    y += 3

    // Underlines
    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.5)
    doc.line(leftX, y + 2, leftX + colWidth, y + 2)
    doc.line(rightX, y + 2, rightX + colWidth, y + 2)
    y += 10

    // Client info (left)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text(invoice.clientName, leftX, y)
    y += 5

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)
    if (invoice.clientEmail) {
      doc.text(invoice.clientEmail, leftX, y)
      y += 5
    }
    if (invoice.clientAddress) {
      const addrLines = doc.splitTextToSize(invoice.clientAddress, colWidth)
      doc.text(addrLines, leftX, y)
      y += addrLines.length * 4.5
    }

    // Company info (right) - use saved Y position
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text(invoice.yourName || 'Your Company', rightX, colStartY + 15)

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(60, 60, 60)
    let rightY = colStartY + 20
    if (invoice.yourEmail) {
      doc.text(invoice.yourEmail, rightX, rightY)
      rightY += 5
    }
    if (invoice.yourAddress) {
      const yourAddrLines = doc.splitTextToSize(invoice.yourAddress, colWidth)
      doc.text(yourAddrLines, rightX, rightY)
      rightY += yourAddrLines.length * 4.5
    }

    // Move y past both columns
    y = Math.max(y, rightY) + 10

    // Table
    const tableWidth = pw - m * 2
    const rowH = 9

    const cDesc = m + 2
    const cQty = pw * 0.52
    const cPrice = pw * 0.68
    const cTotal = pw - m - 2

    // Header
    doc.setFillColor(0, 0, 0)
    doc.rect(m, y, tableWidth, rowH, 'F')

    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(255, 255, 255)
    doc.text('Description', cDesc, y + 6)
    doc.text('Quantity', cQty, y + 6, { align: 'center' })
    doc.text('Unit Price', cPrice, y + 6, { align: 'center' })
    doc.text('Amount', cTotal, y + 6, { align: 'right' })

    y += rowH

    // Items
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(40, 40, 40)

    invoice.items.forEach((item, index) => {
      const descW = cQty - cDesc - 2
      const descLines = doc.splitTextToSize(`${index + 1}. ${item.description}`, descW)
      const itemH = Math.max(rowH, descLines.length * 4.5 + 2)

      if (index % 2 === 0) {
        doc.setFillColor(250, 250, 250)
        doc.rect(m, y, tableWidth, itemH, 'F')
      }

      doc.setFontSize(9)
      doc.text(descLines, cDesc, y + 5)
      doc.text(item.quantity.toString(), cQty, y + 5, { align: 'center' })
      doc.text(formatCurrency(item.price), cPrice, y + 5, { align: 'center' })
      doc.text(formatCurrency(item.quantity * item.price), cTotal, y + 5, { align: 'right' })

      doc.setDrawColor(220, 220, 220)
      doc.setLineWidth(0.3)
      doc.line(m, y + itemH, pw - m, y + itemH)

      y += itemH
    })

    // Totals
    y += 8
    const totalsRight = pw - m
    const totalsLabelX = totalsRight - 70

    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(80, 80, 80)
    doc.text('Subtotal:', totalsLabelX, y, { align: 'right' })
    doc.setTextColor(0, 0, 0)
    doc.text(formatCurrency(calculateSubtotal()), totalsRight, y, { align: 'right' })
    y += 6

    if (invoice.taxRate > 0) {
      doc.setTextColor(80, 80, 80)
      doc.text(`Tax (${invoice.taxRate}%):`, totalsLabelX, y, { align: 'right' })
      doc.setTextColor(0, 0, 0)
      doc.text(formatCurrency(calculateTax()), totalsRight, y, { align: 'right' })
      y += 6
    }

    doc.setDrawColor(0, 0, 0)
    doc.setLineWidth(0.5)
    doc.line(totalsLabelX - 5, y, totalsRight, y)
    y += 2

    doc.setFillColor(245, 245, 245)
    doc.rect(totalsLabelX - 5, y, 75, 10, 'F')

    doc.setFont('helvetica', 'bold')
    doc.setTextColor(0, 0, 0)
    doc.text('Total Due:', totalsLabelX, y + 6.5, { align: 'right' })
    doc.text(formatCurrency(calculateTotal()), totalsRight, y + 6.5, { align: 'right' })

    // Notes
    if (invoice.notes) {
      y += 18
      doc.setFontSize(8)
      doc.setFont('helvetica', 'bold')
      doc.setTextColor(80, 80, 80)
      doc.text('Notes:', m, y)
      y += 5

      doc.setFont('helvetica', 'normal')
      const noteLines = doc.splitTextToSize(invoice.notes, tableWidth)
      doc.text(noteLines, m, y)
    }

    doc.save(`${invoice.number}.pdf`)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Invoice Preview</h2>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={onGenerateImage}>Image</button>
            <button className="btn-primary" onClick={generatePDF}>Download PDF</button>
            <button className="btn-secondary" onClick={onPrint}>Print</button>
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="invoice-preview" id="invoice-print">
          <div className="invoice-header">
            <div className="company-info">
              {invoice.logo && <img src={invoice.logo} alt="Company Logo" className="company-logo" />}
              <h1>{invoice.yourName || 'Your Company'}</h1>
              {invoice.yourEmail && <p>{invoice.yourEmail}</p>}
              {invoice.yourAddress && <p>{invoice.yourAddress}</p>}
            </div>
            <div className="invoice-meta">
              <h2>INVOICE</h2>
              <p className="invoice-number">{invoice.number}</p>
              <p>Date: {formatDate(invoice.createdAt)}</p>
              {invoice.dueDate && <p>Due: {formatDate(invoice.dueDate)}</p>}
              <span className={`status-badge status-${invoice.status}`}>{invoice.status.toUpperCase()}</span>
            </div>
          </div>

          <div className="bill-to">
            <h3>Bill To:</h3>
            <p className="client-name">{invoice.clientName}</p>
            {invoice.clientEmail && <p>{invoice.clientEmail}</p>}
            {invoice.clientAddress && <p>{invoice.clientAddress}</p>}
          </div>

          <table className="invoice-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={index}>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.price)}</td>
                  <td>{formatCurrency(item.quantity * item.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="invoice-totals">
            <div className="totals-row">
              <span>Subtotal:</span>
              <span>{formatCurrency(calculateSubtotal())}</span>
            </div>
            {invoice.taxRate > 0 && (
              <div className="totals-row">
                <span>Tax ({invoice.taxRate}%):</span>
                <span>{formatCurrency(calculateTax())}</span>
              </div>
            )}
            <div className="totals-row grand-total">
              <span>Total Due:</span>
              <span>{formatCurrency(calculateTotal())}</span>
            </div>
          </div>

          {invoice.notes && (
            <div className="invoice-notes">
              <h4>Notes:</h4>
              <p>{invoice.notes}</p>
            </div>
          )}

          <div className="invoice-footer">
            <p>Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InvoicePreview
