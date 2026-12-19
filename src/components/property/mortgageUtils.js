export const DEFAULT_MORTGAGE = {
  downPaymentPct: 20,
  interestRate: 8.5,
  termYears: 20,
}

export const calculateMortgage = (price, downPaymentPct = 20, interestRate = 8.5, termYears = 20) => {
  const safePrice = Math.max(0, Number(price) || 0)
  const clampedDown = Math.min(Math.max(Number(downPaymentPct) || 0, 0), 90)
  const downPaymentAmount = (safePrice * clampedDown) / 100
  const loanAmount = Math.max(0, safePrice - downPaymentAmount)
  const months = Math.max(1, (Number(termYears) || 20) * 12)
  const monthlyRate = Math.max(0, Number(interestRate) || 0) / 100 / 12

  let monthlyPayment = 0
  if (monthlyRate === 0) {
    monthlyPayment = loanAmount / months
  } else {
    const factor = Math.pow(1 + monthlyRate, months)
    monthlyPayment = (loanAmount * monthlyRate * factor) / (factor - 1)
  }

  const totalPayment = monthlyPayment * months
  const totalInterest = Math.max(0, totalPayment - loanAmount)

  return {
    downPaymentAmount,
    loanAmount,
    monthlyPayment,
    totalInterest,
    totalPayment,
    principalShare: totalPayment > 0 ? (loanAmount / totalPayment) * 100 : 100,
    interestShare: totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0,
  }
}
