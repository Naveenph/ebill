// Receipt generation utility for downloading bill receipts as PDF

interface ReceiptData {
    billNo: string;
    userId: string;
    userName: string;
    connectionType: string;
    readingDate: string;
    units: number;
    amount: number;
    paidDate?: string;
    transactionId?: string;
    paymentMethod?: string;
}

export const generateReceipt = (data: ReceiptData) => {
    // Create a new window for printing
    const printWindow = window.open('', '_blank');

    if (!printWindow) {
        alert('Please allow popups to download the receipt');
        return;
    }

    const receiptHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Receipt - ${data.billNo}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Arial', sans-serif;
          padding: 40px;
          background: #f5f5f5;
        }
        
        .receipt {
          max-width: 800px;
          margin: 0 auto;
          background: white;
          padding: 40px;
          border: 2px solid #333;
          box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        
        .header {
          text-align: center;
          border-bottom: 3px double #333;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        
        .header h1 {
          color: #1e40af;
          font-size: 32px;
          margin-bottom: 5px;
        }
        
        .header p {
          color: #666;
          font-size: 14px;
        }
        
        .receipt-title {
          text-align: center;
          background: #1e40af;
          color: white;
          padding: 15px;
          margin: -40px -40px 30px -40px;
          font-size: 24px;
          font-weight: bold;
        }
        
        .info-section {
          margin-bottom: 30px;
        }
        
        .info-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #eee;
        }
        
        .info-label {
          font-weight: bold;
          color: #333;
          width: 40%;
        }
        
        .info-value {
          color: #666;
          width: 60%;
          text-align: right;
        }
        
        .amount-section {
          background: #f8f9fa;
          padding: 20px;
          margin: 30px 0;
          border-radius: 8px;
          border: 2px dashed #1e40af;
        }
        
        .amount-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          font-size: 18px;
        }
        
        .total-amount {
          font-size: 28px;
          font-weight: bold;
          color: #1e40af;
          margin-top: 10px;
          padding-top: 15px;
          border-top: 2px solid #1e40af;
        }
        
        .payment-status {
          text-align: center;
          margin: 30px 0;
        }
        
        .status-badge {
          display: inline-block;
          background: #10b981;
          color: white;
          padding: 12px 30px;
          border-radius: 25px;
          font-size: 18px;
          font-weight: bold;
        }
        
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #333;
          text-align: center;
          color: #666;
          font-size: 12px;
        }
        
        .footer p {
          margin: 5px 0;
        }
        
        .transaction-box {
          background: #fef3c7;
          border: 1px solid #f59e0b;
          padding: 15px;
          margin: 20px 0;
          border-radius: 5px;
        }
        
        .transaction-box strong {
          color: #92400e;
        }
        
        @media print {
          body {
            background: white;
            padding: 0;
          }
          
          .receipt {
            border: none;
            box-shadow: none;
          }
          
          .no-print {
            display: none;
          }
        }
        
        .print-button {
          background: #1e40af;
          color: white;
          border: none;
          padding: 12px 30px;
          font-size: 16px;
          border-radius: 5px;
          cursor: pointer;
          margin: 20px auto;
          display: block;
        }
        
        .print-button:hover {
          background: #1e3a8a;
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <div class="receipt-title">PAYMENT RECEIPT</div>
        
        <div class="header">
          <h1>⚡ EB Billing System</h1>
          <p>Electricity Board - Bill Payment Receipt</p>
        </div>
        
        <div class="payment-status">
          <span class="status-badge">✓ PAID</span>
        </div>
        
        ${data.transactionId ? `
        <div class="transaction-box">
          <strong>Transaction ID:</strong> ${data.transactionId}<br>
          <strong>Payment Method:</strong> ${data.paymentMethod || 'N/A'}
        </div>
        ` : ''}
        
        <div class="info-section">
          <div class="info-row">
            <span class="info-label">Bill Number:</span>
            <span class="info-value">${data.billNo}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">User ID:</span>
            <span class="info-value">${data.userId}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Customer Name:</span>
            <span class="info-value">${data.userName}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Connection Type:</span>
            <span class="info-value">${data.connectionType}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Reading Date:</span>
            <span class="info-value">${new Date(data.readingDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })}</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Units Consumed:</span>
            <span class="info-value">${data.units} kWh</span>
          </div>
          
          <div class="info-row">
            <span class="info-label">Rate per Unit:</span>
            <span class="info-value">₹${(data.amount / data.units).toFixed(2)}/kWh</span>
          </div>
          
          ${data.paidDate ? `
          <div class="info-row">
            <span class="info-label">Payment Date:</span>
            <span class="info-value">${new Date(data.paidDate).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })}</span>
          </div>
          ` : ''}
        </div>
        
        <div class="amount-section">
          <div class="amount-row">
            <span>Subtotal:</span>
            <span>₹${data.amount.toFixed(2)}</span>
          </div>
          <div class="amount-row total-amount">
            <span>Total Amount Paid:</span>
            <span>₹${data.amount.toFixed(2)}</span>
          </div>
        </div>
        
        <div class="footer">
          <p><strong>Thank you for your payment!</strong></p>
          <p>This is a computer-generated receipt and does not require a signature.</p>
          <p>For queries, contact: support@ebbilling.com | Phone: 1800-XXX-XXXX</p>
          <p style="margin-top: 15px; font-size: 10px;">
            Generated on: ${new Date().toLocaleString('en-IN')}
          </p>
        </div>
        
        <button class="print-button no-print" onclick="window.print()">
          🖨️ Print / Save as PDF
        </button>
      </div>
      
      <script>
        // Auto-print on load (optional)
        // window.onload = function() { window.print(); };
      </script>
    </body>
    </html>
  `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
};

export const downloadReceiptAsPDF = (data: ReceiptData) => {
    // This uses the browser's print-to-PDF functionality
    generateReceipt(data);
};
