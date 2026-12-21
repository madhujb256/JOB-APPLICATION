# Job Tracker

When I apply for two roles at the same company, I want to see which one I heard back about. Each application will have its own entry, even if the company name is the same.

## How it will work

The main page will show the application list and a count for each status. I can search by company or role and filter by status. For example, searching for "developer" and selecting Interview should show only developer roles that reached the interview stage and are still there.

To add an application, I'll enter the company, role and date I applied. The status will start as Applied. I can also save the job link and a short note. If I get a response, I can edit the same entry and change its status to Interview, Offer, Rejected or Withdrawn. Deleting an entry will ask for confirmation.

## Project structure

- `client/` holds the React page and form. I'll use Vite to run the frontend locally.
- `server/` holds the Express API and tests. The API will validate each entry before saving it through Mongoose.
- MongoDB runs locally in Docker. One collection is enough because each entry contains everything needed to track that application.

This version is for one person on a trusted computer. It won't need a login or a cloud database.

## Build order

1. Connect Node.js to MongoDB and define the application fields and validation rules.
2. Build and test the API. Use GET and POST on `/api/applications` to list and add entries, then PATCH and DELETE on `/api/applications/:id` to edit and remove them. Use `GET /api/health` to check the server.
3. Connect the React form and list to the API. Add search, filters and status counts.

## Checks before submission

- Add two roles at the same company. Refresh the page and check that both are still there.
- Move one role from Applied to Interview. Check both counts and make sure the other role hasn't changed.
- Try a blank company name, an invalid date and an unsupported status. Check that the API rejects each one.
- Combine search and status filters, then clear them to see the full list again.
- Cancel a deletion, then confirm it on a second attempt. Check that only the selected record is removed from MongoDB.
- Check how the page handles loading, an empty list and a failed save. Test the API with an invalid ID and a missing record.
- Run the API tests and the React production build. Add screenshots, known limitations and the Code0 tasks I verified to the README.

## Local database

Start Docker Desktop and run `docker compose up -d --wait` from the project folder. The first run downloads the MongoDB image. After that, the database can run offline.

The connection string is `mongodb://127.0.0.1:27017/job_tracker`. Run `docker compose stop` to stop the database and keep the saved entries.
