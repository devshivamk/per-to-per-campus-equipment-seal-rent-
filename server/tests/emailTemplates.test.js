const {
  welcomeEmail,
  loginAlertEmail,
  rentalRequestedRenterEmail,
  rentalRequestedOwnerEmail,
  rentalStatusEmail,
  orderPlacedBuyerEmail,
  orderPlacedSellerEmail,
  orderStatusEmail,
} = require('../utils/emailTemplates');
const sendEmail = require('../utils/sendEmail');

describe('Email Templates & Utility Tests', () => {
  test('welcomeEmail formats student info and escapes HTML', () => {
    const res = welcomeEmail({
      name: 'Shivam <script>alert(1)</script>',
      college: 'AISSMS IOIT',
      branch: 'Computer',
    });

    expect(res.subject).toContain('Welcome to CampusGear');
    expect(res.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(res.html).not.toContain('<script>');
    expect(res.html).toContain('AISSMS IOIT');
  });

  test('loginAlertEmail generates security notification content', () => {
    const res = loginAlertEmail({ name: 'Pranav' });
    expect(res.subject).toContain('Login Notification');
    expect(res.html).toContain('Pranav');
    expect(res.html).toContain('/dashboard');
  });

  test('rentalRequestedRenterEmail and owner email include booking breakdown', () => {
    const renterMail = rentalRequestedRenterEmail({
      renterName: 'Pranav',
      productTitle: 'Arduino Mega Kit',
      startDate: '2026-12-20',
      endDate: '2026-12-23',
      durationDays: 3,
      rentalAmount: 255,
      depositAmount: 750,
      totalAmount: 1005,
      quantity: 1,
      campus: 'Main Campus',
    });

    expect(renterMail.subject).toContain('Arduino Mega Kit');
    expect(renterMail.html).toContain('1,005');
    expect(renterMail.html).toContain('Main Campus');

    const ownerMail = rentalRequestedOwnerEmail({
      ownerName: 'Shivam',
      renterName: 'Pranav',
      renterEmail: 'pranav@gmail.com',
      productTitle: 'Arduino Mega Kit',
      startDate: '2026-12-20',
      endDate: '2026-12-23',
      totalAmount: 1005,
      quantity: 1,
    });

    expect(ownerMail.subject).toContain('New Rental Request');
    expect(ownerMail.html).toContain('pranav@gmail.com');
  });

  test('rentalStatusEmail includes late fee when provided', () => {
    const mail = rentalStatusEmail({
      recipientName: 'Pranav',
      productTitle: 'Casio Calculator',
      status: 'RETURNED',
      message: 'Return confirmed.',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
      lateFee: 120,
    });

    expect(mail.subject).toContain('RETURNED');
    expect(mail.html).toContain('Late Return Fee');
    expect(mail.html).toContain('120');
  });

  test('order emails format buyer, seller, and status updates', () => {
    const buyerMail = orderPlacedBuyerEmail({
      buyerName: 'Pranav',
      productTitle: 'TI-84 Calculator',
      quantity: 1,
      totalAmount: 3800,
      campus: 'Block B',
    });
    expect(buyerMail.subject).toContain('TI-84 Calculator');
    expect(buyerMail.html).toContain('3,800');

    const sellerMail = orderPlacedSellerEmail({
      sellerName: 'Shivam',
      buyerName: 'Pranav',
      productTitle: 'TI-84 Calculator',
      quantity: 1,
      totalAmount: 3800,
    });
    expect(sellerMail.subject).toContain('New Purchase Order');

    const statusMail = orderStatusEmail({
      recipientName: 'Pranav',
      productTitle: 'TI-84 Calculator',
      status: 'READY_FOR_PICKUP',
      totalAmount: 3800,
    });
    expect(statusMail.subject).toContain('READY FOR PICKUP');
  });

  test('isSmtpConfigured returns false for placeholder values', () => {
    const prevUser = process.env.EMAIL_USER;
    const prevPass = process.env.EMAIL_PASS;

    process.env.EMAIL_USER = 'dev@campusgear.com';
    process.env.EMAIL_PASS = 'secret';
    expect(sendEmail.isSmtpConfigured()).toBe(false);

    process.env.EMAIL_USER = 'realuser@gmail.com';
    process.env.EMAIL_PASS = 'abcd efgh ijkl mnop';
    expect(sendEmail.isSmtpConfigured()).toBe(true);

    process.env.EMAIL_USER = prevUser;
    process.env.EMAIL_PASS = prevPass;
  });
});
