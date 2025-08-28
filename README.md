# OpenCart Automation

Este proyecto contiene flujos críticos automatizados usando Playwright.

#  Casos de Prueba - OpenCart Automation

## Estructura de proyecto

opencart-automation/
├── node_modules/                 # Dependencias instaladas
├── tests/                       # Casos de prueba
│   ├── pages/                   # Page Objects
│   │   ├── BasePage.js
│   │   ├── RegisterPage.js
│   │   ├── LoginPage.js
│   │   ├── ForgotPasswordPage.js
│   │   ├── ProductsPage.js
│   │   ├── ShoppingCartPage.js
│   │   └── CheckoutPage.js
│   ├── fixtures/                # Datos de prueba
│   │   └── test-data.json
│   └── opencart-critical-flows.spec.js
├── features/                    # Archivos Gherkin (BDD)
│   ├── registration.feature
│   ├── login.feature
│   ├── password_reset.feature
│   ├── navigation.feature
│   ├── shopping_cart.feature
│   └── checkout.feature
├── reports/                     # Reportes generados
│   ├── html-report/
│   ├── json-report/
│   └── pdf-reports/
├── docs/                        # Documentación
│   └── test-cases/
├── package.json                 # Dependencias del proyecto
├── playwright.config.js         # Configuración de Playwright
├── generate-pdf-report.js       # Generador de PDFs
├── enhance-videos.js           # Mejorador de videos
└── README.md                   # Documentación principal

## Funcionalidades Automatizadas

### 1. Registro de Usuario

Feature: Registro de nuevo usuario
  Scenario: Registro exitoso
    Given que estoy en la página de registro
    When completo el formulario con información válida
    Then debo ver mensaje de éxito

### Validación de Inicio de Sesión

Feature: Inicio de sesión de usuario
  Como usuario registrado
  Quiero iniciar sesión en mi cuenta
  Para acceder a mis funcionalidades de usuario

  Scenario: Inicio de sesión exitoso
    Given que estoy en la página de login
    When ingreso mis credenciales válidas
      | email    | juan@email.com |
      | password | Password123    |
    And hago clic en el botón de login
    Then debo ser redirigido a "My Account"
    And debo ver mi nombre de usuario en la página

### Restablecimiento de Contraseña

Feature: Recuperación de contraseña
  Como usuario que olvidó su contraseña
  Quiero restablecer mi contraseña
  Para poder acceder a mi cuenta nuevamente

  Scenario: Solicitud de restablecimiento de contraseña
    Given que estoy en la página de login
    When hago clic en "Forgotten Password"
    And ingreso mi email registrado
      | email | juan@email.com |
    And envío la solicitud
    Then debo recibir un mensaje de confirmación
    And debo poder acceder a mi email para continuar el proceso

  Scenario: Cambio de contraseña exitoso
    Given que recibí el email de recuperación
    When accedo al enlace de restablecimiento
    And ingreso una nueva contraseña
      | newPassword | NewPassword123 |
    And confirmo la nueva contraseña
    And envío el formulario
    Then debo ver el mensaje "Success: Your password has been successfully updated."
    And debo poder iniciar sesión con la nueva contraseña

### Navegación a Laptops & Notebooks

Feature: Navegación a categoría Laptops & Notebooks
  Como usuario interesado en laptops
  Quiero navegar a la categoría de Laptops & Notebooks
  Para ver todos los productos disponibles

  Scenario: Acceso a la categoría completa de laptops
    Given que estoy en la página principal
    When hago clic en "Laptops & Notebooks" en el menú
    And hago clic en "Show all Laptops & Notebooks"
    Then debo ser redirigido a la página de la categoría
    And debo ver el título "Laptops & Notebooks"
    And debo ver una lista de productos de la categoría


### Agregar MacBook Pro al Carrito

Feature: Agregar MacBook Pro al carrito
  Como usuario interesado en comprar
  Quiero agregar un MacBook Pro al carrito
  Para proceder con la compra

  Scenario: Agregar MacBook Pro al carrito exitosamente
    Given que estoy en la página de Laptops & Notebooks
    When selecciono el producto "MacBook Pro"
    And hago clic en el botón "Add to Cart"
    Then debo ver un mensaje de éxito
    And el carrito debe mostrar 1 item
    And el producto debe aparecer en el carrito

### Búsqueda y Agregar Samsung Galaxy Tablet

Feature: Búsqueda y agregar tablet Samsung al carrito
  Como usuario que busca productos específicos
  Quiero utilizar la barra de búsqueda
  Para encontrar y agregar productos al carrito

  Scenario: Búsqueda y agregar Samsung Galaxy Tablet
    Given que estoy en cualquier página del sitio
    When ingreso "Samsung Galaxy Tab" en la barra de búsqueda
    And hago clic en el botón de búsqueda
    Then debo ver resultados de búsqueda relevantes
    When selecciono la "Samsung Galaxy Tablet" de los resultados
    And hago clic en "Add to Cart"
    Then debo ver un mensaje de éxito
    And el carrito debe mostrar 2 items

### Eliminar MacBook Pro del Carrito

Feature: Eliminar producto del carrito
  Como usuario que cambió de opinión
  Quiero eliminar un producto del carrito
  Para ajustar mi orden de compra

  Scenario: Eliminar MacBook Pro del carrito
    Given que tengo productos en el carrito
    And accedo a la página del carrito de compras
    When localizo el producto "MacBook Pro" en el carrito
    And hago clic en el botón de eliminar (X)
    Then el producto "MacBook Pro" debe desaparecer del carrito
    And el carrito debe mostrar 1 item
    And el total debe actualizarse correctamente

### Agregar Otra Unidad de Samsung Galaxy Tablet

Feature: Aumentar cantidad de producto en carrito
  Como usuario que quiere más unidades
  Quiero aumentar la cantidad de un producto
  Para comprar múltiples unidades

  Scenario: Agregar otra unidad de Samsung Galaxy Tablet
    Given que tengo una "Samsung Galaxy Tablet" en el carrito
    And estoy en la página del carrito de compras
    When cambio la cantidad de "Samsung Galaxy Tablet" a 2
    And actualizo el carrito
    Then la cantidad debe mostrarse como 2
    And el subtotal debe duplicarse
    And el total debe actualizarse correctamente

### Completar Proceso de Compra
Feature: Proceso completo de compra
  Como usuario con productos en el carrito
  Quiero completar el proceso de checkout
  Para finalizar mi compra

  Scenario: Completar checkout hasta confirmación
    Given que tengo productos en el carrito
    When procedo al checkout
    And completo mis datos de facturación
      | firstname | Juan       |
      | lastname  | Pérez      |
      | email     | juan@email.com |
      | telephone | 123456789  |
      | address   | Calle Principal 123 |
      | city      | Ciudad     |
      | country   | Country    |
      | region    | Region     |
    And selecciono el método de envío
    And selecciono el método de pago
    And confirmo la orden
    Then debo ver la página de confirmación de orden
    And debo recibir un número de orden
    And debo ver el mensaje "Your order has been placed!"

### Flujo Crítico Completo

Feature: Flujo crítico completo de OpenCart
  Como nuevo usuario
  Quiero realizar un flujo completo de compra
  Para evaluar la experiencia completa del usuario

  Scenario: Flujo completo desde registro hasta compra
    Given que completo el registro exitosamente
    And inicio sesión con mis credenciales
    And navego a Laptops & Notebooks
    And agrego MacBook Pro al carrito
    And busco y agrego Samsung Galaxy Tablet al carrito
    And elimino MacBook Pro del carrito
    And aumento la cantidad de Samsung Galaxy Tablet a 2
    When completo el proceso de checkout
    Then debo tener una orden confirmada exitosamente
    And debo recibir una confirmación por email

### Completitud de Casos de Prueba

Scenario Outline: Verificar cobertura de funcionalidades críticas
  Given las funcionalidades definidas
  When ejecuto todos los escenarios
  Then debo tener cobertura del:
    | Funcionalidad                      | Cobertura |
    | Registro de usuario               | 100%      |
    | Login de usuario                  | 100%      |
    | Recuperación de contraseña        | 100%      |
    | Navegación de categorías          | 100%      |
    | Búsqueda de productos             | 100%      |
    | Gestión de carrito                | 100%      |
    | Proceso de checkout               | 100%      |

### Validación de Resultados

Scenario: Validación de resultados esperados
  Given que ejecuto las pruebas automatizadas
  Then todas las assertions deben pasar
    | Tipo de validación            | Ejemplo                                  |
    | Redirecciones                 | URL correcta después de acción           |
    | Mensajes de éxito             | "Success", "Congratulations"             |
    | Estados visibles              | Elementos presentes/ausentes             |
    | Datos persistentes            | Productos en carrito, órdenes creadas    |
    | Validaciones de formulario    | Mensajes de error apropiados             |