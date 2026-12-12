import { type Locator, type Page } from '@playwright/test';

export class CartPage {
    readonly page: Page;
    readonly cartItem: Locator;
    readonly productNames: Locator;
    readonly checkoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.cartItem = page.getByTestId('inventory-item');
        this.productNames = this.cartItem.getByTestId('inventory-item-name');
        this.checkoutButton = page.getByRole('button', { name: 'checkout' });
    }

    async deleteProductOnCart(product: string) {
        await this.cartItem.filter({ hasText: product }).getByRole('button', { name: 'Remove' }).click();
    }

    async clickCheckoutButton() {
        await this.checkoutButton.click();
    }
}
