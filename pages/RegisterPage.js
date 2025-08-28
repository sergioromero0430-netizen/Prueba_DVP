const BasePage = require('./BasePage');

class RegisterPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstNameInput = '#input-firstname';
    this.lastNameInput = '#input-lastname';
    this.emailInput = '#input-email';
    this.telephoneInput = '#input-telephone';
    this.passwordInput = '#input-password';
    this.confirmPasswordInput = '#input-confirm';
    this.newsletterYesRadio = 'input[name="newsletter"][value="1"]';
    this.newsletterNoRadio = 'input[name="newsletter"][value="0"]';
    this.privacyPolicyCheckbox = 'input[name="agree"]';
    this.continueButton = 'input[value="Continue"]';
    this.successMessage = 'div#content h1'; 
  }

  async completeRegistrationForm(userData) {
  // Esperar a que los campos estén disponibles
  await this.page.waitForSelector(this.firstNameInput, { timeout: 5000 });
  
  // Llenar campo por campo con delays
  await this.page.fill(this.firstNameInput, userData.firstName);
  await this.page.waitForTimeout(300);
  
  await this.page.fill(this.lastNameInput, userData.lastName);
  await this.page.waitForTimeout(300);
  
  // Generar email único
  const uniqueEmail = await this.generateRandomEmail(userData.email);
  await this.page.fill(this.emailInput, uniqueEmail);
  await this.page.waitForTimeout(300);
  
  await this.page.fill(this.telephoneInput, userData.telephone);
  await this.page.waitForTimeout(300);
  
  await this.page.fill(this.passwordInput, userData.password);
  await this.page.waitForTimeout(300);
  
  await this.page.fill(this.confirmPasswordInput, userData.confirmPassword);
  await this.page.waitForTimeout(300);
  
  // Seleccionar newsletter
  if (userData.newsletter) {
    await this.page.check(this.newsletterYesRadio);
  } else {
    await this.page.check(this.newsletterNoRadio);
  }
  await this.page.waitForTimeout(300);
  
  // Marcar política de privacidad - ESPECIAL ATENCIÓN A ESTO
  await this.page.click(this.privacyPolicyCheckbox);
  await this.page.waitForTimeout(500);
  
  return uniqueEmail;
}

  async submitRegistration() {
  // Esperar a que el botón esté habilitado
  await this.page.waitForSelector(this.continueButton, { timeout: 5000 });
  
  // Hacer clic y esperar navegación
  await Promise.all([
    this.page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 }),
    this.page.click(this.continueButton)
  ]);
}

 async getSuccessMessage() {
  // Esperar a que la página de éxito cargue completamente
  await this.page.waitForURL('**/account/success**', { timeout: 10000 });
  
  // Intentar múltiples selectores para el mensaje de éxito
  const selectors = [
    '#content p:first-of-type', // El párrafo con el mensaje
    '.alert.alert-success',     // Posible alerta de éxito
    'div#content',              // Contenido principal
    'body'                      // Todo el cuerpo como fallback
  ];
  
  for (const selector of selectors) {
    try {
      await this.page.waitForSelector(selector, { timeout: 2000 });
      const text = await this.page.textContent(selector);
      if (text && text.includes('Thank you')) {
        return text;
      }
    } catch (e) {
      continue;
    }
  }
  
  // Si no encontramos el mensaje específico, devolver el título
  return await this.page.title();
}
}

module.exports = RegisterPage;