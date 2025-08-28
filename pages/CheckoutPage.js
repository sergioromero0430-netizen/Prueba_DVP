const BasePage = require('./BasePage');

class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    // Billing Details
    this.firstNameInput = '#input-payment-firstname';
    this.lastNameInput = '#input-payment-lastname';
    this.companyInput = '#input-payment-company';
    this.address1Input = '#input-payment-address-1';
    this.cityInput = '#input-payment-city';
    this.postcodeInput = '#input-payment-postcode';
    this.countrySelect = '#input-payment-country';
    this.regionSelect = '#input-payment-zone';
    
    // Continue buttons
    this.billingContinueButton = '#button-payment-address';
    this.deliveryContinueButton = '#button-shipping-address';
    this.deliveryMethodContinueButton = '#button-shipping-method';
    this.paymentMethodContinueButton = '#button-payment-method';
    this.confirmOrderButton = '#button-confirm';
    
    // Order confirmation
    this.successMessage = '#content h1';
  }

  async fillBillingDetails(address) {
    await this.page.fill(this.firstNameInput, address.firstName);
    await this.page.fill(this.lastNameInput, address.lastName);
    await this.page.fill(this.companyInput, address.company);
    await this.page.fill(this.address1Input, address.address1);
    await this.page.fill(this.cityInput, address.city);
    await this.page.fill(this.postcodeInput, address.postcode);
    
    await this.page.selectOption(this.countrySelect, { label: address.country });
    await this.page.waitForTimeout(1000); // Wait for regions to load
    await this.page.selectOption(this.regionSelect, { label: address.region });
  }

  async completeBillingDetails() {
    await this.page.click(this.billingContinueButton);
  }

  async completeDeliveryDetails() {
    await this.page.click(this.deliveryContinueButton);
  }

  async completeDeliveryMethod() {
    await this.page.click(this.deliveryMethodContinueButton);
  }

  async completePaymentMethod() {
    await this.page.check('input[name="agree"]');
    await this.page.click(this.paymentMethodContinueButton);
  }

  async confirmOrder() {
    await this.page.click(this.confirmOrderButton);
  }

  async getOrderConfirmationMessage() {
    return await this.page.textContent(this.successMessage);
  }
}

module.exports = CheckoutPage;