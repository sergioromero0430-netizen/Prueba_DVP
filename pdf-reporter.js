// pdf-reporter.js
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

class PDFReporter {
  constructor(options = {}) {
    this.options = {
      outputFolder: options.outputFolder || 'reports/pdf-reports',
      reportName: options.reportName || 'test-report'
    };
  }

  onBegin(config, suite) {
    this.startTime = new Date();
    this.totalTests = 0;
    this.passedTests = 0;
    this.failedTests = 0;
    this.skippedTests = 0;
    this.testResults = [];
    
    // Crear directorio de salida si no existe
    if (!fs.existsSync(this.options.outputFolder)) {
      fs.mkdirSync(this.options.outputFolder, { recursive: true });
    }
  }

  onTestBegin(test) {
    this.totalTests++;
  }

  onTestEnd(test, result) {
    const testResult = {
      title: test.title,
      status: result.status,
      duration: result.duration,
      errors: result.errors,
      attachments: result.attachments,
      timestamp: new Date()
    };

    this.testResults.push(testResult);

    if (result.status === 'passed') this.passedTests++;
    if (result.status === 'failed') this.failedTests++;
    if (result.status === 'skipped') this.skippedTests++;
  }

  onEnd(result) {
    this.endTime = new Date();
    this.generatePDF();
  }

  generatePDF() {
    const reportPath = path.join(
      this.options.outputFolder, 
      `${this.options.reportName}-${this.startTime.toISOString().replace(/[:.]/g, '-')}.pdf`
    );

    const doc = new PDFDocument();
    const stream = fs.createWriteStream(reportPath);
    doc.pipe(stream);

    // Encabezado del reporte
    doc.fontSize(20).text('REPORTE DE PRUEBAS AUTOMATIZADAS', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Fecha: ${this.startTime.toLocaleString()}`);
    doc.text(`Duración total: ${((this.endTime - this.startTime) / 1000).toFixed(2)} segundos`);
    doc.moveDown();

    // Resumen de resultados
    doc.fontSize(16).text('RESUMEN DE RESULTADOS', { underline: true });
    doc.moveDown();
    
    doc.fontSize(12);
    doc.text(`Total de pruebas: ${this.totalTests}`);
    doc.text(`Pruebas exitosas: ${this.passedTests}`, { continued: true }).fillColor('green').text(' ✓');
    doc.fillColor('black');
    doc.text(`Pruebas fallidas: ${this.failedTests}`, { continued: true }).fillColor('red').text(' ✗');
    doc.fillColor('black');
    doc.text(`Pruebas omitidas: ${this.skippedTests}`);
    doc.moveDown();

    // Gráfico de resultados (simple)
    const successPercentage = this.totalTests > 0 ? (this.passedTests / this.totalTests) * 100 : 0;
    doc.text(`Tasa de éxito: ${successPercentage.toFixed(2)}%`);
    doc.moveDown();

    // Detalles de las pruebas
    doc.fontSize(16).text('DETALLES DE PRUEBAS', { underline: true });
    doc.moveDown();

    this.testResults.forEach((test, index) => {
      doc.fontSize(12);
      
      // Color según el estado
      if (test.status === 'passed') doc.fillColor('green');
      if (test.status === 'failed') doc.fillColor('red');
      if (test.status === 'skipped') doc.fillColor('gray');
      
      doc.text(`${index + 1}. ${test.title} - ${test.status.toUpperCase()} (${test.duration}ms)`);
      doc.fillColor('black');
      
      // Mostrar errores si los hay
      if (test.status === 'failed' && test.errors && test.errors.length > 0) {
        doc.fontSize(10).fillColor('red');
        test.errors.forEach(error => {
          doc.text(`   Error: ${error.message}`, { indent: 20 });
        });
        doc.fillColor('black');
      }
      
      doc.moveDown(0.5);
    });

    // Pie de página
    doc.fontSize(10).fillColor('gray');
    doc.text('Reporte generado automáticamente por Playwright Automation', { align: 'center' });
    
    doc.end();

    console.log(`Reporte PDF generado: ${reportPath}`);
  }

  printsToStdio() {
    return false;
  }
}

// Exportar como una función que crea una instancia
module.exports = (options) => new PDFReporter(options);