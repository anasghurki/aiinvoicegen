/**
 * Client-side PDF generation & printing utility.
 * Dynamically imports jspdf + html2canvas only when the user clicks Download PDF
 * so initial page loads stay fast and lightweight.
 */
export async function downloadInvoicePdf(element, filename = "invoice.pdf") {
  if (!element) {
    throw new Error("Invoice preview element not found.");
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: element.scrollWidth || 850,
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const printableWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * printableWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;

  pdf.addImage(imgData, "PNG", margin, position, printableWidth, imgHeight, undefined, "FAST");
  heightLeft -= pageHeight - margin * 2;

  while (heightLeft > 1) {
    pdf.addPage();
    position = margin - (imgHeight - heightLeft);
    pdf.addImage(imgData, "PNG", margin, position, printableWidth, imgHeight, undefined, "FAST");
    heightLeft -= pageHeight - margin * 2;
  }

  const safeName = String(filename || "invoice")
    .replace(/[^\w\-_. ]/g, "_")
    .replace(/\.pdf$/i, "");

  pdf.save(`${safeName}.pdf`);
}

export function printInvoiceDocument(invoiceNumber = "invoice") {
  if (typeof window === "undefined") return;
  const prevTitle = document.title;
  const safe = `Invoice-${String(invoiceNumber).replace(/[^\w\-_.() ]/g, "_")}`;
  document.title = safe;
  window.print();
  setTimeout(() => {
    document.title = prevTitle;
  }, 500);
}
