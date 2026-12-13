import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  advertisementPath,
  createAdvertisement,
  deleteOwnedAdvertisement,
  findOwnAdvertisementId,
  readCreatedAdvertisement,
} from '../helpers/advertisements.js';
import { test as base, expect } from './auth.fixture.js';

const photo = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function advertisementData(fields = {}) {
  return {
    title: `Тест UI ${randomUUID()}`,
    description: 'Объявление для проверки публикации на Testboard.',
    price: 1234,
    quantity: 2,
    photo,
    ...fields,
  };
}

export const test = base.extend({
  advertisements: async ({ request, sellerAuth }, use) => {
    const ids = new Set();
    try {
      await use({
        async create() {
          const ad = advertisementData();
          const id = await createAdvertisement(request, sellerAuth.token, ad);
          ids.add(id);
          return { ...ad, id };
        },
        remember(id) {
          ids.add(id);
        },
        async recoverByTitle(title) {
          const id = await findOwnAdvertisementId(request, sellerAuth, title);
          if (id) {
            ids.add(id);
          }
          return id;
        },
      });
    } finally {
      const failures = (await Promise.allSettled(
        [...ids].map((id) => deleteOwnedAdvertisement(request, sellerAuth, id)),
      )).filter((result) => result.status === 'rejected');
      if (failures.length) {
        throw new Error(failures.map(({ reason }) => reason.message).join('\n'));
      }
    }
  },
  creationTraffic: async ({ page, advertisements }, use) => {
    const submissions = [];
    const firstSubmission = Promise.withResolvers();
    let expectedTitle;

    async function rememberCreation(browserRequest, title) {
      let response;
      try {
        response = await browserRequest.response();
        const id = await readCreatedAdvertisement(response);
        advertisements.remember(id);
        return id;
      } catch (error) {
        // После навигации браузер может потерять тело ответа на уже выполненную публикацию.
        if (title && (!response || response.status() === 201)) {
          const id = await advertisements.recoverByTitle(title);
          if (id) {
            return id;
          }
        }
        throw error;
      }
    }

    function trackCreation(browserRequest) {
      if (browserRequest.method() !== 'POST' || new URL(browserRequest.url()).pathname !== advertisementPath) {
        return;
      }
      const submission = rememberCreation(browserRequest, expectedTitle).then(
        (id) => ({ id }),
        (error) => ({ error }),
      );
      submissions.push(submission);
      firstSubmission.resolve(submission);
    }

    page.on('request', trackCreation);
    try {
      await use({
        expectTitle(title) {
          expectedTitle = title;
        },
        async publishedId() {
          const { id, error } = await firstSubmission.promise;
          if (error) {
            throw error;
          }
          return id;
        },
        get requestCount() {
          return submissions.length;
        },
      });
    } finally {
      page.off('request', trackCreation);
      await Promise.all(submissions);
    }
  },
});

export { expect };
