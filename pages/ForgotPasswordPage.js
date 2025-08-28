const BasePage = require('./BasePage');

class ForgotPasswordPage extends BasePage {
  constructor(page) {
    super(page);
    this.passwordInput = '#input-password';
    this.confirmPasswordInput = '#input-confirm';
    this.continueButton = '//*[@id="content"]/form/div/div[2]/input';
    this.successMessage = '.alert-success, .text-success, .success';
  }

  async setNewPassword(newPassword) {
    try {
      console.log(' Buscando campos de contraseña con CSS...');
      
      // Esperar a que la página cargue completamente
      await this.page.waitForLoadState('networkidle');
      
      // Tomar screenshot para debugging
      await this.page.screenshot({ path: 'before-password-fill.png' });
      
      console.log('Buscando campo password con CSS:', this.passwordInput);
      const passwordField = await this.page.$(this.passwordInput);
      console.log('Campo password encontrado:', !!passwordField);
      
      console.log('Buscando campo confirmación con CSS:', this.confirmPasswordInput);
      const confirmField = await this.page.$(this.confirmPasswordInput);
      console.log('Campo confirmación encontrado:', !!confirmField);
      
      if (!passwordField) {
        throw new Error('No se pudo encontrar el campo de password con CSS: ' + this.passwordInput);
      }
      
      if (!confirmField) {
        throw new Error('No se pudo encontrar el campo de confirmación con CSS: ' + this.confirmPasswordInput);
      }
      
      // Primero hacer clic en el campo para asegurar el foco
      await this.page.click(this.passwordInput);
      // Limpiar el campo por si tiene algún valor
      await this.page.fill(this.passwordInput, '');
      // Escribir la nueva contraseña
      await this.page.type(this.passwordInput, newPassword, { delay: 50 });
      
      // Repetir el proceso para el campo de confirmación
      await this.page.click(this.confirmPasswordInput);
      await this.page.fill(this.confirmPasswordInput, '');
      await this.page.type(this.confirmPasswordInput, newPassword, { delay: 50 });
      
      console.log(' Campos de contraseña llenados con CSS');
      
      // BUSCAR Y HACER CLIC EN EL BOTÓN
      console.log('Buscando botón con XPath:', this.continueButton);
      const button = await this.page.$(this.continueButton);
      
      if (button) {
        console.log(' Botón encontrado con XPath');
        await this.page.waitForTimeout(500);
        await button.click();
        console.log(' Botón Continue clickeado');
      } else {
        // Intentar con selectores alternativos si el XPath falla
        console.log(' Botón no encontrado con XPath. Probando selectores alternativos...');
        
        const alternativeButtons = [
          'input[type="submit"][value="Continue"]',
          'input[value="Continue"]',
          '.btn-primary',
          '[type="submit"]',
          'button:has-text("Continue")',
          'input[type="submit"]'
        ];
        
        let buttonClicked = false;
        for (const selector of alternativeButtons) {
          const altButton = await this.page.$(selector);
          if (altButton) {
            console.log(` Botón alternativo encontrado: ${selector}`);
            await this.page.waitForTimeout(500);
            await altButton.click();
            buttonClicked = true;
            break;
          }
        }
        
        if (!buttonClicked) {
          throw new Error('No se pudo encontrar el botón Continue con ningún selector');
        }
      }
      
      // Esperar a que se procese la acción
      await this.page.waitForTimeout(2000);
      await this.page.screenshot({ path: 'after-password-submit.png' });
      
    } catch (error) {
      console.error(' Error en setNewPassword:', error.message);
      await this.page.screenshot({ path: 'password-reset-error.png' });
      throw error;
    }
  }

  async getSuccessMessage() {
    try {
      await this.page.waitForSelector(this.successMessage, { 
        timeout: 10000,
        state: 'visible' 
      });
      return await this.page.textContent(this.successMessage);
    } catch (error) {
      console.log('No se encontró mensaje de éxito. Buscando alternativas...');
      
      const possibleMessages = [
        '.alert',
        '.text-center',
        '.success',
        'div:has-text("success")',
        'p:has-text("success")',
        'div:has-text("password")',
        'div:has-text("actualizada")',
        'div:has-text("restablecida")'
      ];
      
      for (const selector of possibleMessages) {
        const element = await this.page.$(selector);
        if (element) {
          const text = await element.textContent();
          console.log(`Mensaje encontrado (${selector}): ${text}`);
          return text;
        }
      }
      
      return 'No se pudo determinar el resultado';
    }
  }
}

module.exports = ForgotPasswordPage;