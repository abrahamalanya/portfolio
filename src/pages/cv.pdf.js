import PDFDocument from 'pdfkit';
import portfolio from '../data/portfolio.json';

export async function GET() {
  const doc = new PDFDocument({ size: 'A4', margin: 36, bufferPages: true, info: { Title: `CV - ${portfolio.introduccion.nombre}` } });
  const chunks = [];
  const pdf = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const left = { x: 36, width: 180 };
  const right = { x: 249, width: doc.page.width - 285 };
  const bottom = doc.page.height - 36;
  const colors = { dark: '#152c42', text: '#334155', accent: '#247791', muted: '#64748b' };

  function heading(text, column) {
    doc.fillColor(colors.accent).font('Helvetica-Bold').fontSize(11).text(text.toUpperCase(), column.x, doc.y, { width: column.width });
    doc.moveTo(column.x, doc.y + 3).lineTo(column.x + column.width, doc.y + 3).lineWidth(0.6).strokeColor('#b8cbd2').stroke();
    doc.y += 12;
  }

  function paragraph(text, column, options = {}) {
    doc.font('Helvetica').fontSize(9).fillColor(colors.text).text(text, column.x, doc.y, { width: column.width, lineGap: 2, ...options });
    doc.moveDown(0.5);
  }

  doc.fillColor(colors.dark).font('Helvetica-Bold').fontSize(20).text(portfolio.introduccion.nombre.toUpperCase(), left.x, 40, { width: left.width });
  doc.y += 20;
  heading('Contacto', left);
  paragraph(portfolio.cv.celular, left, { link: `tel:${portfolio.cv.celular.replace(/\s/g, '')}` });
  paragraph(portfolio.cv.correo, left, { link: `mailto:${portfolio.cv.correo}` });
  paragraph('GitHub', left, { link: portfolio.introduccion.redesSociales.github, underline: true });
  paragraph('LinkedIn', left, { link: portfolio.introduccion.redesSociales.linkedin, underline: true });

  doc.y += 8;
  heading('Resumen', left);
  for (const parrafo of portfolio.sobreMi.versionCorta) paragraph(parrafo, left);

  doc.y += 8;
  heading('Habilidades', left);
  const tecnologias = [...new Set(portfolio.experiencia.flatMap((experiencia) => experiencia.tecnologias))];
  for (const tecnologia of tecnologias) paragraph(`• ${tecnologia}`, left);

  doc.switchToPage(0);
  doc.fillColor(colors.dark).font('Helvetica-Bold').fontSize(18).text(portfolio.introduccion.profesion.toUpperCase(), right.x, 40, { width: right.width });
  doc.y += 20;

  function ensureSpace(height) {
    if (doc.y + height > bottom) {
      doc.addPage();
      doc.x = right.x;
      doc.y = 40;
    }
  }

  function study(estudio) {
    ensureSpace(75);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.dark).text(estudio.titulo, right.x, doc.y, { width: right.width });
    doc.font('Helvetica').fontSize(9).fillColor(colors.muted).text(`${estudio.institucion}${estudio.anio ? ` · ${estudio.anio}` : ''}`, right.x, doc.y, { width: right.width });
    paragraph(estudio.descripcion, right);
  }

  heading('Educación', right);
  portfolio.cv.formacion.forEach(study);
  doc.y += 5;
  ensureSpace(90);
  heading('Cursos', right);
  portfolio.cv.cursos.forEach(study);
  doc.y += 5;
  ensureSpace(110);
  heading('Experiencia', right);

  for (const experiencia of portfolio.experiencia) {
    doc.font('Helvetica-Bold').fontSize(10);
    const titleHeight = doc.heightOfString(experiencia.titulo, { width: right.width });
    doc.font('Helvetica').fontSize(9);
    const descriptionHeight = doc.heightOfString(experiencia.descripcion, { width: right.width, lineGap: 2 });
    const techHeight = doc.heightOfString(experiencia.tecnologias.join(' · '), { width: right.width });
    ensureSpace(titleHeight + descriptionHeight + techHeight + 38);
    doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.dark).text(experiencia.titulo, right.x, doc.y, { width: right.width });
    doc.font('Helvetica').fontSize(9).fillColor(colors.muted).text(experiencia.periodo, right.x, doc.y, { width: right.width });
    doc.y += 3;
    paragraph(experiencia.descripcion, right);
    if (experiencia.tecnologias.length) {
      doc.font('Helvetica').fontSize(8).fillColor(colors.accent).text(experiencia.tecnologias.join(' · '), right.x, doc.y, { width: right.width });
    }
    doc.y += 12;
  }

  doc.end();
  return new Response(await pdf, { headers: { 'Content-Type': 'application/pdf' } });
}
