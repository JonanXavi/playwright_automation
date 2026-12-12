import { test as base, type APIResponse } from '@playwright/test';
import { getAuthToken } from '../utils/helpers';
import { generateBookingData } from '../utils/testdata';

type CreatedBooking = {
    response: APIResponse;
    bookingData: ReturnType<typeof generateBookingData>;
    bookingId: number | undefined;
    booking: unknown;
    recordDeletion: (deleteResponse: APIResponse) => void;
};

export const test = base.extend<{ createBooking: (authToken?: string) => Promise<CreatedBooking> }>({
    createBooking: async ({ request }, use) => {
        const reservations = new Map<number, string | undefined>();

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
                reservations.set(bookingId, authToken);
            }

            return {
                response,
                bookingData,
                bookingId,
                booking: body?.booking,
                recordDeletion: (deleteResponse) => {
                    if (bookingId !== undefined && deleteResponse.ok()) {
                        reservations.delete(bookingId);
                    }
                },
            };
        });

        for (const [id, authToken] of reservations) {
            await base.step(`Clean up booking ${id}`, async () => {
                const token =
                    authToken ??
                    (await getAuthToken(request).catch((error: unknown) => {
                        const reason = error instanceof Error ? error.message : 'API authentication failed';
                        throw new Error(`Could not clean up booking ${id}: ${reason}`);
                    }));
                const response = await request.delete(`/booking/${id}`, { headers: { Cookie: `token=${token}` } }).catch(() => {
                    throw new Error(`Could not clean up booking ${id}: DELETE request could not be completed`);
                });
                if (!response.ok()) {
                    throw new Error(`Could not clean up booking ${id}: HTTP ${response.status()}`);
                }
            });
        }
    },
});
