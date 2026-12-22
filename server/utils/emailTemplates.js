const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0);

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const getClientUrl = () => (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

const wrapEmailLayout = ({ title, subtitle, bodyHtml }) => `
  <div style="margin:0;padding:24px;background-color:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#111827;">
    <div style="max-width:600px;margin:0 auto;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <div style="background-color:#4f46e5;padding:24px 28px;color:#ffffff;">
        <div style="font-size:20px;font-weight:700;letter-spacing:-0.01em;">CampusGear</div>
        <div style="font-size:13px;color:#e0e7ff;margin-top:4px;">${escapeHtml(subtitle || 'College Equipment Rental & Sale Platform')}</div>
      </div>
      <div style="padding:28px;">
        <h2 style="margin:0 0 16px 0;font-size:20px;font-weight:700;color:#111827;">${escapeHtml(title)}</h2>
        ${bodyHtml}
      </div>
      <div style="background-color:#f9fafb;padding:16px 28px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">
        This is an automated message from CampusGear. Please do not reply directly to this email.
      </div>
    </div>
  </div>
`;

const ctaButton = (label, path) => {
  const url = `${getClientUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  return `
    <div style="margin:24px 0 8px 0;">
      <a href="${escapeHtml(url)}" style="display:inline-block;background-color:#4f46e5;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">
        ${escapeHtml(label)}
      </a>
    </div>
  `;
};

const detailsTable = (rows) => `
  <table style="width:100%;border-collapse:collapse;margin:16px 0;background-color:#f9fafb;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
    ${rows
      .map(
        ([label, value]) => `
      <tr>
        <td style="padding:10px 14px;font-size:13px;color:#6b7280;border-bottom:1px solid #e5e7eb;width:42%;">${escapeHtml(label)}</td>
        <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#111827;border-bottom:1px solid #e5e7eb;">${escapeHtml(value)}</td>
      </tr>
    `
      )
      .join('')}
  </table>
`;

exports.welcomeEmail = ({ name, college, branch }) => ({
  subject: 'Welcome to CampusGear — Your Account is Ready!',
  html: wrapEmailLayout({
    title: `Welcome to CampusGear, ${name}!`,
    subtitle: 'Account Registration Confirmed',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Thanks for signing up! You can now rent, buy, and list college equipment with verified students on your campus.
      </p>
      ${detailsTable([
        ['Student Name', name],
        ['College', college || 'Not specified'],
        ['Branch / Department', branch || 'Not specified'],
      ])}
      ${ctaButton('Browse Campus Equipment', '/browse')}
    `,
  }),
});

exports.loginAlertEmail = ({ name, loginTime = new Date() }) => ({
  subject: 'CampusGear Login Notification',
  html: wrapEmailLayout({
    title: 'New Sign-In to Your Account',
    subtitle: 'Security & Account Activity',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(name)}, your CampusGear account was just signed in.
      </p>
      ${detailsTable([
        ['Signed In At', new Date(loginTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })],
      ])}
      <p style="font-size:13px;line-height:1.6;color:#6b7280;margin:12px 0 0 0;">
        If this was you, no action is needed. If you did not authorize this login, please reset your password immediately.
      </p>
      ${ctaButton('Go to Dashboard', '/dashboard')}
    `,
  }),
});

exports.rentalRequestedRenterEmail = ({
  renterName,
  productTitle,
  startDate,
  endDate,
  durationDays,
  rentalAmount,
  depositAmount,
  totalAmount,
  quantity,
  campus,
}) => ({
  subject: `Booking Request Submitted: ${productTitle}`,
  html: wrapEmailLayout({
    title: 'Your Rental Booking Request is Pending Approval',
    subtitle: 'Rental Booking Confirmation',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(renterName)}, we have sent your rental request to the equipment owner. You will receive another email once it is approved.
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Pickup Campus', campus || 'On Campus'],
        ['Rental Period', `${formatDate(startDate)} to ${formatDate(endDate)} (${durationDays} days)`],
        ['Quantity', String(quantity || 1)],
        ['Rental Amount', formatINR(rentalAmount)],
        ['Refundable Deposit', formatINR(depositAmount)],
        ['Total Amount', formatINR(totalAmount)],
        ['Status', 'PENDING'],
      ])}
      ${ctaButton('View My Rentals', '/my-rentals')}
    `,
  }),
});

exports.rentalRequestedOwnerEmail = ({
  ownerName,
  renterName,
  renterEmail,
  productTitle,
  startDate,
  endDate,
  totalAmount,
  quantity,
}) => ({
  subject: `New Rental Request for "${productTitle}"`,
  html: wrapEmailLayout({
    title: 'You Have a New Rental Request',
    subtitle: 'Owner Action Required',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(ownerName)}, <strong>${escapeHtml(renterName)}</strong> wants to rent your equipment. Please review and approve or reject the request.
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Requested By', `${renterName}${renterEmail ? ` (${renterEmail})` : ''}`],
        ['Dates', `${formatDate(startDate)} to ${formatDate(endDate)}`],
        ['Quantity', String(quantity || 1)],
        ['Total Amount', formatINR(totalAmount)],
      ])}
      ${ctaButton('Manage Rental Requests', '/owner/rentals')}
    `,
  }),
});

exports.rentalStatusEmail = ({
  recipientName,
  productTitle,
  status,
  message,
  startDate,
  endDate,
  lateFee = 0,
}) => ({
  subject: `Rental Update (${status}): ${productTitle}`,
  html: wrapEmailLayout({
    title: `Rental Booking ${status}`,
    subtitle: 'Rental Status Update',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(recipientName)}, ${escapeHtml(message)}
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Dates', `${formatDate(startDate)} to ${formatDate(endDate)}`],
        ['Current Status', status],
        ...(lateFee > 0 ? [['Late Return Fee', formatINR(lateFee)]] : []),
      ])}
      ${ctaButton('View My Rentals', '/my-rentals')}
    `,
  }),
});

exports.orderPlacedBuyerEmail = ({ buyerName, productTitle, quantity, totalAmount, campus }) => ({
  subject: `Order Placed: ${productTitle}`,
  html: wrapEmailLayout({
    title: 'Purchase Order Confirmed',
    subtitle: 'Order Receipt',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(buyerName)}, your purchase order has been sent to the seller for confirmation.
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Quantity', String(quantity || 1)],
        ['Total Price', formatINR(totalAmount)],
        ['Pickup Location', campus || 'On Campus'],
        ['Status', 'PENDING'],
      ])}
      ${ctaButton('Track My Orders', '/my-orders')}
    `,
  }),
});

exports.orderPlacedSellerEmail = ({ sellerName, buyerName, productTitle, quantity, totalAmount }) => ({
  subject: `New Purchase Order for "${productTitle}"`,
  html: wrapEmailLayout({
    title: 'You Received a New Purchase Order',
    subtitle: 'Seller Action Required',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(sellerName)}, <strong>${escapeHtml(buyerName)}</strong> placed an order to buy your listed equipment.
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Buyer', buyerName],
        ['Quantity', String(quantity || 1)],
        ['Order Total', formatINR(totalAmount)],
      ])}
      ${ctaButton('Manage Sales Orders', '/my-orders')}
    `,
  }),
});

exports.orderStatusEmail = ({ recipientName, productTitle, status, totalAmount }) => ({
  subject: `Order Update (${status.replace(/_/g, ' ')}): ${productTitle}`,
  html: wrapEmailLayout({
    title: `Order ${status.replace(/_/g, ' ')}`,
    subtitle: 'Order Status Update',
    bodyHtml: `
      <p style="font-size:14px;line-height:1.6;color:#374151;margin:0 0 12px 0;">
        Hi ${escapeHtml(recipientName)}, your order for <strong>${escapeHtml(productTitle)}</strong> is now <strong>${escapeHtml(status.replace(/_/g, ' '))}</strong>.
      </p>
      ${detailsTable([
        ['Equipment', productTitle],
        ['Total Amount', formatINR(totalAmount)],
        ['Order Status', status.replace(/_/g, ' ')],
      ])}
      ${ctaButton('View Order Details', '/my-orders')}
    `,
  }),
});
