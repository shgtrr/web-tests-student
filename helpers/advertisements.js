import { createReadStream } from 'node:fs';

export const advertisementPath = '/api/v1/advertisement';

export async function readCreatedAdvertisement(response) {
  const status = response?.status();
  if (status !== 201) {
    const error = await response?.json().catch(() => null);
    const detail = typeof error?.message === 'string' ? ` Ответ Testboard: ${error.message}` : '';
    const actual = status === undefined ? 'ответ отсутствует' : `получен HTTP ${status}`;
    throw new Error(`Создание объявления. Ожидался HTTP 201, ${actual}.${detail}`);
  }

  const { id } = await response.json();
  if (typeof id !== 'string' || !id) {
    throw new Error('В ответе на создание объявления отсутствует ID.');
  }
  return id;
}

export async function createAdvertisement(request, token, { title, description, price, quantity, photo }) {
  const response = await request.post(advertisementPath, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      title,
      description,
      price,
      quantity,
      photos: createReadStream(photo),
    },
  });
  return readCreatedAdvertisement(response);
}

export async function findOwnAdvertisementId(request, { token, user }, title) {
  const response = await request.get('/api/v1/my/advertisements', {
    headers: { Authorization: `Bearer ${token}` },
    params: { search: title },
  });
  if (!response.ok()) {
    throw new Error(`Поиск опубликованного объявления «${title}» вернул HTTP ${response.status()}.`);
  }

  const { items } = await response.json();
  const matching = items.filter((ad) => ad.title === title && user.id && ad.user_id === user.id);
  if (matching.length > 1) {
    throw new Error(`Найдено несколько объявлений текущего продавца с названием «${title}».`);
  }
  return matching[0]?.id;
}

export async function deleteOwnedAdvertisement(request, { token, user }, id) {
  const headers = { Authorization: `Bearer ${token}` };
  const params = { id };
  const response = await request.get(advertisementPath, { headers, params });

  if (response.status() === 404) {
    return;
  }
  if (!response.ok()) {
    throw new Error(`Проверка владельца объявления ${id} вернула HTTP ${response.status()}.`);
  }

  const ad = await response.json();
  if (ad.id !== id || !user.id || ad.user_id !== user.id) {
    throw new Error(`API не подтвердил, что объявление ${id} принадлежит учебному продавцу.`);
  }

  const deletion = await request.delete(advertisementPath, { headers, params });
  if (![204, 404].includes(deletion.status())) {
    throw new Error(`Удаление объявления ${id} вернуло HTTP ${deletion.status()}.`);
  }
}
