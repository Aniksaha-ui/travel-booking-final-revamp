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

const A4_CAPTURE_WIDTH_PX = 794
const A4_PAGE_MARGIN_MM = 10

/** Renders `element` to a single-page A4 PDF and saves it as `fileName`. */
export const exportElementToPdf = async (element, fileName) => {
  const exportHost = document.createElement('div')
  exportHost.style.position = 'fixed'
  exportHost.style.left = '-10000px'
  exportHost.style.top = '0'
  exportHost.style.width = `${A4_CAPTURE_WIDTH_PX}px`
  exportHost.style.backgroundColor = '#ffffff'
  exportHost.style.zIndex = '-1'
  exportHost.style.pointerEvents = 'none'

  const clone = element.cloneNode(true)
  clone.classList.add('invoice-pdf-export')
  clone.style.width = `${A4_CAPTURE_WIDTH_PX}px`
  clone.style.maxWidth = 'none'
  clone.style.margin = '0'
  clone.style.boxShadow = 'none'
  clone.style.borderRadius = '0'

  exportHost.appendChild(clone)
  document.body.appendChild(exportHost)

  let restoreExportStyles = () => {}

  try {
    await new Promise((resolve) => window.requestAnimationFrame(resolve))
    restoreExportStyles = sanitizeElementColorsForPdf(clone)

    const [{ default: html2canvas }, { default: jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
    const canvas = await html2canvas(clone, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      width: A4_CAPTURE_WIDTH_PX,
      windowWidth: 1024,
    })

    const imageData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const usableWidth = pageWidth - A4_PAGE_MARGIN_MM * 2
    const usableHeight = pageHeight - A4_PAGE_MARGIN_MM * 2
    const fitScale = Math.min(usableWidth / canvas.width, usableHeight / canvas.height)
    const renderWidth = canvas.width * fitScale
    const renderHeight = canvas.height * fitScale
    const offsetX = (pageWidth - renderWidth) / 2
    const offsetY = A4_PAGE_MARGIN_MM

    pdf.addImage(imageData, 'PNG', offsetX, offsetY, renderWidth, renderHeight, undefined, 'FAST')
    pdf.save(fileName)
  } finally {
    restoreExportStyles()
    exportHost.remove()
  }
}
