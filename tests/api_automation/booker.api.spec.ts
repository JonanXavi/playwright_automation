import { expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
import { test } from '../../fixtures/booking';
import { getAuthToken } from '../../utils/helpers';
import { generateBookingData } from '../../utils/testdata';

test.describe('Booking API | Reservation management', { tag: '@api' }, () => {
    test.beforeEach(async () => {
        await allure.owner('Jonathan Fernández');
        await allure.tags('Booking API');
    });

    test('[GET] Returns the list of existing reservations', async ({ request }) => {
        const response = await request.get(`/booking`);
        expect(response.status()).toBe(200);

        const responseBody = await response.json();
        expect(responseBody.length).toBeGreaterThan(0);
        expect(responseBody[0]).toHaveProperty('bookingid');
    });

    test('[POST] Creates a new reservation successfully', async ({ createBooking }) => {
        await test.step('Create and verify the booking', async () => {
            const { response, bookingData, bookingId, booking } = await createBooking();
            expect(response.ok()).toBeTruthy();
            expect(response.status()).toBe(200);
            expect(Number.isInteger(bookingId)).toBe(true);
            expect(booking).toHaveProperty('firstname', bookingData.firstName);
            expect(booking).toHaveProperty('lastname', bookingData.lastName);
            expect(booking).toHaveProperty('totalprice', bookingData.totalPrice);
            expect(booking).toHaveProperty('depositpaid', bookingData.depositPaid);
        });
    });

    test('[PATCH] Updates specific fields of an existing reservation', async ({ request, createBooking }) => {
        const authToken = await test.step('Authenticate for PATCH', () => getAuthToken(request));

        const { response, bookingId } = await createBooking(authToken);
        expect(response.status(), 'Reservation setup should succeed').toBe(200);
        expect(Number.isInteger(bookingId), 'Reservation setup should return a booking ID').toBe(true);

        const bookingData = generateBookingData();

        const updateRequest = await request.patch(`/booking/${bookingId}`, {
            headers: {
                Cookie: `token=${authToken}`,
            },
            data: {
                firstname: bookingData.firstName,
                lastname: bookingData.lastName,
                additionalneeds: bookingData.additionalNeeds,
            },
        });
        expect(updateRequest.status()).toBe(200);

        const responseBody = await updateRequest.json();
        expect(responseBody.firstname).toBe(bookingData.firstName);
        expect(responseBody.lastname).toBe(bookingData.lastName);
        expect(responseBody.additionalneeds).toBe(bookingData.additionalNeeds);
    });

    test('[DELETE] Deletes an existing reservation', async ({ request, createBooking }) => {
        const authToken = await test.step('Authenticate for DELETE', () => getAuthToken(request));

        const { response, bookingId, recordDeletion } = await createBooking(authToken);
        expect(response.status(), 'Reservation setup should succeed').toBe(200);
        expect(Number.isInteger(bookingId), 'Reservation setup should return a booking ID').toBe(true);

        const deleteRequest = await request.delete(`/booking/${bookingId}`, {
            headers: {
                Cookie: `token=${authToken}`,
            },
        });
        recordDeletion(deleteRequest);
        expect(deleteRequest.status()).toBe(201);
        expect(deleteRequest.statusText()).toBe('Created');
    });
});
