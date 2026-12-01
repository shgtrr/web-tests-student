# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

В этом форке выполнена практика по архитектуре UI-тестов. Первый тест перенесён на Page Object, а проверка профиля использует вход через API.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | Выполнена | Проверить ошибки пустой формы входа | Один тест с двумя проверками, перенесённый в практику по архитектуре |
| [Практика по архитектуре](docs/02-architecture.md) | Выполнена | Перенести первый тест на Page Object и проверить email в профиле после входа через API | Два независимых теста, хелпер, фикстура и настройки |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | Ещё минимум 12 UI-тестов, включая пять негативных. Максимум 15 баллов |

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Для сценария «вход через API» нужен действующий учебный аккаунт Testboard. Если аккаунта ещё нет, зарегистрируйте его на стенде. Скопируйте `.env.example` в `.env` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD`.

```bash
cp .env.example .env
```

`BASE_URL` по умолчанию указывает на `https://testboard.avito.com`. Настройки можно передать и через переменные окружения. Гостевой сценарий пустой формы запускается без аккаунта и `.env`.

## Практика по архитектуре

Оба сценария описаны в [tests/practice/login.spec.js](tests/practice/login.spec.js) по схеме Arrange, Act, Assert. Каждый тест использует собственный браузерный контекст.

- **Пустая форма.** Гость отправляет форму входа и видит ошибки «Email обязателен» и «Пароль обязателен».
- **Вход через API.** Фикстура готовит авторизованную страницу. Тест открывает профиль через меню пользователя и проверяет, что видимый email совпадает с `E2E_USER_EMAIL`.

| Модуль | Назначение |
| --- | --- |
| `pages/basePage.js` | Хранит страницу текущего теста и открывает путь относительно адреса стенда |
| `pages/mainPage.js` | Открывает форму входа и профиль через меню пользователя |
| `pages/loginPopupPage.js` | Отправляет форму и предоставляет локаторы сообщений об ошибках |
| `pages/profilePage.js` | Предоставляет локатор email в профиле |
| `helpers/auth.js` | Получает сессию через API и добавляет её в localStorage до загрузки приложения |
| `fixtures/auth.fixture.js` | Передаёт авторизованную страницу как `authedPage` |
| `configs/environment.js` | Читает `.env`, задаёт адрес стенда и проверяет учётные данные при подготовке авторизованной страницы |

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Каждый сценарий отдельно
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'

# Практика по архитектуре и три прогона для проверки повторяемости
npm test -- tests/practice
npm test -- tests/practice --repeat-each=3

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

При падении Playwright сохраняет скриншот и trace в `test-results/`. Откройте trace из HTML-отчёта или передайте путь к `trace.zip` команде `npx playwright show-trace`.

## Сохранение работы

После выполнения задания проверьте состав изменений, создайте коммит и отправьте его в свой форк:

```bash
git status
git add README.md docs/02-architecture.md .env.example playwright.config.js configs fixtures helpers pages tests
git diff --cached
git commit -m "Implement UI test architecture practice"
git push origin main
git rev-parse HEAD
```

Для сдачи используйте ссылку на свой форк и SHA коммита текущего задания. Продолжайте лабораторную в том же репозитории.

`.gitignore` исключает локальный `.env`, файлы сессий, `node_modules/` и результаты запусков. Перед отправкой проверьте состав коммита через `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)
