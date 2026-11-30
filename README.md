# DogWalkingProject

Единый репозиторий проекта (`frontend/` + `backend/`). Старые репозитории не используем.

## Старт работы (1 раз)
```bash
git clone https://github.com
cd DogWalkingProject
```

## Порядок первого запуска проекта (обязательно в этом порядке)

1. **Установить необходимое:**
   * .NET SDK (8.0+) — проверить командой `dotnet --version`;
     если нет — скачать с dotnet.microsoft.com или поставить через
     `winget install Microsoft.DotNet.SDK.8`
   * PostgreSQL + pgAdmin

2. **Создать/пересоздать БД в pgAdmin:**
   ```bash
   # Удалить dog_walking_db, затем создать заново.
   # Это критично: убирает рассинхронизацию миграций.
   ```

3. **Настроить пароль:**
   *опционально
   В папке `backend` создать `appsettings.Development.json` и прописать туда
   строку подключения со своим паролем.
   Не хранить пароли в `appsettings.json` и не коммитить `.Development.json`.

4. **Установить/восстановить пакеты (NuGet):**
   ```bash
   cd backend
   dotnet restore
   ```
   Успех — сообщение `Restore completed` для всех проектов.
   NuGet встроен в `dotnet`, отдельно его ставить не нужно.
   Если restore падает с ошибкой — удалить папки `bin` и `obj` и повторить.

5. **Применить миграции:**
   ```bash
   dotnet ef database update
   ```
   Ожидать `Done.`. Сообщения про `Acquiring an exclusive lock` — норма,
   если в конце `Done`.

6. **Запустить проект:**
   ```bash
   dotnet run
   ```

7. **Проверить Swagger:**
   Открыть в браузере: `https://localhost:7281/swagger`
   (резервный адрес без SSL: `http://localhost:5080/swagger`).
   Точный порт смотреть в консоли после запуска — строка
   `Now listening on: https://localhost:<порт>`.
   В Swagger нажать **Try it out** на любом GET без замка, затем **Execute**.
   Успех — ответ `200 OK` (даже если в ответе пустой массив `[]`).

   **Быстрая проверка (End-to-End)**
      В Swagger вызовите POST `/api/auth/register` с тестовыми данными:
      ```bash
      json
      {
      "email": "test@example.com",
      "password": "StrongPassword123!",
      "firstName": "Ivan",
      "lastName": "Petrov"
      }
      ```
      Убедитесь в ответе 200/201.
      В pgAdmin проверьте таблицу Users: должна появиться строка с test@example.com.

## Правила для команды

* **Не запускать одновременно** `dotnet ef database update` и `dotnet run` —
  сначала миграции, потом запуск.
* **При удалении файлов миграций** обязательно удалять БД в pgAdmin,
  иначе будет конфликт.
* **Коммитить миграции**: после `dotnet ef migrations add <Name>` сразу делать
  коммит.
* **Не коммитить пароли**: использовать `appsettings.Development.json` +
  `.gitignore`.

## Порядок работы каждый день

1. **Обновить `main` перед работой:**
   ```bash
   git checkout main
   git pull
   ```

2. **Создать ветку под свою задачу (в `main` напрямую не пишем):**
   ```bash
   git checkout -b название-задачи
   ```

3. **Сохранить и отправить изменения на GitHub:**
   ```bash
   git add .
   git commit -m "Что сделано"
   git push -u origin название-задачи
   ```

4. **Объединить с `main` на сайте GitHub:**
<<<<<<< HEAD
   Нажать **Compare & pull request** -> **Create pull request** -> **Merge pull request** -> **Delete branch**.

=======
   Нажать **Compare & pull request** -> **Create pull request** -> **Merge pull request**
>>>>>>> 359dd6a (Добавлены страницы питомцев, создание заказа и логика)

## Основные команды Git

* `git status` — текущая ветка и изменённые файлы
* `git branch` — список всех веток
* `git pull` — скачать обновления с GitHub
* `git checkout main` — перейти в главную ветку
* `git checkout -b имя` — создать новую ветку и перейти в неё
* `git restore файл` — отменить несохранённые изменения в файле
* `git log -n 5 --oneline` — последние 5 коммитов

## Основные команды dotnet

| Действие | Команда |
| --- | --- |
| Восстановить пакеты | `dotnet restore` |
| Собрать проект | `dotnet build` |
| Создать миграцию | `dotnet ef migrations add <Name>` |
| Применить миграции | `dotnet ef database update` |
| Удалить последнюю миграцию | `dotnet ef migrations remove` |
| Список миграций | `dotnet ef migrations list` |
```
