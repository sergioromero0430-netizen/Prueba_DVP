const BasePage = require('./BasePage');

class ProductsPage extends BasePage {
  constructor(page) {
    super(page);
    this.laptopsMenu = 'a:has-text("Laptops & Notebooks")';
    this.showAllLaptops = 'a:has-text("Show All Laptops & Notebooks")';
    this.productSearch = '#search input';
    this.searchButton = '#search button';
    this.productAddToCart = (productName) => `div.product-thumb:has-text("${productName}") button:has-text("Add to Cart")`;
    this.successAlert = '.alert-success';
  }

  async goToLaptopsAndNotebooks() {
    await this.page.hover(this.laptopsMenu);
    await this.page.click(this.showAllLaptops);
  }

  async searchProduct(productName) {
    await this.page.fill(this.productSearch, productName);
    await this.page.click(this.searchButton);
  }

  async addProductToCart(productName) {
    await this.page.click(this.productAddToCart(productName));
  }

  async getSuccessMessage() {
    return await this.page.textContent(this.successAlert);
  }
}

module.exports = ProductsPage;