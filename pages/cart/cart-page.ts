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
        const productName = this.page.getByTestId('inventory-item-name').and(this.page.getByText(product, { exact: true }));
        const productRow = this.cartItem.filter({ has: productName });
        await productRow.getByRole('button', { name: 'Remove', exact: true }).click();
    }

    async clickCheckoutButton() {
        await this.checkoutButton.click();
    }
}
