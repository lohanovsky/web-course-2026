# Zen Money — сервер

Запуск: `npm install`, затем `npm start` или `node server.js`. Сервер работает на порту 3001 и раздаёт клиент: http://localhost:3001.
SQLite-база и категории «Еда», «Зарплата», «Транспорт» создаются автоматически. Файл базы не добавляется в Git.

## API

`GET/POST /categories`, `GET/POST /transactions`, `PUT/DELETE /transactions/:id`.
Фильтры операций: `?category_id=1&type=expense&from=2026-01-01&to=2026-12-31`.
Ошибки возвращаются как `{ "error": "..." }`; отсутствуют операции — 404, неверные данные — 400.

## Проверка запросов

Ниже — фактический лог проверки всех методов на временной базе.

```text
GET /categories -> 200 [{"id":1,"name":"Еда","type":"expense"},{"id":2,"name":"Зарплата","type":"income"},{"id":3,"name":"Транспорт","type":"expense"}]
POST /categories -> 201 {"id":4,"name":"Подарки","type":"income"}
POST /transactions -> 201 {"id":1,"amount":100,"category_id":1,"date":"2026-11-01","comment":"Обед"}
POST /transactions -> 201 {"id":2,"amount":5000,"category_id":2,"date":"2026-12-01","comment":"Зарплата"}
POST /transactions -> 201 {"id":3,"amount":50,"category_id":3,"date":"2026-10-01","comment":"Автобус"}
GET /transactions?category_id=1&type=expense&from=2026-11-01&to=2026-11-30 -> 200 [{"id":1,"amount":100,"category_id":1,"date":"2026-11-01","comment":"Обед","category_name":"Еда","type":"expense"}]
GET /transactions?type=income -> 200 [{"id":2,"amount":5000,"category_id":2,"date":"2026-12-01","comment":"Зарплата","category_name":"Зарплата","type":"income"}]
PUT /transactions/1 -> 200 {"id":1,"amount":150,"category_id":4,"date":"2026-11-02","comment":"Подарок"}
POST /transactions -> 400 {"error":"Сумма должна быть числом больше нуля"}
POST /transactions -> 400 {"error":"Категория не найдена"}
POST /transactions -> 400 {"error":"Укажите корректную дату"}
POST /categories -> 400 {"error":"Укажите название категории"}
GET /transactions?type=bad -> 400 {"error":"Неверный тип операции"}
PUT /transactions/999 -> 404 {"error":"Операция не найдена"}
DELETE /transactions/999 -> 404 {"error":"Операция не найдена"}
DELETE /transactions/1 -> 200 {"success":true}
GET /transactions -> 200 [{"id":2,"amount":5000,"category_id":2,"date":"2026-12-01","comment":"Зарплата","category_name":"Зарплата","type":"income"},{"id":3,"amount":50,"category_id":3,"date":"2026-10-01","comment":"Автобус","category_name":"Транспорт","type":"expense"}]
```
