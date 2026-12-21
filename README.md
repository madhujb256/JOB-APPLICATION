# Job Tracker

Job Tracker keeps a record of the roles I apply for, when I applied and what happened next. Each application has its own status, so I can track two roles at the same company separately.

## Short demo

The sample dashboard has four applications. Two are Applied, one is at Interview and one is Rejected. Select **Applied** to see the two frontend roles. Switch to **Rejected** to see only Amazon. The total stays at four because the filter changes which rows appear.

Use **Add application** to enter a company, role and application date. The status starts at Applied. You can add a job link and a note of up to 500 characters. Use **Edit** to change the status, or **Delete** and confirm to remove the entry.

![Job Tracker dashboard showing all four sample applications](screenshots/dashboard.png)

[View the home page](screenshots/home.png)

<details>
<summary>Add an application</summary>

![Entering a Software Developer Intern application for Google](screenshots/add-application.png)

</details>

<details>
<summary>Filter by status</summary>

**Applied** shows both frontend roles.

![Two applications with Applied status](screenshots/filter-applied.png)

**Rejected** shows only the Amazon backend role.

![One application with Rejected status](screenshots/filter-rejected.png)

</details>

### Manual checks

In a separate test, I added three applications, changed Google's status to Interview and deleted one entry. After a refresh, Google and Amazon were still listed. Searching for Google showed only its row. After clearing the search, the Rejected filter showed only Amazon. The form also blocked a submission with a blank company name.

## How it works

- The React client uses Vite, CSS and the Fetch API. It loads applications once, then filters by company, role and status in the browser.
- The Node.js server uses Express 5 for the API. It checks request fields and returns validation messages to the form.
- Mongoose validates the data and stores it in MongoDB 8. Docker Compose keeps the database in a local volume.

## Setup

Use Node.js 26 with npm, Git and Docker Desktop with Compose. Clone the repository or extract its ZIP file, then open the project folder. The first setup needs internet to download packages and the MongoDB image. In Windows PowerShell, use `npm.cmd` wherever the commands below show `npm` if scripts are disabled.

## Windows quick start

With Node.js, npm and Docker Desktop installed, start Docker Desktop and double-click `Start Job Tracker.cmd` in the project folder. It installs missing dependencies, starts the local MongoDB container and checks the API before opening the dashboard. It expects the default ports 5000 and 5173. Keep the server windows open while using the app. Press Ctrl+C in each to stop it, then run `docker compose stop` in the project folder to stop MongoDB.

## Testing the database model

Start Docker Desktop and run these commands from the project folder with Node.js 26 and npm cied.

```sh
docker compose up -d --wait
cd server
npm ci
npm test
npm run check:db
```

The tests check the validation rules without writing to MongoDB. The last command pings the local database separately. It uses `mongodb://127.0.0.1:27017/job_tracker` by default. To override the connection, copy `.env.example` to `.env` in the server folder and edit `MONGODB_URI`.

## Running the Express API

With MongoDB running, use these commands from the server folder after installing dependencies.

```sh
npm run test:api
npm start
```

The integration test starts its own server and uses a unique local test database on port 27017. It removes that database after the test. The development server listens on http://127.0.0.1:5000 by default. Open `/api/health` to check its connection.

| Request | Result |
| --- | --- |
| GET /api/applications?search=developer&status=Applied | List matching applications, newest application date first. Both filters are optional. |
| POST /api/applications | Create a record with company, role and appliedDate (YYYY-MM-DD). Optional fields are status, jobLink and note. |
| PATCH /api/applications/:id | Change only the submitted fields. Send an empty string to clear the link. |
| DELETE /api/applications/:id | Remove a record and return 204. |

## Running the frontend

Keep the API running. Open a second terminal at the project root.

```sh
cd client
npm ci
npm test
npm run build
npm run dev
```

Open the local URL printed by Vite, normally http://127.0.0.1:5173. Vite forwards requests under `/api` to Express on port 5000. If you change the API port, update `client/vite.config.js` too.

## AI development experience

Copilot Fusion suggested the initial schema. I used ChatGPT to help implement the client and server, compare suggestions, troubleshoot local setup and write tests.

### Code0 review of the application model

I asked Code0 to compare the schema and validation rules with the project plan. It suggested leaving out empty job links. The model now trims pasted links and treats a cleared field as missing.

One suggestion was to check only the protocol after parsing a link. A Node.js check showed that `new URL("https:example.com")` turns it into `https://example.com/`. I kept the check for both slashes so the form can flag incomplete links. I also kept the required status rule because a default only covers an omitted value, and a client could send `null`.

All 14 model and validation tests passed, including the checks for clearing a link and rejecting a null status. The separate MongoDB ping succeeded. The ping checks connectivity only. I checked saving and editing in the running app.

### Code0 review of the Express routes

Code0 suggested separating the Express routes from startup and using the model's save method for edits. This lets the integration test run the same routes on a temporary port. I reused the status list from the model and added checks for empty updates, unexpected fields and repeated search parameters.

During development, 13 HTTP requests passed with in-memory storage standing in for MongoDB. They included a search for C++ with the Interview filter, malformed JSON and a second delete that returned 404. The separate integration command checks persistence against MongoDB.

### Code0 review of the React frontend

Code0 suggested keeping all applications in React state and filtering the displayed rows locally. I corrected the suggested search expression to call `toLowerCase()` on both the search term and each field. I kept one form for adding and editing entries, and handled the empty response from DELETE separately.

Four frontend tests cover combined filters, stable dashboard totals, empty delete responses and validation messages. The client production build also passed.

## Limitations

This app is intended for one person on a trusted computer. There is no login. Keep the database and server local. Filtering loads the entire list into the browser, which is suitable for a small personal tracker. Refresh the page to see changes made in another tab.
