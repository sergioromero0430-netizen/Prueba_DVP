const BasePage = require('./BasePage');

class LoginPage extends BasePage {
 constructor(page) {
  super(page);
  this.emailInput = '#input-email';
  this.passwordInput = '#input-password';
  this.loginButton = 'input[value="Login"]';
  this.forgottenPasswordLink = '//*[@id="column-right"]/div/a[3]';
  this.errorMessage = '.alert-danger';
}

  async login(email, password) {
    await this.page.fill(this.emailInput, email);
    await this.page.fill(this.passwordInput, password);
    await this.page.click(this.loginButton);
  }

  async goToForgottenPassword() {
  try {
    // Esperar a que el enlace esté disponible
    await this.page.waitForSelector(this.forgottenPasswordLink, { 
      timeout: 10000,
      state: 'visible'
    });
    
    // Hacer clic y esperar navegación
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.page.click(this.forgottenPasswordLink)
    ]);
    
  } catch (error) {
    console.error('Error al intentar ir a Forgotten Password:', error);
    // Tomar screenshot para debug
    await this.page.screenshot({ path: 'debug-forgotten-password-error.png' });
    throw error;
  }
}

  async getErrorMessage() {
    return await this.page.textContent(this.errorMessage);
  }
}

module.exports = LoginPage;