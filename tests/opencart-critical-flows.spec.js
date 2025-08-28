const { test, expect } = require('@playwright/test');
const testData = require('../fixtures/test-data.json');
const RegisterPage = require('../pages/RegisterPage');
const LoginPage = require('../pages/LoginPage');
const ForgotPasswordPage = require('../pages/ForgotPasswordPage');
const ProductsPage = require('../pages/ProductsPage');
const ShoppingCartPage = require('../pages/ShoppingCartPage');
const CheckoutPage = require('../pages/CheckoutPage');

let registerPage, loginPage, forgotPasswordPage, productsPage, shoppingCartPage, checkoutPage;
let userEmail;

test.beforeEach(async ({ page }) => {
  // Configurar las páginas
  registerPage = new RegisterPage(page);
  loginPage = new LoginPage(page);
  forgotPasswordPage = new ForgotPasswordPage(page);
  productsPage = new ProductsPage(page);
  shoppingCartPage = new ShoppingCartPage(page);
  checkoutPage = new CheckoutPage(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
});

test('Completar flujos críticos de OpenCart', async ({ page }) => {
  // 1. Completa el formulario de registro
  await test.step('Completar registro de usuario', async () => {
    await registerPage.navigateTo('/index.php?route=account/register');
    
    userEmail = await registerPage.completeRegistrationForm(testData.user);
    await registerPage.submitRegistration();
    
    const currentUrl = await registerPage.page.url();
    console.log('URL después del registro:', currentUrl);
    
    if (currentUrl.includes('success')) {
      console.log(' Registro exitoso - Redirección a página de éxito');
      return;
    }
    
    // Si no redirige, verificar si hay errores
    const errorElements = await registerPage.page.$$('.text-danger, .alert-danger, .has-error');
    if (errorElements.length > 0) {
      const errors = [];
      for (const element of errorElements) {
        errors.push(await element.textContent());
      }
      throw new Error(`Errores en el registro: ${errors.join(', ')}`);
    }
    
    // Tomar screenshot para debug
    await registerPage.page.screenshot({ path: 'debug-registration-failed.png' });
    throw new Error('Registro falló sin redirección a página de éxito');
  });

  // 2. Valida el inicio de sesión
  await test.step('Validar inicio de sesión', async () => {
    await loginPage.navigateTo('/index.php?route=account/logout');
    await loginPage.navigateTo('/index.php?route=account/login');
    await loginPage.login(userEmail, testData.user.password);
    
    const pageTitle = await registerPage.getTitle();
    expect(pageTitle).toContain('My Account');
  });

// 3. Prueba el restablecimiento de contraseña
await test.step('Probar restablecimiento de contraseña', async () => {
  // Primero navegar a la página de login donde está el enlace
  await loginPage.navigateTo('/index.php?route=account/login');
  
  // Tomar screenshot antes del clic
  await page.screenshot({ path: 'before-click-forgot-password.png' });
  
  // Hacer clic en el enlace "Forgotten Password" en la barra lateral
  const forgotPasswordLink = '//*[@id="column-right"]/div/a[3]';
  
  // Verificar que el enlace existe y es visible
  const linkExists = await page.$(forgotPasswordLink);
  console.log('Enlace Forgotten Password encontrado:', !!linkExists);
  
  if (linkExists) {
    // Obtener información del enlace
    const linkText = await page.textContent(forgotPasswordLink);
    const linkHref = await page.getAttribute(forgotPasswordLink, 'href');
    console.log('Texto del enlace:', linkText);
    console.log('URL del enlace:', linkHref);
    
    // Hacer clic SIN esperar navegación
    await page.click(forgotPasswordLink);
    
    // Esperar un tiempo razonable para que cargue la página
    await page.waitForTimeout(3000);
    
    console.log('URL después del clic:', page.url());
    console.log('Título de la página:', await page.title());
    
    // Tomar screenshot después del clic
    await page.screenshot({ path: 'after-click-forgot-password.png' });
    
    // Verificar si estamos en la página de cambio de contraseña
    if (page.url().includes('password') || (await page.title()).toLowerCase().includes('password')) {
      console.log(' Estamos en la página de cambio de contraseña');
      
      // DEBUG: Mostrar todos los inputs en la página
      const allInputs = await page.$$('input');
      console.log('Inputs encontrados en la página:');
      for (const input of allInputs) {
        const id = await input.getAttribute('id');
        const type = await input.getAttribute('type');
        const name = await input.getAttribute('name');
        const placeholder = await input.getAttribute('placeholder');
        console.log(`- Input: id=${id}, type=${type}, name=${name}, placeholder=${placeholder}`);
      }
      
      // Verificar específicamente los campos de password CON SELECTORES CSS
      const passwordField = await page.$('#input-password');
      const confirmField = await page.$('#input-confirm');
      
      console.log('Campo password encontrado con CSS:', !!passwordField);
      console.log('Campo confirmación encontrado con CSS:', !!confirmField);
      
      if (passwordField && confirmField) {
        console.log(' Campos de contraseña encontrados. Intentando llenarlos...');
        
        // Llenar campos CON SELECTORES CSS (más eficiente que XPath)
        await page.fill('#input-password', testData.user.password);
        await page.fill('#input-confirm', testData.user.password);
        console.log(' Campos llenados');
        
        // Buscar y hacer clic en el botón de continuar
        const continueButtons = [
          '//*[@id="content"]/form/div/div[2]/input',
          'input[type="submit"][value*="Continue" i]',
          'input[value*="Continue" i]',
          'button:has-text("Continue")',
          'input[type="submit"]',
          '.btn-primary',
          '[type="submit"]'
        ];
        
        let buttonClicked = false;
        for (const selector of continueButtons) {
          const button = await page.$(selector);
          if (button) {
            console.log(` Botón encontrado: ${selector}`);
            await button.click();
            buttonClicked = true;
            console.log(' Botón Continue clickeado');
            break;
          }
        }
        
        if (!buttonClicked) {
          console.log('No se encontró el botón Continue');
          return;
        }
        
        // Esperar a que se procese el cambio de contraseña
        await page.waitForTimeout(3000);
        await page.screenshot({ path: 'after-password-change.png' });
        
        // Verificar mensaje de éxito - debería redirigir a account/success
        const currentUrl = page.url();
        console.log('URL después del cambio:', currentUrl);
        
        if (currentUrl.includes('success')) {
          console.log(' Cambio de contraseña exitoso - Redirección a página de éxito');
          
          // Verificar mensaje de éxito
          try {
            const successElement = await page.$('.alert-success, .text-success, .success');
            if (successElement) {
              const message = await successElement.textContent();
              console.log('Mensaje de éxito:', message);
              expect(message.toLowerCase()).toContain('success');
            }
          } catch (error) {
            console.log('Error al buscar mensaje de éxito:', error.message);
          }
        } else {
          console.log(' No se redirigió a página de éxito. URL actual:', currentUrl);
          
          // Buscar mensajes de éxito en la página actual
          const successMessages = [
            '.alert-success',
            '.text-success', 
            '.success',
            'div:has-text("success")',
            'div:has-text("actualizada")',
            'div:has-text("restablecida")',
            'div:has-text("updated")',
            'div:has-text("changed")'
          ];
          
          for (const selector of successMessages) {
            const element = await page.$(selector);
            if (element) {
              const message = await element.textContent();
              console.log('Mensaje encontrado:', message);
              break;
            }
          }
        }
      } else {
        console.log(' No se encontraron los campos de contraseña esperados');
        
        // Intentar con selectores alternativos para los campos de contraseña
        const passwordAltSelectors = [
          'input[type="password"][name="password"]',
          'input[name="password"]',
          'input[type="password"]',
          'input[placeholder*="password" i]',
          'input[placeholder*="contraseña" i]'
        ];
        
        for (const selector of passwordAltSelectors) {
          const field = await page.$(selector);
          if (field) {
            console.log(` Campo de password encontrado con selector alternativo: ${selector}`);
            await page.fill(selector, testData.user.password);
            
            // Buscar campo de confirmación
            const confirmAltSelectors = [
              'input[type="password"][name="confirm"]',
              'input[name="confirm"]',
              'input[placeholder*="confirm" i]',
              'input[placeholder*="confirmar" i]'
            ];
            
            for (const confirmSelector of confirmAltSelectors) {
              const confirmField = await page.$(confirmSelector);
              if (confirmField) {
                await page.fill(confirmSelector, testData.user.password);
                console.log(' Campos llenados con selectores alternativos');
                
                // Buscar y hacer clic en el botón
                const continueButton = await page.$('input[type="submit"], button[type="submit"], .btn-primary');
                if (continueButton) {
                  await continueButton.click();
                  console.log(' Botón clickeado');
                  
                  // Esperar resultado
                  await page.waitForTimeout(3000);
                  await page.screenshot({ path: 'after-password-submit-alt.png' });
                  break;
                }
                break;
              }
            }
            break;
          }
        }
      }
    } else {
      console.log('  No se redirigió a la página de cambio de contraseña. URL actual:', page.url());
    }
  } else {
    console.log('No se encontró el enlace Forgotten Password');
    // Mostrar todos los enlaces en la barra lateral para debugging
    const sidebarLinks = await page.$$('#column-right a');
    console.log('Enlaces en la barra lateral:');
    for (const link of sidebarLinks) {
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      console.log(`- ${text}: ${href}`);
    }
  }
});
  // 4. Ve a la sección de Laptops & Notebooks
  await test.step('Navegar a Laptops & Notebooks', async () => {
    await productsPage.navigateTo('/');
    await productsPage.goToLaptopsAndNotebooks();
    
    const pageTitle = await registerPage.getTitle();
    expect(pageTitle).toContain('Laptops & Notebooks');
  });

  // 5. Agrega al carrito un portátil MacBook Pro
  await test.step('Agregar MacBook Pro al carrito', async () => {
    await productsPage.addProductToCart(testData.products.laptop);
    
    const successMessage = await productsPage.getSuccessMessage();
    expect(successMessage).toContain('Success: You have added');
    expect(successMessage).toContain('to your shopping cart');
  });

  // 6. Busca y agrega una tablet Samsung Galaxy
  await test.step('Buscar y agregar Samsung Galaxy Tablet', async () => {
    await productsPage.searchProduct(testData.products.tablet);
    await productsPage.addProductToCart(testData.products.tablet);
    
    const successMessage = await productsPage.getSuccessMessage();
    expect(successMessage).toContain('Success: You have added');
    expect(successMessage).toContain('to your shopping cart');
  });

  // 7. Elimina la MacBook Pro del carrito
  await test.step('Eliminar MacBook Pro del carrito', async () => {
    await shoppingCartPage.goToCart();
    await shoppingCartPage.removeProduct(testData.products.laptop);
    
    const isRemoved = await shoppingCartPage.isCartEmpty();
    expect(isRemoved).toBeFalsy(); // El carrito no debería estar vacío todavía
  });

  // 8. Agrega otra unidad de la tablet Samsung Galaxy
  await test.step('Agregar otra unidad de Samsung Galaxy Tablet', async () => {
    await shoppingCartPage.updateProductQuantity(testData.products.tablet, 2);
    
    // Verificar que la cantidad se actualizó correctamente
    const quantityInput = await page.$eval(shoppingCartPage.quantityInput(testData.products.tablet), el => el.value);
    expect(quantityInput).toBe('2');
  });

  // 9. Completa el proceso de compra hasta la confirmación
  await test.step('Completar proceso de compra', async () => {
    await shoppingCartPage.proceedToCheckout();
    await checkoutPage.fillBillingDetails(testData.address);
    await checkoutPage.completeBillingDetails();
    await checkoutPage.completeDeliveryDetails();
    await checkoutPage.completeDeliveryMethod();
    await checkoutPage.completePaymentMethod();
    await checkoutPage.confirmOrder();
    
    const confirmationMessage = await checkoutPage.getOrderConfirmationMessage();
    expect(confirmationMessage).toContain('Checkout');
  });
});

test.afterEach(async ({ page }, testInfo) => {
  // Tomar screenshot al final de cada test
  await page.screenshot({ path: `test-results/screenshots/${testInfo.title}.png` });
});