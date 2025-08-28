// generate-pdf-report.js
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');

function generatePDFReport() {
  try {
    console.log('Generando reporte PDF...');
    
    // Leer el reporte JSON generado por Playwright
    const jsonReportPath = path.join(__dirname, 'reports', 'json-report', 'test-results.json');
    
    if (!fs.existsSync(jsonReportPath)) {
      console.log(' No se encontró el reporte JSON en:', jsonReportPath);
      console.log('💡 Ejecuta primero: npm run test:headed');
      return;
    }

    const testData = JSON.parse(fs.readFileSync(jsonReportPath, 'utf8'));
    const outputFolder = path.join(__dirname, 'reports', 'pdf-reports');
    
    // Crear directorio si no existe
    if (!fs.existsSync(outputFolder)) {
      fs.mkdirSync(outputFolder, { recursive: true });
      console.log(' Directorio creado:', outputFolder);
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const reportPath = path.join(outputFolder, `test-report-${timestamp}.pdf`);
    
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(reportPath);
    doc.pipe(stream);

    // Encabezado del reporte
    doc.fontSize(20).text('REPORTE DE PRUEBAS AUTOMATIZADAS', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Fecha: ${new Date().toLocaleString()}`);
    doc.text(`Duración total: ${(testData.stats.duration / 1000).toFixed(2)} segundos`);
    doc.moveDown();

    // Procesar los resultados - estructura CORRECTA de Playwright
    let passed = 0, failed = 0, skipped = 0, total = 0;
    const testDetails = [];

    // Función para procesar suites recursivamente
    function processSuites(suites) {
      if (!suites || !Array.isArray(suites)) return;
      
      for (const suite of suites) {
        // Procesar specs de esta suite
        if (suite.specs && Array.isArray(suite.specs)) {
          for (const spec of suite.specs) {
            if (spec.tests && Array.isArray(spec.tests)) {
              for (const test of spec.tests) {
                // Los resultados reales están en test.results[0]
                if (test.results && test.results.length > 0) {
                  const result = test.results[0];
                  total++;
                  
                  if (result.status === 'passed') passed++;
                  if (result.status === 'failed') failed++;
                  if (result.status === 'skipped' || result.status === 'interrupted') skipped++;
                  
                  testDetails.push({
                    title: spec.title || 'Sin título',
                    status: result.status || 'unknown',
                    duration: result.duration || 0,
                    errors: result.errors || [],
                    stdout: result.stdout || [],
                    steps: result.steps || []
                  });
                }
              }
            }
          }
        }
        
        // Procesar sub-suites recursivamente
        if (suite.suites && Array.isArray(suite.suites)) {
          processSuites(suite.suites);
        }
      }
    }

    // Procesar todos los niveles de suites
    if (testData.suites && Array.isArray(testData.suites)) {
      processSuites(testData.suites);
    }

    // Resumen de resultados
    doc.fontSize(16).text('RESUMEN DE RESULTADOS', { underline: true });
    doc.moveDown();
    doc.fontSize(12);
    doc.text(`Total de pruebas: ${total}`);
    doc.fillColor('green').text(`Pruebas exitosas: ${passed} ✓`);
    doc.fillColor('black');
    doc.fillColor('red').text(`Pruebas fallidas: ${failed} ✗`);
    doc.fillColor('black');
    doc.text(`Pruebas omitidas: ${skipped}`);
    doc.moveDown();

    // Tasa de éxito
    const successPercentage = total > 0 ? (passed / total) * 100 : 0;
    doc.text(`Tasa de éxito: ${successPercentage.toFixed(2)}%`);
    doc.moveDown();

    // Detalles de las pruebas
    if (testDetails.length > 0) {
      doc.fontSize(16).text('DETALLES DE PRUEBAS', { underline: true });
      doc.moveDown();

      testDetails.forEach((test, index) => {
        doc.fontSize(12);
        
        // Color según el estado
        if (test.status === 'passed') doc.fillColor('green');
        if (test.status === 'failed') doc.fillColor('red');
        if (test.status === 'skipped' || test.status === 'interrupted') doc.fillColor('gray');
        
        doc.text(`${index + 1}. ${test.title} - ${test.status.toUpperCase()} (${test.duration}ms)`);
        doc.fillColor('black');
        
        // Mostrar errores si los hay
        if (test.status === 'failed' && test.errors.length > 0) {
          doc.fontSize(10).fillColor('red');
          doc.text('   Errores:');
          test.errors.forEach((error, errorIndex) => {
            if (error.message) {
              // Acortar mensajes muy largos
              const shortMessage = error.message.length > 80 
                ? error.message.substring(0, 80) + '...' 
                : error.message;
              doc.text(`     ${errorIndex + 1}. ${shortMessage}`, { indent: 25 });
            }
          });
          doc.fillColor('black');
        }
        
        // Mostrar output de consola si hay
        if (test.stdout && test.stdout.length > 0) {
          doc.fontSize(10).fillColor('blue');
          doc.text('   Logs:');
          test.stdout.forEach((output, outputIndex) => {
            if (output.text && outputIndex < 10) { // Mostrar solo los primeros 10 logs
              const shortText = output.text.length > 60 
                ? output.text.substring(0, 60) + '...' 
                : output.text;
              doc.text(`     ${shortText}`, { indent: 25 });
            }
          });
          if (test.stdout.length > 5) {
            doc.text(`     ... y ${test.stdout.length - 5} más`, { indent: 25 });
          }
          doc.fillColor('black');
        }

        // Mostrar steps si existen
        if (test.steps && test.steps.length > 0) {
          doc.fontSize(10).fillColor('darkblue');
          doc.text('   Pasos ejecutados:');
          test.steps.forEach((step, stepIndex) => {
            if (stepIndex < 15) { // Mostrar solo los primeros 5 pasos
              doc.text(`     ${stepIndex + 1}. ${step.title} (${step.duration}ms)`, { indent: 25 });
            }
          });
          if (test.steps.length > 15) {
            doc.text(`     ... y ${test.steps.length - 5} pasos más`, { indent: 25 });
          }
          doc.fillColor('black');
        }
        
        doc.moveDown(0.5);
      });
    } else {
      doc.fontSize(12).text('No se encontraron detalles de pruebas específicas.');
      doc.moveDown();
    }

    // Información adicional del reporte
    doc.fontSize(14).text('INFORMACIÓN ADICIONAL', { underline: true });
    doc.moveDown();
    doc.fontSize(10);
    doc.text(`Archivo de configuración: ${testData.config.configFile}`);
    doc.text(`Directorio raíz: ${testData.config.rootDir}`);
    doc.text(`Navegador: ${testData.config.projects[0].name}`);
    doc.text(`Workers: ${testData.config.metadata.actualWorkers}`);
    doc.moveDown();

    // Pie de página

    
    doc.end();

    console.log(' Reporte PDF generado:', reportPath);
    console.log(` Resumen: ${passed} pasaron, ${failed} fallaron, ${skipped} omitidas`);
    
  } catch (error) {
    console.error(' Error generando reporte PDF:', error.message);
  }
}

// Ejecutar la función
generatePDFReport();