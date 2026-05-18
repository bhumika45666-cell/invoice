import { useRef, useState } from 'react'

function InvoiceImageGenerator({ invoice, onClose }) {
  const canvasRef = useRef(null)
  const [generatedImage, setGeneratedImage] = useState(null)
  const [loading, setLoading] = useState(false)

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

  const drawCanvas = (logoImg = null) => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    const W = 1600
    const H = 2200
    const M = 100

    canvas.width = W
    canvas.height = H

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)

    let y = M
    let logoOffset = 0

    if (logoImg) {
      ctx.drawImage(logoImg, M, y, 80, 80)
      logoOffset = 90
    }

    ctx.fillStyle = '#000000'
    ctx.font = 'bold 64px Arial'
    ctx.fillText('INVOICE', M + logoOffset, y + 50)
    y += 100

    ctx.font = '24px Arial'
    ctx.fillStyle = '#000000'
    ctx.fillText(`No: ${invoice.number}`, M + logoOffset, y)
    y += 35
    ctx.fillText(`Date: ${formatDate(invoice.createdAt)}`, M + logoOffset, y)
    y += 35
    if (invoice.dueDate) {
      ctx.fillText(`Due Date: ${formatDate(invoice.dueDate)}`, M + logoOffset, y)
      y += 35
    }

    y += 40

    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(M, y)
    ctx.lineTo(W - M, y)
    ctx.stroke()
    y += 50

    const colStartY = y
    const colW = (W - M * 2 - 100) / 2
    const leftX = M
    const rightX = M + colW + 100

    ctx.font = 'bold 22px Arial'
    ctx.fillStyle = '#000000'
    ctx.fillText('Sent to:', leftX, y)
    ctx.fillText('Sent by:', rightX, y)
    y += 30

    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(leftX, y)
    ctx.lineTo(leftX + colW, y)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(rightX, y)
    ctx.lineTo(rightX + colW, y)
    ctx.stroke()
    y += 40

    ctx.font = 'bold 28px Arial'
    ctx.fillStyle = '#000000'
    ctx.fillText(invoice.clientName, leftX, y)
    y += 35

    ctx.font = '22px Arial'
    ctx.fillStyle = '#444444'
    if (invoice.clientEmail) {
      ctx.fillText(invoice.clientEmail, leftX, y)
      y += 30
    }
    if (invoice.clientAddress) {
      ctx.fillText(invoice.clientAddress, leftX, y)
      y += 30
    }

    ctx.font = 'bold 28px Arial'
    ctx.fillStyle = '#000000'
    ctx.fillText(invoice.yourName || 'Your Company', rightX, colStartY + 70)

    ctx.font = '22px Arial'
    ctx.fillStyle = '#444444'
    let rightY = colStartY + 105
    if (invoice.yourEmail) {
      ctx.fillText(invoice.yourEmail, rightX, rightY)
      rightY += 30
    }
    if (invoice.yourAddress) {
      ctx.fillText(invoice.yourAddress, rightX, rightY)
      rightY += 30
    }

    y = Math.max(y, rightY) + 60

    const tableW = W - M * 2
    const rowH = 50

    const cDesc = M + 10
    const cQty = W * 0.48
    const cPrice = W * 0.65
    const cTotal = W - M - 10

    ctx.fillStyle = '#000000'
    ctx.fillRect(M, y, tableW, rowH)

    ctx.font = 'bold 22px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('Description', cDesc, y + 32)
    ctx.textAlign = 'center'
    ctx.fillText('Quantity', cQty, y + 32)
    ctx.fillText('Unit Price', cPrice, y + 32)
    ctx.textAlign = 'right'
    ctx.fillText('Amount', cTotal, y + 32)
    ctx.textAlign = 'left'

    y += rowH

    invoice.items.forEach((item, index) => {
      if (index % 2 === 0) {
        ctx.fillStyle = '#f5f5f5'
        ctx.fillRect(M, y, tableW, rowH)
      }

      ctx.fillStyle = '#000000'
      ctx.font = '22px Arial'
      ctx.fillText(`${index + 1}. ${item.description}`, cDesc, y + 32)
      ctx.textAlign = 'center'
      ctx.fillText(item.quantity.toString(), cQty, y + 32)
      ctx.textAlign = 'right'
      ctx.fillText(formatCurrency(item.price), cPrice, y + 32)
      ctx.fillText(formatCurrency(item.quantity * item.price), cTotal, y + 32)
      ctx.textAlign = 'left'

      ctx.strokeStyle = '#e0e0e0'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(M, y + rowH)
      ctx.lineTo(W - M, y + rowH)
      ctx.stroke()

      y += rowH
    })

    y += 50
    const totalsRight = W - M
    const totalsLabelX = totalsRight - 200

    ctx.font = '22px Arial'
    ctx.fillStyle = '#666666'
    ctx.textAlign = 'right'
    ctx.fillText('Subtotal:', totalsLabelX, y)
    ctx.fillStyle = '#000000'
    ctx.fillText(formatCurrency(calculateSubtotal()), totalsRight, y)
    y += 35

    if (invoice.taxRate > 0) {
      ctx.fillStyle = '#666666'
      ctx.fillText(`Tax (${invoice.taxRate}%):`, totalsLabelX, y)
      ctx.fillStyle = '#000000'
      ctx.fillText(formatCurrency(calculateTax()), totalsRight, y)
      y += 35
    }

    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(totalsLabelX - 10, y)
    ctx.lineTo(totalsRight, y)
    ctx.stroke()

    y += 12

    ctx.fillStyle = '#f5f5f5'
    ctx.fillRect(totalsLabelX - 10, y, 210, 50)

    ctx.font = 'bold 22px Arial'
    ctx.fillStyle = '#000000'
    ctx.textAlign = 'right'
    ctx.fillText('Total Due:', totalsLabelX, y + 32)
    ctx.fillText(formatCurrency(calculateTotal()), totalsRight, y + 32)
    ctx.textAlign = 'left'

    if (invoice.notes) {
      y += 70
      ctx.font = 'bold 22px Arial'
      ctx.fillStyle = '#666666'
      ctx.fillText('Notes:', M, y)
      y += 30
      ctx.font = '20px Arial'
      ctx.fillStyle = '#444444'
      ctx.fillText(invoice.notes, M, y)
    }

    const dataUrl = canvas.toDataURL('image/png')
    setGeneratedImage(dataUrl)
    setLoading(false)
  }

  const generateInvoiceImage = () => {
    setLoading(true)

    if (invoice.logo) {
      const img = new Image()
      img.onload = () => drawCanvas(img)
      img.onerror = () => drawCanvas(null)
      img.src = invoice.logo
    } else {
      drawCanvas(null)
    }
  }

  const downloadImage = () => {
    if (!generatedImage) return
    const link = document.createElement('a')
    link.download = `${invoice.number}-invoice.png`
    link.href = generatedImage
    link.click()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content image-generator-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Generate Invoice Image</h2>
          <div className="modal-actions">
            {generatedImage && (
              <button className="btn-primary" onClick={downloadImage}>Download PNG</button>
            )}
            <button className="btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="generator-content">
          {!generatedImage ? (
            <div className="generator-start">
              <div className="generator-icon"></div>
              <h3>Generate Invoice Image</h3>
              <p>Create a PNG image of your invoice</p>
              <button 
                className="btn-primary generate-btn" 
                onClick={generateInvoiceImage}
                disabled={loading}
              >
                {loading ? 'Generating...' : 'Generate Image'}
              </button>
            </div>
          ) : (
            <div className="generated-preview">
              <img src={generatedImage} alt="Generated Invoice" className="invoice-image" />
              <button className="btn-primary" onClick={downloadImage}>Download PNG</button>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </div>
    </div>
  )
}

export default InvoiceImageGenerator
