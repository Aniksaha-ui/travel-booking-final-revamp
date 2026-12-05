/**
 * Invoice PDF export. html2canvas cannot parse every modern CSS color syntax,
 * so computed colors are normalised through a canvas context before capture
 * and restored afterwards.
 */

const PDF_EXPORT_COLOR_PROPERTIES = [
  'background-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'color',
  'fill',
  'outline-color',
  'stroke',
  'text-decoration-color',
]

let pdfColorContext = null

const getPdfColorContext = () => {
  if (typeof document === 'undefined') {
    return null
  }

  if (!pdfColorContext) {
    const canvas = document.createElement('canvas')
    pdfColorContext = canvas.getContext('2d')
  }

  return pdfColorContext
}

const normalizePdfColorValue = (value, fallbackColor = '') => {
  const normalizedValue = String(value ?? '').trim()

  if (
    !normalizedValue ||
    normalizedValue === 'inherit' ||
    normalizedValue === 'initial' ||
    normalizedValue === 'none' ||
    normalizedValue === 'transparent' ||
    normalizedValue === 'unset'
  ) {
    return normalizedValue
  }

  if (normalizedValue === 'currentcolor') {
    return fallbackColor || normalizedValue
  }

  const context = getPdfColorContext()

  if (!context) {
    return normalizedValue
  }

  const previousFillStyle = context.fillStyle

  try {
    context.fillStyle = '#000000'
    context.fillStyle = normalizedValue
    const safeColor = context.fillStyle
    context.fillStyle = previousFillStyle
    return safeColor || normalizedValue
  } catch {
    context.fillStyle = previousFillStyle
    return fallbackColor || normalizedValue
  }
}

export const sanitizeElementColorsForPdf = (rootElement) => {
  if (!rootElement || typeof window === 'undefined') {
    return () => {}
  }

  const nodes = [rootElement, ...rootElement.querySelectorAll('*')]
  const mutations = []

  nodes.forEach((node) => {
    const computedStyle = window.getComputedStyle(node)
    const fallbackColor = normalizePdfColorValue(computedStyle.color)
    const updatedStyles = []

    PDF_EXPORT_COLOR_PROPERTIES.forEach((propertyName) => {
      const currentValue = computedStyle.getPropertyValue(propertyName).trim()
      const normalizedColor = normalizePdfColorValue(currentValue, fallbackColor)

      if (normalizedColor && normalizedColor !== currentValue) {
        updatedStyles.push([propertyName, normalizedColor])
      }
    })

    if (!updatedStyles.length) {
      return
    }

    mutations.push({
      node,
      previousStyle: node.getAttribute('style'),
    })

    updatedStyles.forEach(([propertyName, normalizedColor]) => {
      node.style.setProperty(propertyName, normalizedColor)
    })
  })

  return () => {
    mutations.reverse().forEach(({ node, previousStyle }) => {
      if (previousStyle === null) {
        node.removeAttribute('style')
        return
      }

      node.setAttribute('style', previousStyle)
    })
  }
}

/** Renders `element` to a multi-page A4 PDF and saves it as `fileName`. */
export const exportElementToPdf = async (element, fileName) => {
  const restoreExportStyles = sanitizeElementColorsForPdf(element)

  try {
    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
    const canvas = await html2canvas(element, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      windowWidth: element.scrollWidth,
    })
    const imageData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const imageHeight = (canvas.height * pageWidth) / canvas.width
    let heightLeft = imageHeight
    let position = 0

    pdf.addImage(imageData, 'PNG', 0, position, pageWidth, imageHeight)
    heightLeft -= pageHeight

    while (heightLeft > 0) {
      position -= pageHeight
      pdf.addPage()
      pdf.addImage(imageData, 'PNG', 0, position, pageWidth, imageHeight)
      heightLeft -= pageHeight
    }

    pdf.save(fileName)
  } finally {
    restoreExportStyles()
  }
}
