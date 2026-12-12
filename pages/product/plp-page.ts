import { type Locator, type Page } from '@playwright/test';

export class ProductListPage {
    readonly page: Page;
    readonly menuButton: Locator;
    readonly shoppingCartButton: Locator;
    readonly shoppingCartBadge: Locator;
    readonly productsHeader: Locator;
    readonly productDescription: Locator;
    readonly productName: Locator;
    readonly productDetail: Locator;
    readonly productPrice: Locator;
    readonly backToProductsButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.menuButton = page.getByRole('button', { name: 'Open Menu' });
        this.shoppingCartButton = page.getByTestId('shopping-cart-link');
        this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
        this.productsHeader = page.getByTestId('title');
        this.productDescription = page.getByTestId('inventory-item-description');
        this.productName = page.getByTestId('inventory-item-name');
        this.productDetail = page.getByTestId('inventory-item-desc');
        this.productPrice = page.getByTestId('inventory-item-price');
        this.backToProductsButton = page.getByRole('button', { name: 'Back to products' });
    }

    async clickOnTheMenuButton() {
        await this.menuButton.click();
    }

    async clickOnTheShoppingCart() {
        await this.shoppingCartButton.click();
    }

    async clickOnProduct(product: string) {
        await this.page
            .getByRole('button', { name: `View details for ${product}`, exact: true })
            .filter({ has: this.productName })
            .click();
        await this.backToProductsButton.waitFor({ state: 'visible' });
    }

    async addProductToCartFromPLP(product: string) {
        await this.productDescription.filter({ hasText: product }).getByRole('button', { name: 'Add to cart' }).click();
    }
}
