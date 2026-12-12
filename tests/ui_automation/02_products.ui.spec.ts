import { test, expect } from '../../fixtures/base';
import * as allure from 'allure-js-commons';
import { ENV } from '../../utils/env';
import products from '../../data/products.json';

test.describe('Products | Product listing and detail pages', { tag: '@ui' }, () => {
    test.beforeEach(async ({ authPage }) => {
        await allure.owner('Jonathan Fernández');
        await allure.tags('Products');

        await authPage.login(ENV.USER, ENV.PASSWORD);
    });

    test('Displays all available products correctly on the Product Listing Page (PLP)', async ({ productListPage }) => {
        await allure.severity('critical');
        await allure.description(
            'Verifies that all available products are correctly displayed on the Product Listing Page, including name, price, and image.'
        );

        const productsNames = products.map((product) => product.name);
        const productsDetails = products.map((product) => product.description);
        const productsPrices = products.map((product) => product.price);

        await test.step('Validate that all product names are displayed correctly', async () => {
            await expect(productListPage.productName).toHaveText(productsNames);
        });

        await test.step('Validate that all product descriptions are displayed correctly', async () => {
            await expect(productListPage.productDetail).toHaveText(productsDetails);
        });

        await test.step('Validate that all product prices are displayed correctly', async () => {
            await expect(productListPage.productPrice).toHaveText(productsPrices);
        });
    });

    test('Displays correct product information on the Product Detail Page (PDP)', async ({ productListPage, productDetailPage }) => {
        await allure.severity('critical');
        await allure.description(
            'Validates that the Product Detail Page shows accurate product information such as name, description, price, and image.'
        );

        const productsData = products;
        const productsNumber = productsData.length;

        for (let i = 0; i < productsNumber; i++) {
            await test.step(`Open the Product Detail Page for "${productsData[i].name}"`, async () => {
                await productListPage.clickOnProduct(productsData[i].name);
            });

            await test.step('Validate that the product name, description, and price are correct', async () => {
                await expect(productDetailPage.productName).toHaveText([productsData[i].name]);
                await expect(productDetailPage.productDetail).toHaveText([productsData[i].description]);
                await expect(productDetailPage.productPrice).toHaveText([productsData[i].price]);
            });

            await test.step('Navigate back to the Product Listing Page', async () => {
                await productDetailPage.clickBackToProductsButton();
            });
        }
    });
});
