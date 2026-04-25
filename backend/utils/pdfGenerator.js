const PDFDocument = require('pdfkit');

function buildInvoicePdf(orderData, callback) {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers = [];

    // Collect data chunks from PDF generation
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        callback(pdfData);
    });

    // --- Header ---
    doc.fontSize(24).font('Helvetica-Bold').text('EMS INVOICE', { align: 'right' });
    doc.fontSize(10).font('Helvetica').text('E-Commerce Management System', { align: 'right' });
    doc.moveDown();

    // --- Customer & Order Info ---
    doc.fontSize(12).font('Helvetica-Bold').text('Billed To:');
    doc.font('Helvetica').text(orderData.customer_name);
    doc.text(orderData.Email);
    doc.moveDown();

    doc.font('Helvetica-Bold').text(`Order Number: #ORD-${String(orderData.Order_ID).padStart(5, '0')}`);
    doc.font('Helvetica').text(`Order Date: ${orderData.Order_Date}`);
    doc.text(`Status: ${orderData.Order_Status}`);
    doc.moveDown(2);

    // --- Items Table Header ---
    let y = doc.y;
    doc.font('Helvetica-Bold');
    doc.text('Item', 50, y);
    doc.text('Qty', 350, y);
    doc.text('Unit Price', 400, y);
    doc.text('Line Total', 480, y);
    
    y += 15;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;

    // --- Items ---
    doc.font('Helvetica');
    for (const item of orderData.items) {
        doc.text(item.Product_Name, 50, y, { width: 280 });
        doc.text(String(item.Quantity_Ordered), 350, y);
        doc.text(`Rs. ${parseFloat(item.Price).toFixed(2)}`, 400, y);
        doc.text(`Rs. ${(item.Quantity_Ordered * item.Price).toFixed(2)}`, 480, y);
        
        y += 20;
    }

    y += 10;
    doc.moveTo(350, y).lineTo(550, y).stroke();
    y += 10;

    // --- Totals ---
    doc.font('Helvetica-Bold');
    doc.text('Grand Total:', 400, y);
    doc.text(`Rs. ${parseFloat(orderData.TotalAmount).toFixed(2)}`, 480, y);

    // --- Footer ---
    doc.moveDown(4);
    doc.font('Helvetica-Oblique').fontSize(10).text('Thank you for shopping with EMS.', { align: 'center' });

    doc.end();
}

module.exports = { buildInvoicePdf };
