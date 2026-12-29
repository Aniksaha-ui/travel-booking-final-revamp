/**
 * Builds the booking invoice document model (overview, sections, line item,
 * ledger, details, CSV) for trip, package, hotel, visa and other bookings.
 */

const DEFAULT_SEAT_NOTE = 'No seat number is available for this booking.'
const EMPTY_VALUE = '-'
export const ZERO_CURRENCY = 'BDT 0.00'

// Light badge palette (rose/emerald/primary/amber -50 surfaces, -200 borders, -700 text).
const INVOICE_STATUS_STYLES = {
  cancelled: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
    color: '#be123c',
  },
  confirmed: {
    backgroundColor: '#ecfdf5',
    borderColor: '#a7f3d0',
    color: '#047857',
  },
  default: {
    backgroundColor: '#f0f4fa',
    borderColor: '#c1d2eb',
    color: '#264f8f',
  },
  pending: {
    backgroundColor: '#fffbeb',
    borderColor: '#fde68a',
    color: '#b45309',
  },
}

export const resolveInvoiceStatusStyle = (toneClassName = '') => {
  const normalizedTone = String(toneClassName).toLowerCase()

  if (normalizedTone.includes('rose')) {
    return INVOICE_STATUS_STYLES.cancelled
  }

  if (normalizedTone.includes('amber')) {
    return INVOICE_STATUS_STYLES.pending
  }

  if (normalizedTone.includes('emerald')) {
    return INVOICE_STATUS_STYLES.confirmed
  }

  return INVOICE_STATUS_STYLES.default
}

export const isMeaningfulValue = (value) => {
  if (value === undefined || value === null) {
    return false
  }

  const normalizedValue = String(value).trim()

  return Boolean(
    normalizedValue &&
    normalizedValue !== EMPTY_VALUE &&
    normalizedValue !== DEFAULT_SEAT_NOTE &&
    normalizedValue !== ZERO_CURRENCY,
  )
}

const buildItems = (entries = []) =>
  entries.filter(([, value]) => isMeaningfulValue(value)).map(([label, value]) => ({ label, value }))

const countInvoiceSeats = (seatLabel) => {
  if (!isMeaningfulValue(seatLabel)) {
    return 0
  }

  return String(seatLabel)
    .split(',')
    .map((seat) => seat.trim())
    .filter(Boolean).length
}

export const resolveInvoiceTypeKey = (booking, invoice) => {
  if (invoice?.bookingTypeKey && invoice.bookingTypeKey !== 'other') {
    return invoice.bookingTypeKey
  }

  if (booking?.bookingTypeKey && booking.bookingTypeKey !== 'other') {
    return booking.bookingTypeKey
  }

  if (isMeaningfulValue(invoice?.hotelName)) {
    return 'hotel'
  }

  if (isMeaningfulValue(invoice?.packageName)) {
    return 'package'
  }

  if (
    isMeaningfulValue(invoice?.visaName) ||
    isMeaningfulValue(invoice?.applicationNoLabel) ||
    isMeaningfulValue(invoice?.countryName)
  ) {
    return 'visa'
  }

  if (isMeaningfulValue(invoice?.tripName)) {
    return 'trip'
  }

  return 'other'
}

const formatQuantity = (value) => {
  const quantity = Number(value)

  if (!Number.isFinite(quantity) || quantity <= 0) {
    return '1.0000'
  }

  return quantity.toFixed(4)
}

const resolveUnitPriceLabel = (invoice, typeKey) => {
  if (Number(invoice?.priceAmount) > 0) {
    return invoice.priceLabel
  }

  if (typeKey === 'hotel' || typeKey === 'visa' || typeKey === 'car') {
    return invoice.totalPaymentAmountLabel
  }

  return invoice.priceLabel
}

export const buildOverview = (booking, invoice, typeKey) => {
  const seatCount = booking?.seatCount || countInvoiceSeats(invoice.seatNumbersLabel)

  switch (typeKey) {
    case 'trip':
      return {
        eyebrow: 'Trip Invoice',
        highlights: buildItems([
          ['Booked Seats', seatCount ? `${seatCount} seat${seatCount === 1 ? '' : 's'}` : invoice.seatNumbersLabel],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Status', invoice.bookingStatusLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle:
          [invoice.departureTimeLabel, invoice.arrivalTimeLabel].filter(isMeaningfulValue).join(' -> ') ||
          'Seat-based travel booking',
        title: `${invoice.tripName || 'Trip Reservation'}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`,
      }
    case 'package':
      return {
        eyebrow: 'Package Invoice',
        highlights: buildItems([
          ['Booked Seats', seatCount ? `${seatCount} seat${seatCount === 1 ? '' : 's'}` : invoice.seatNumbersLabel],
          ['Linked Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle:
          [invoice.departureTimeLabel, invoice.arrivalTimeLabel].filter(isMeaningfulValue).join(' -> ') ||
          'Bundled travel package reservation',
        title: invoice.packageName || 'Package Reservation',
      }
    case 'hotel':
      return {
        eyebrow: 'Hotel Invoice',
        highlights: buildItems([
          ['Destination', invoice.hotelAddressLabel],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Status', invoice.bookingStatusLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle: invoice.hotelAddressLabel || 'Stay booking confirmation',
        title: invoice.hotelName || 'Hotel Reservation',
      }
    case 'car':
      return {
        eyebrow: 'Car Rental Invoice',
        highlights: buildItems([
          ['Rental Dates', invoice.rentalDatesLabel],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Status', invoice.bookingStatusLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle: invoice.rentalDatesLabel || 'Car rental confirmation',
        title: invoice.carName || 'Car Rental',
      }
    case 'visa':
      return {
        eyebrow: 'Visa Invoice',
        highlights: buildItems([
          ['Country', invoice.countryName],
          ['Application No', invoice.applicationNoLabel],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle:
          [invoice.countryName, invoice.visaTypeLabel].filter(isMeaningfulValue).join(' • ') ||
          'Visa application processing',
        title: invoice.visaName || invoice.packageName || 'Visa Processing',
      }
    default:
      return {
        eyebrow: 'Booking Invoice',
        highlights: buildItems([
          ['Booking Type', invoice.bookingTypeLabel],
          ['Payment Method', invoice.paymentMethodLabel],
          ['Status', invoice.bookingStatusLabel],
          ['Total', invoice.totalPaymentAmountLabel],
        ]),
        subtitle: 'Booking confirmation and payment summary',
        title: invoice.bookingIdLabel,
      }
  }
}

export const buildTypeSections = (booking, invoice, typeKey) => {
  const seatCount = booking?.seatCount || countInvoiceSeats(invoice.seatNumbersLabel)
  const unitPriceLabel = resolveUnitPriceLabel(invoice, typeKey)

  switch (typeKey) {
    case 'trip':
      return [
        {
          items: buildItems([
            ['Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`],
            ['Departure', invoice.departureTimeLabel],
            ['Arrival', invoice.arrivalTimeLabel],
            ['Booked Seats', invoice.seatNumbersLabel],
            ['Passengers', seatCount ? `${seatCount}` : EMPTY_VALUE],
            ['Price per Seat', unitPriceLabel],
          ]),
          title: 'Trip details',
        },
      ]
    case 'package':
      return [
        {
          items: buildItems([
            ['Package', invoice.packageName],
            ['Linked Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`],
            ['Departure', invoice.departureTimeLabel],
            ['Arrival', invoice.arrivalTimeLabel],
            ['Booked Seats', invoice.seatNumbersLabel],
            ['Passengers', seatCount ? `${seatCount}` : EMPTY_VALUE],
            ['Price per Seat', unitPriceLabel],
          ]),
          title: 'Package details',
        },
      ]
    case 'hotel':
      return [
        {
          items: buildItems([
            ['Hotel', invoice.hotelName],
            ['Destination', invoice.hotelAddressLabel],
            ['Booking Type', invoice.bookingTypeLabel],
            ['Stay Charge', unitPriceLabel],
          ]),
          title: 'Stay details',
        },
      ]
    case 'car':
      return [
        {
          items: buildItems([
            ['Car', invoice.carName],
            ['Registration No', invoice.carRegistrationNo],
            ['Rental Dates', invoice.rentalDatesLabel],
            ['Pickup Address', invoice.pickupAddress],
            ['Rental Charge', unitPriceLabel],
          ]),
          title: 'Rental details',
        },
      ]
    case 'visa':
      return [
        {
          items: buildItems([
            ['Visa', invoice.visaName || invoice.packageName],
            ['Country', invoice.countryName],
            ['Visa Type', invoice.visaTypeLabel],
            ['Application No', invoice.applicationNoLabel],
            ['Passport No', invoice.passportNoLabel],
            ['Processing Time', invoice.processingDaysLabel],
            ['Travel Date', invoice.travelDateLabel],
            ['Travel Purpose', invoice.travelPurpose],
            ['Fee Snapshot', invoice.feeSnapshotLabel],
          ]),
          title: 'Visa details',
        },
      ]
    default:
      return [
        {
          items: buildItems([
            ['Booking Type', invoice.bookingTypeLabel],
            ['Booking ID', invoice.bookingIdLabel],
            ['Status', invoice.bookingStatusLabel],
          ]),
          title: 'Booking details',
        },
      ]
  }
}

export const buildLineItem = (booking, invoice, typeKey) => {
  const seatCount = booking?.seatCount || countInvoiceSeats(invoice.seatNumbersLabel)
  const quantityValue = typeKey === 'trip' || typeKey === 'package' ? seatCount || 1 : 1
  const unitPriceLabel = resolveUnitPriceLabel(invoice, typeKey)

  switch (typeKey) {
    case 'trip':
      return {
        description: invoice.tripName || 'Trip Reservation',
        noteLines: buildItems([
          ['Trip ID', invoice.tripIdLabel],
          ['Seats', invoice.seatNumbersLabel],
          ['Timing', [invoice.departureTimeLabel, invoice.arrivalTimeLabel].filter(isMeaningfulValue).join(' -> ')],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(quantityValue),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
    case 'package':
      return {
        description: invoice.packageName || 'Package Reservation',
        noteLines: buildItems([
          ['Linked Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`],
          ['Seats', invoice.seatNumbersLabel],
          ['Schedule', [invoice.departureTimeLabel, invoice.arrivalTimeLabel].filter(isMeaningfulValue).join(' -> ')],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(quantityValue),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
    case 'hotel':
      return {
        description: invoice.hotelName || 'Hotel Reservation',
        noteLines: buildItems([
          ['Destination', invoice.hotelAddressLabel],
          ['Reference', invoice.transactionReference],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(1),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
    case 'car':
      return {
        description: invoice.carName || 'Car Rental',
        noteLines: buildItems([
          ['Registration No', invoice.carRegistrationNo],
          ['Rental Dates', invoice.rentalDatesLabel],
          ['Pickup Address', invoice.pickupAddress],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(1),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
    case 'visa':
      return {
        description: invoice.visaName || invoice.packageName || 'Visa Processing',
        noteLines: buildItems([
          ['Country', invoice.countryName],
          ['Visa Type', invoice.visaTypeLabel],
          ['Application', invoice.applicationNoLabel],
          ['Passport', invoice.passportNoLabel],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(1),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
    default:
      return {
        description: invoice.bookingTypeLabel,
        noteLines: buildItems([
          ['Reference', invoice.transactionReference],
          ['Payment', invoice.paymentMethodLabel],
        ]).map((item) => `${item.label}: ${item.value}`),
        quantityLabel: formatQuantity(1),
        totalLabel: invoice.totalPaymentAmountLabel,
        typeLabel: invoice.bookingTypeLabel,
        unitPriceLabel,
      }
  }
}

export const buildLedgerMeta = (invoice, typeKey) => {
  switch (typeKey) {
    case 'trip':
    case 'package':
      return {
        label: 'Seats',
        value: invoice.seatNumbersLabel,
      }
    case 'hotel':
      return {
        label: 'Destination',
        value: invoice.hotelAddressLabel,
      }
    case 'car':
      return {
        label: 'Rental Dates',
        value: invoice.rentalDatesLabel,
      }
    case 'visa':
      return {
        label: 'Application',
        value: isMeaningfulValue(invoice.applicationNoLabel) ? invoice.applicationNoLabel : invoice.passportNoLabel,
      }
    default:
      return {
        label: 'Context',
        value: invoice.bookingTypeLabel,
      }
  }
}

export const buildAsideDetails = (booking, invoice, orderDateLabel, typeKey) => {
  const baseItems = buildItems([
    ['Customer', invoice.userName],
    ['Order Date', orderDateLabel],
    ['Booking ID', invoice.bookingIdLabel],
    ['Booking Type', invoice.bookingTypeLabel],
    ['Status', invoice.bookingStatusLabel],
    ['Payment Method', invoice.paymentMethodLabel],
    ['Email', invoice.userEmail],
    ['Phone', invoice.userPhone],
    ['Reference', invoice.transactionReference],
  ])

  switch (typeKey) {
    case 'trip':
      return [
        ...baseItems,
        ...buildItems([['Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`]]),
      ]
    case 'package':
      return [
        ...baseItems,
        ...buildItems([
          ['Package', invoice.packageName],
          ['Linked Trip', `${invoice.tripName}${invoice.tripIdLabel ? ` ${invoice.tripIdLabel}` : ''}`],
        ]),
      ]
    case 'hotel':
      return [
        ...baseItems,
        ...buildItems([
          ['Hotel', invoice.hotelName],
          ['Destination', invoice.hotelAddressLabel],
        ]),
      ]
    case 'visa':
      return [
        ...baseItems,
        ...buildItems([
          ['Visa', invoice.visaName || invoice.packageName],
          ['Country', invoice.countryName],
          ['Application No', invoice.applicationNoLabel],
          ['Passport No', invoice.passportNoLabel],
        ]),
      ]
    default:
      return baseItems
  }
}

export const buildPaymentChannels = (invoice) =>
  buildItems([
    ['bKash', invoice.bkash],
    ['Nagad', invoice.nagad],
    ['Card', invoice.card],
  ])

export const buildCsvRows = ({ asideDetails, invoice, ledgerMeta, lineItem, overview, paymentChannels, sections }) => {
  const rows = [['Section', 'Label', 'Value']]

  rows.push(['Overview', 'Title', overview.title])
  rows.push(['Overview', 'Subtitle', overview.subtitle || EMPTY_VALUE])

  overview.highlights
    .filter((item) => item.label !== 'Total')
    .forEach((item) => {
      rows.push(['Overview', item.label, item.value])
    })

  sections.forEach((section) => {
    section.items.forEach((item) => {
      rows.push([section.title, item.label, item.value])
    })
  })

  asideDetails.forEach((item) => {
    rows.push(['Invoice Details', item.label, item.value])
  })

  rows.push(['Payment Details', 'Reference', invoice.transactionReference])
  rows.push(['Payment Details', ledgerMeta.label, ledgerMeta.value])
  rows.push(['Payment Details', 'Payment Method', invoice.paymentMethodLabel])

  paymentChannels.forEach((item) => {
    rows.push(['Payment Channels', item.label, item.value])
  })

  rows.push(['Charge Breakdown', 'Description', lineItem.description])
  rows.push(['Charge Breakdown', 'Booking Type', lineItem.typeLabel])
  rows.push(['Charge Breakdown', 'Quantity', lineItem.quantityLabel])
  rows.push(['Charge Breakdown', 'Unit Price', lineItem.unitPriceLabel])
  rows.push(['Charge Breakdown', 'Subtotal', invoice.totalPaymentAmountLabel])
  rows.push(['Charge Breakdown', 'Tax', ZERO_CURRENCY])
  rows.push(['Charge Breakdown', 'Total', lineItem.totalLabel])

  if (lineItem.noteLines.length) {
    rows.push(['Charge Breakdown', 'Notes', lineItem.noteLines.join(' | ')])
  }

  return rows
}

const escapeCsvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`

export const downloadCsvFile = (rows, fileName) => {
  const csvContent = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
}
