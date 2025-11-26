import jsPDF from 'jspdf';

interface Recommendation {
  name: string;
  matchPercentage: number;
  description: string;
  features: string[];
  businessValue: string;
  customers?: string[];
  useCases: string[];
  pricing?: string;
}

interface ExportData {
  query: string;
  analysis: string;
  recommendations: Recommendation[];
}

export const exportToPDF = (data: ExportData) => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper function to add text with automatic line breaks
  const addText = (text: string, fontSize: number, isBold: boolean = false) => {
    pdf.setFontSize(fontSize);
    pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
    
    const lines = pdf.splitTextToSize(text, maxWidth);
    
    // Check if we need a new page
    if (yPosition + (lines.length * fontSize * 0.5) > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
    }
    
    pdf.text(lines, margin, yPosition);
    yPosition += lines.length * fontSize * 0.5 + 5;
  };

  // Header
  pdf.setFillColor(199, 70, 52); // Oracle red
  pdf.rect(0, 0, pageWidth, 30, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('ORACLE Solution Finder', margin, 20);
  
  yPosition = 45;
  pdf.setTextColor(0, 0, 0);

  // Query
  addText('PROJETO ANALISADO:', 14, true);
  addText(data.query, 11, false);
  yPosition += 5;

  // Analysis
  addText('ANÁLISE:', 14, true);
  addText(data.analysis, 11, false);
  yPosition += 10;

  // Recommendations
  addText('SOLUÇÕES RECOMENDADAS:', 16, true);
  yPosition += 5;

  data.recommendations.forEach((rec, index) => {
    // Check if we need a new page for this recommendation
    if (yPosition > pageHeight - 100) {
      pdf.addPage();
      yPosition = margin;
    }

    // Recommendation header
    pdf.setFillColor(240, 240, 240);
    pdf.rect(margin - 5, yPosition - 5, maxWidth + 10, 15, 'F');
    
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(199, 70, 52);
    pdf.text(`${index + 1}. ${rec.name}`, margin, yPosition + 5);
    
    // Match percentage
    pdf.setFontSize(12);
    pdf.setTextColor(0, 150, 0);
    pdf.text(`${rec.matchPercentage}% Match`, pageWidth - margin - 30, yPosition + 5);
    
    yPosition += 20;
    pdf.setTextColor(0, 0, 0);

    // Description
    addText(rec.description, 10, false);
    yPosition += 3;

    // Business Value
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0, 100, 0);
    addText('Valor para o Negócio:', 10, true);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(0, 0, 0);
    addText(rec.businessValue, 9, false);
    yPosition += 3;

    // Features
    pdf.setFont('helvetica', 'bold');
    addText('Principais Funcionalidades:', 10, true);
    pdf.setFont('helvetica', 'normal');
    rec.features.forEach((feature) => {
      addText(`• ${feature}`, 9, false);
    });
    yPosition += 3;

    // Use Cases
    pdf.setFont('helvetica', 'bold');
    addText('Casos de Uso:', 10, true);
    pdf.setFont('helvetica', 'normal');
    rec.useCases.forEach((useCase) => {
      addText(`• ${useCase}`, 9, false);
    });
    
    yPosition += 10;
  });

  // Footer
  const timestamp = new Date().toLocaleString('pt-BR');
  pdf.setFontSize(8);
  pdf.setTextColor(150, 150, 150);
  pdf.text(`Gerado em: ${timestamp}`, margin, pageHeight - 10);
  pdf.text('Oracle Solution Finder - Powered by AI', pageWidth - margin - 80, pageHeight - 10);

  // Save
  const filename = `oracle-recommendations-${Date.now()}.pdf`;
  pdf.save(filename);
};

export const copyToClipboard = (data: ExportData) => {
  let text = `ORACLE SOLUTION FINDER\n`;
  text += `${'='.repeat(50)}\n\n`;
  
  text += `PROJETO ANALISADO:\n${data.query}\n\n`;
  text += `ANÁLISE:\n${data.analysis}\n\n`;
  text += `${'='.repeat(50)}\n\n`;
  
  text += `SOLUÇÕES RECOMENDADAS:\n\n`;
  
  data.recommendations.forEach((rec, index) => {
    text += `${index + 1}. ${rec.name} (${rec.matchPercentage}% Match)\n`;
    text += `${'-'.repeat(40)}\n`;
    text += `${rec.description}\n\n`;
    text += `Valor para o Negócio:\n${rec.businessValue}\n\n`;
    text += `Principais Funcionalidades:\n`;
    rec.features.forEach((f) => text += `• ${f}\n`);
    text += `\nCasos de Uso:\n`;
    rec.useCases.forEach((u) => text += `• ${u}\n`);
    text += `\n${'='.repeat(50)}\n\n`;
  });
  
  text += `Gerado em: ${new Date().toLocaleString('pt-BR')}`;
  
  navigator.clipboard.writeText(text);
};
