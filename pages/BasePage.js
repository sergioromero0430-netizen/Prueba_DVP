class BasePage {
  constructor(page) {
    this.page = page;
  }

  async navigateTo(path) {
    await this.page.goto(path);
  }

  async getTitle() {
    return await this.page.title();
  }

  async waitForTimeout(milliseconds) {
    await this.page.waitForTimeout(milliseconds);
  }

  async takeScreenshot(name) {
    await this.page.screenshot({ path: `screenshots/${name}.png` });
  }

  async generateRandomEmail(baseEmail) {
    const timestamp = new Date().getTime();
    return `${baseEmail}${timestamp}@test.com`;
  }
}

module.exports = BasePage;