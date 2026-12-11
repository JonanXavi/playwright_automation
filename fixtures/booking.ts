import { test as base, type APIResponse } from '@playwright/test';
import { generateBookingData } from '../utils/testdata';

type CreatedBooking = {
    response: APIResponse;
    bookingData: ReturnType<typeof generateBookingData>;
    bookingId: number | undefined;
    booking: unknown;
};

export const test = base.extend<{ createBooking: (authToken: string) => Promise<CreatedBooking> }>({
    createBooking: async ({ request }, use) => {
        const reservations: { id: number; authToken: string }[] = [];

        await use(async (authToken) => {
            const bookingData = generateBookingData();
            const response = await request.post('/booking', {
                data: {
                    firstname: bookingData.firstName,
                    lastname: bookingData.lastName,
                    totalprice: bookingData.totalPrice,
                    depositpaid: bookingData.depositPaid,
                    bookingdates: bookingData.bookingDates,
                    additionalneeds: bookingData.additionalNeeds,
                },
            });
            const body: { bookingid?: number; booking?: unknown } | null = await response.json();
            const bookingId = body?.bookingid;
            if (typeof bookingId === 'number' && Number.isInteger(bookingId)) {
                reservations.push({ id: bookingId, authToken });
            }

            return { response, bookingData, bookingId, booking: body?.booking };
        });

        for (const { id, authToken } of reservations) {
            const response = await request.delete(`/booking/${id}`, {
                headers: { Cookie: `token=${authToken}` },
            });
            if (!response.ok()) {
                throw new Error(`Could not clean up booking ${id}: HTTP ${response.status()}`);
            }
        }
    },
});
