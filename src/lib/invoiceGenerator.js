import jsPDF from 'jspdf';

const COMPANY = {
  name: 'VISH Grocery',
  trn: '100-XXXX-XXXX-XXXX',
  address: 'Dubai, United Arab Emirates',
  email: 'care@example.test',
  phone: '+971 4 XXX XXXX',
};

export function buildInvoiceLines(order) {
  return (order.items || []).map(it => {
    const qty = it.quantity || 1;
    const price = it.price || 0;
    const vat = typeof it.vat === 'number' ? it.vat : price * qty * 0.05;
    return {
      name: it.product_name || it.name || 'Item',
      qty,
      price,
      vat,
      total: price * qty,
    };
  });
}

export function computeTotals(order) {
  const lines = buildInvoiceLines(order);
  const subtotal = order.subtotal ?? lines.reduce((s, l) => s + l.total, 0);
  const vat = order.vat ?? lines.reduce((s, l) => s + l.vat, 0);
  const delivery = order.delivery_fee ?? 0;
  const total = order.total_amount ?? (subtotal + vat + delivery);
  return { lines, subtotal, vat, delivery, total };
}

export function generateInvoicePdf(order) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = margin;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text(COMPANY.name, margin, y); y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(COMPANY.address, margin, y); y += 12;
  doc.text(`TRN: ${COMPANY.trn}`, margin, y); y += 12;
  doc.text(`Tel: ${COMPANY.phone}  ·  Email: ${COMPANY.email}`, margin, y); y += 24;

  doc.setDrawColor(220);
  doc.line(margin, y, 555, y); y += 18;

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('TAX INVOICE', margin, y); y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Invoice #: ${order.order_number || order.id || '-'}`, margin, y); y += 14;
  doc.text(`Date: ${new Date(order.created_date || Date.now()).toLocaleString('en-AE')}`, margin, y); y += 14;
  if (order.customer_name) { doc.text(`Customer: ${order.customer_name}`, margin, y); y += 14; }
  if (order.customer_email) { doc.text(`Email: ${order.customer_email}`, margin, y); y += 14; }
  if (order.address) {
    const a = order.address;
    const line1 = `${a.flat ? a.flat + ', ' : ''}${a.building ? a.building + ', ' : ''}${a.area || ''}`;
    doc.text(`Deliver to: ${line1}, ${a.emirate || ''}`, margin, y); y += 14;
    if (a.phone) { doc.text(`Phone: ${a.phone}`, margin, y); y += 14; }
  }
  if (order.fulfilment_type) {
    doc.text(`Fulfilment: ${order.fulfilment_type}${order.delivery_slot ? '  —  ' + order.delivery_slot : ''}`, margin, y); y += 14;
  }
  y += 8;

  const { lines, subtotal, vat, delivery, total } = computeTotals(order);

  const colXs = [margin, margin + 22, margin + 240, margin + 295, margin + 360, margin + 430];
  const headers = ['#', 'Item', 'Qty', 'Unit (AED)', 'VAT (AED)', 'Total (AED)'];
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  headers.forEach((h, i) => doc.text(h, colXs[i], y));
  y += 6;
  doc.line(margin, y, 555, y); y += 14;

  doc.setFont('helvetica', 'normal');
  lines.forEach((l, idx) => {
    doc.text(String(idx + 1), colXs[0], y);
    doc.text(String(l.name).slice(0, 40), colXs[1], y);
    doc.text(String(l.qty), colXs[2], y);
    doc.text(l.price.toFixed(2), colXs[3], y);
    doc.text(l.vat.toFixed(2), colXs[4], y);
    doc.text(l.total.toFixed(2), colXs[5], y);
    y += 14;
    if (y > 780) { doc.addPage(); y = margin; }
  });

  y += 6;
  doc.line(margin, y, 555, y); y += 16;

  const labelX = 360, valueX = 555;
  doc.text('Subtotal:', labelX, y); doc.text('AED ' + subtotal.toFixed(2), valueX, y, { align: 'right' }); y += 14;
  doc.text('VAT (5%):', labelX, y); doc.text('AED ' + vat.toFixed(2), valueX, y, { align: 'right' }); y += 14;
  doc.text('Delivery:', labelX, y); doc.text('AED ' + delivery.toFixed(2), valueX, y, { align: 'right' }); y += 14;
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', labelX, y); doc.text('AED ' + total.toFixed(2), valueX, y, { align: 'right' }); y += 24;
  doc.setFont('helvetica', 'normal');

  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text('Thank you for shopping with VISH! This is a computer generated invoice and does not require a signature.', margin, y);
  doc.setTextColor(0);

  return doc;
}

export function generateInvoiceTxt(order) {
  const { lines, subtotal, vat, delivery, total } = computeTotals(order);
  let s = '';
  s += `${COMPANY.name}\n${COMPANY.address}\nTRN: ${COMPANY.trn}\nTel: ${COMPANY.phone} | Email: ${COMPANY.email}\n\n`;
  s += `========== TAX INVOICE ==========\n`;
  s += `Invoice # : ${order.order_number || order.id || '-'}\n`;
  s += `Date      : ${new Date(order.created_date || Date.now()).toLocaleString('en-AE')}\n`;
  if (order.customer_name) s += `Customer  : ${order.customer_name}\n`;
  if (order.customer_email) s += `Email     : ${order.customer_email}\n`;
  if (order.address) {
    const a = order.address;
    s += `Deliver to: ${a.flat ? a.flat + ', ' : ''}${a.area || ''}, ${a.emirate || ''}\n`;
  }
  if (order.fulfilment_type) s += `Fulfilment: ${order.fulfilment_type}${order.delivery_slot ? ' - ' + order.delivery_slot : ''}\n`;
  s += `\n`;
  s += `#  Item                                Qty  Unit      VAT       Total\n`;
  s += `-----------------------------------------------------------------\n`;
  lines.forEach((l, i) => {
    s += `${(i + 1).toString().padEnd(3)} ${String(l.name).slice(0, 36).padEnd(37)} ${String(l.qty).padEnd(4)} ${(l.price.toFixed(2)).padEnd(9)} ${(l.vat.toFixed(2)).padEnd(9)} ${(l.total.toFixed(2))}\n`;
  });
  s += `-----------------------------------------------------------------\n`;
  s += `Subtotal : AED ${subtotal.toFixed(2)}\n`;
  s += `VAT 5%   : AED ${vat.toFixed(2)}\n`;
  s += `Delivery : AED ${delivery.toFixed(2)}\n`;
  s += `TOTAL    : AED ${total.toFixed(2)}\n\n`;
  s += `Thank you for shopping with VISH!\n`;
  return s;
}

export function downloadInvoicePdf(order) {
  const doc = generateInvoicePdf(order);
  doc.save(`VISH-Invoice-${order.order_number || 'order'}.pdf`);
}

export function downloadInvoiceTxt(order) {
  const text = generateInvoiceTxt(order);
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `VISH-Invoice-${order.order_number || 'order'}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}