const BasePage = require('./BasePage');

 // Selectores

class ShoppingCartPage extends BasePage {
  constructor(page) {
    super(page);
    this.cartButton = '#cart button';
    this.viewCartLink = 'text=View Cart';
    this.removeItemButton = '#content > form > div > table > tbody > tr > td:nth-child(4) > div > span > button.btn.btn-danger';
    this.updateButton = '#content > form > div > table > tbody > tr > td:nth-child(4) > div > span > button.btn.btn-primary';
    this.quantityInput = (productName) => `tr:has-text("${productName}") input[name*="quantity"]`;
    this.checkoutButton = 'a:has-text("Checkout")';
    this.emptyCartMessage = 'text=Your shopping cart is empty!';
    this.cartTable = '#content form div table';
    this.cartContent = '#content';
  }

  async goToCart() {
    await this.page.click(this.cartButton);
    // Esperar a que el dropdown esté visible antes de hacer clic
    await this.page.waitForSelector(this.viewCartLink, { state: 'visible' });
    await this.page.click(this.viewCartLink);
    // Esperar a que la página del carrito se cargue completamente
    await this.page.waitForSelector(this.cartContent, { state: 'visible' });
  }

  async removeProduct(productName) {
    try {
      console.log(`Intentando eliminar producto: ${productName}`);
      
      // Primero esperar a que la página del carrito se cargue
      await this.waitForCartToLoad();
      
      // Usar el selector específico del botón de eliminar
      try {
        await this.page.waitForSelector(this.removeItemButton, { 
          state: 'visible', 
          timeout: 8000 
        });
        
        await this.page.click(this.removeItemButton);
        await this.page.waitForTimeout(2000);
        console.log(`Producto ${productName} eliminado exitosamente`);
        return;
      } catch (error) {
        console.log(`Error con selector específico, intentando con force: true`);
      }
      
      try {
        await this.page.click(this.removeItemButton, { force: true });
        await this.page.waitForTimeout(2000);
        console.log(`Producto ${productName} eliminado usando force: true`);
        return;
      } catch (forceError) {
        console.log(`Force: true falló, intentando con JavaScript click`);
      }
      
      try {
        await this.page.$eval(this.removeItemButton, button => {
          button.click();
        });
        await this.page.waitForTimeout(2000);
        console.log(`Producto ${productName} eliminado usando JavaScript click`);
        return;
      } catch (jsError) {
        console.error(`Todos los métodos fallaron para eliminar ${productName}:`, jsError);
        throw new Error(`No se pudo eliminar el producto ${productName} después de múltiples intentos`);
      }
      
    } catch (error) {
      console.error(`Error crítico al eliminar el producto ${productName}:`, error);
      throw error;
    }
  }

  async updateProductQuantity(productName, quantity) {
    try {
      console.log(`Actualizando cantidad de ${productName} a ${quantity}`);
      
      // Esperar a que el input esté visible
      await this.page.waitForSelector(this.quantityInput(productName), { 
        state: 'visible', 
        timeout: 10000 
      });
      
      // Limpiar el input antes de escribir
      await this.page.click(this.quantityInput(productName), { clickCount: 3 });
      await this.page.fill(this.quantityInput(productName), quantity.toString());
      
      // Esperar a que el botón de actualizar esté visible y hacer clic
      try {
        await this.page.waitForSelector(this.updateButton, { 
          state: 'visible', 
          timeout: 8000 
        });
        
        await this.page.click(this.updateButton);
        console.log(`Cantidad de ${productName} actualizada exitosamente`);
      } catch (error) {
        console.log(`Error con selector específico de actualizar, intentando con force: true`);
        
        try {
          await this.page.click(this.updateButton, { force: true });
          console.log(`Cantidad de ${productName} actualizada usando force: true`);
        } catch (forceError) {
          console.log(`Force: true falló, intentando con JavaScript click`);
          
          await this.page.$eval(this.updateButton, button => {
            button.click();
          });
          console.log(`Cantidad de ${productName} actualizada usando JavaScript click`);
        }
      }
      
      // Esperar a que la actualización se complete
      await this.page.waitForTimeout(2000);
      
    } catch (error) {
      console.error(`Error al actualizar la cantidad de ${productName}:`, error);
      throw error;
    }
  }

  async proceedToCheckout() {
    try {
      // Verificar si el botón de checkout está disponible
      await this.page.waitForSelector(this.checkoutButton, { 
        state: 'visible', 
        timeout: 10000 
      });
      await this.page.click(this.checkoutButton);
    } catch (error) {
      console.error('Error al proceder al checkout:', error);
      throw error;
    }
  }

  async isCartEmpty() {
    try {
      return await this.page.isVisible(this.emptyCartMessage, { timeout: 5000 });
    } catch (error) {
      console.error('Error al verificar si el carrito está vacío:', error);
      return false;
    }
  }

  // Método para esperar a que el carrito se cargue completamente
  async waitForCartToLoad() {
    await this.page.waitForSelector(this.cartTable, { 
      state: 'visible', 
      timeout: 15000 
    });
  }
}

module.exports = ShoppingCartPage;