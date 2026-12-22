const calculateRental = (pricePerDay, startDate, endDate, quantity = 1) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffMs = end.getTime() - start.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 0) {
    throw new Error('End date must be after start date');
  }
  const rentalAmount = pricePerDay * days * quantity;
  return { durationDays: days, rentalAmount };
};

const calculateLateFee = (endDate, returnDate, pricePerDay, quantity = 1) => {
  const end = new Date(endDate);
  const ret = new Date(returnDate);
  if (ret <= end) return 0;
  const lateDays = Math.ceil((ret.getTime() - end.getTime()) / (1000 * 60 * 60 * 24));
  return lateDays * pricePerDay * 1.5 * quantity; // 1.5x daily rate as late fee
};

module.exports = { calculateRental, calculateLateFee };
