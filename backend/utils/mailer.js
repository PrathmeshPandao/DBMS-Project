const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail', // Standard gmail, requires an App Password from Google Account Security
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendInvoiceMail = async (toEmail, customerName, orderId, pdfBuffer) => {
    // If no .env is setup, we safely skip to not crash the server
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.warn('EMAIL_USER and EMAIL_PASS not set in .env. Skipping email logic.');
        return false;
    }

    const mailOptions = {
        from: `"EMS Admin" <${process.env.EMAIL_USER}>`,
        to: toEmail,
        subject: `Your Invoice for Order #ORD-${String(orderId).padStart(5, '0')} is Here!`,
        text: `Hello ${customerName},\n\nGood news! Your order has been placed successfully or its status has been updated to Shipped.\n\nPlease find attached your official PDF invoice.\n\nThank you for your business!`,
        attachments: [
            {
                filename: `Invoice_ORD_${orderId}.pdf`,
                content: pdfBuffer,
                contentType: 'application/pdf'
            }
        ]
    };

    return transporter.sendMail(mailOptions);
};

module.exports = { sendInvoiceMail };
