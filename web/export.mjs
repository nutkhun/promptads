import { paint } from './artwork.mjs'
const render = async (canvas, p, w) =>
  p.image ? paint(canvas, p, w) : (await import('./render.mjs')).render(canvas, p, w)
import { sizes } from './templates.mjs'

const toBlob = (canvas, format) =>
  new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error('Image unavailable'))),
      format === 'PNG' ? 'image/png' : 'image/jpeg',
      0.96,
    ),
  )

function download(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
export async function exportPoster(project, format, mult) {
  const canvas = document.createElement('canvas')
  const filename = project.name.replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim() || 'Poster'
  if (format === 'ZIP') {
    const { zipSync } = await import('fflate')
    const files = {}
    for (const [size, [label, , width, height]] of sizes.entries()) {
      if (project.brief ? !project.brief.sizes.includes(size) : label === 'A4 Print') continue
      await render(canvas, { ...project, size })
      const image = await toBlob(canvas, 'PNG')
      files[label.replaceAll(' / ', '-') + '-' + width + 'x' + height + '.png'] = new Uint8Array(
        await image.arrayBuffer(),
      )
    }
    download(
      new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }),
      filename + '-posters.zip',
    )
    return
  }
  await render(canvas, project, sizes[project.size][2] * mult)
  const stem = filename + '-' + canvas.width + 'x' + canvas.height
  if (format === 'PDF') {
    const { jsPDF } = await import('jspdf')
    const pdf = new jsPDF({
      orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
      unit: 'pt',
      format: project.size === 6 ? 'a4' : [canvas.width * 0.75, canvas.height * 0.75],
    })
    pdf.addImage(
      canvas.toDataURL('image/jpeg', 0.97),
      'JPEG',
      0,
      0,
      pdf.internal.pageSize.getWidth(),
      pdf.internal.pageSize.getHeight(),
    )
    pdf.save(stem + '.pdf')
  } else download(await toBlob(canvas, format), stem + '.' + format.toLowerCase())
}
