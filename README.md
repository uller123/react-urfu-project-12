# Чат (Slack)

[![hexlet-check](https://github.com/uller123/react-urfu-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/uller123/react-urfu-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/
Как это должно работать: https://files.hexlet.app/a/ose685

[Открыть чат на Railway](https://hexlet-chat-uller123-production.up.railway.app/)


## Стек

- JavaScript

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/uller123/react-urfu-project-12.git
cd react-urfu-project-12
npm ci
```

## Использование

Для запуска собранного приложения выполните две команды.

```bash
npm run build
npm start
```

Те же команды доступны как `make build` и `make start`. Сервер отдаёт приложение по адресу `http://localhost:5001`.

Во время разработки запустите сервер через `npm start`, а в другом терминале выполните `npm run dev`. Vite откроет приложение на `http://localhost:5002` и проксирует запросы к API и Socket.IO на сервер.

## Мониторинг ошибок

Чтобы включить сбор ошибок в production, задайте `VITE_SENTRY_DSN` в переменных сервиса Railway и запустите новую сборку. Vite подставляет DSN во фронтенд при сборке, поэтому для этой переменной нужен клиентский DSN проекта Sentry или Bugsink. Если переменная пустая, сбор ошибок отключён.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
