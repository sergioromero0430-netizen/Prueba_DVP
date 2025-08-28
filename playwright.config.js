const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  timeout: 60000,
  retries: 1,
  workers: 1,
  
  // Configuración de reportes
  reporter: [
    ['list'],
    ['html', { 
      outputFolder: 'reports/html-report', 
      open: 'never' 
    }],
    ['json', { 
      outputFile: 'reports/json-report/test-results.json' 
    }]
  ],
  
  // Configuración global para todos los proyectos - VIDEO MEJORADO
  use: {
    baseURL: 'https://opencart.abstracta.us',
    headless: false,
    ignoreHTTPSErrors: true,
    
    video: {
      mode: 'on',
      size: { width: 1920, height: 1080 }
    },
    
    screenshot: 'on',
    trace: 'on',
    viewport: { width: 1920, height: 1080 }, 
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
       
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: [
            '--start-maximized',
            '--disable-features=VizDisplayCompositor', 
            '--disable-web-security',
            '--disable-features=IsolateOrigins,site-per-process'
          ]
        }
      },
    },
  ],
});