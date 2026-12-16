Akhila Garre - garreakhila
Daniel Qi - danyman19
Mai Le - mainle-git

Working agreement:

- "Done" for a PR means at least one member of the group approved it.
- Communication: We have exchanged numbers, so we will communicate through iMessage
- Splitting work: Before each assignment we will divy up the work through IMessage
- Disagreements: We will make sure to work through any disagreements professionally and stay open-minded through our conversations and will communicate our thoughts.

# What is Syllabus-to-Calendar Parser?

Syllabus-to-Calendar Parser is a tool that allows users to copy and paste text from a course syllabus. The application uses string processing or a lightweight API to identify important due dates and display them in a custom, interactive dashboard calendar.

# Design Decision:

### Akhila Garre

#### Decision: Service-layer validation

I decided to place the event validation in the service layer rather than the controller or repository. I contemplated keeping the validation in the controller layer as well as it could validate incoming requests but I felt like it would mix business rules with HTTP request handling and make it more complicated to reuse those rules. Even if I had enforced the validation in the repository, it would also mix the validation logic with file storage responsibilites. By keeping the validation in the service layer, we can enforce consistent rules before events are saved regardless of how the service is called. This way it is also easier to test and maintain the code for the future if we ever decide to change how events are stored or add ways to create events. In the end, we decided to keep the validation checks in the services layer because it helps format everything for the repository and the services layer will check formatting and own the rules. The repository layer is kept just for receiving informaition, not checking for formatting. Now the files are all organized separately where the controller will handle requests and responses, the service validates event rules and the repository will read and write events.json.

#### Design Decision Sprint 3:

For my service-layer tests, I followed the Unit 13 approach of mocking the repository with Jest's jest.unstable_mockModule() so the tests would not depend on a running database. An alternative I considered for this was testing the service against a real MongoDB test database. I think mocking the repository is the better approach for this because its purpose is to very the service's business rules like the event validation, ID assignment, deletion, etc. rather than testing the database operations. Using a real database would introduce additional setup and make the tests slower and make it harder to focus on the service logic. The tradeoff is that the mocked tests cannot confirm that hte repository's MongoDB operations work correctly so those need to be verified separately.

#### Design Decision: sprint 4

For authorization, I decided to handle resource ownership and admin permissions in the service layer instead of putting all the checks in the routes. The requireLogin middleware makes sure the user is logged in before they can access the events routes. Then, when someone tries to delete an event, the events service checks who owns that event and whether the logged-in user is an admin. This way, the permissions are checked based on the actual event instead of just relying on the route.

Another option would have been to handle all of these checks in the routes or controllers, but I felt that keeping them in the service layer made more sense. If we only checked permissions in the routes, a new caller could use the events service directly without going through the route and bypass the authorization check, potentially allowing someone to delete another user's event. By keeping the check in the service layer, the authorization rules apply regardless of where the service is called from. One downside is that the service now needs the logged-in user passed into it, and the event has to be retrieved before deciding if it can be deleted. I thought this was a good tradeoff because it keeps the authorization logic in one place and makes it easier to test.

### Mai Le

#### Decision: Using JSON file storage

We chose to store calendar events in events.json instead of MongoDB for now as it's easier to set up, test, and manage without needing a database. Although MongoDB would be better for larger applications with more users, but JSON was enough for our current feature. We can still switch to a database in the future by keeping the storage operations in the repository layer.

#### Design Decision Sprint 3: Using MongoDB

For Sprint 3, I decided to store day and month as separate fields in our MongoDB schema instead of using a single Date field. This works better for our calendar as we already use separate day and month values when creating, validating, and displaying events. Another option was to use a Date field, which would make it easier to manage events across different years. However, this would require extra changes to our service layer, validation, and calendar display. I chose separate fields because they fit our current calendar structure and require fewer changes.

#### Design Decision Sprint 4: session-based authentication

For Sprint 4, I chose session-based authentication with MongoDB instead of JWTs because sessions are easier to manage and invalidate when users log out. With JWTs, a token could still be used to access the calendar after logout until it expires, unless we maintain a list of revoked tokens, which would add extra complexity to our application. The tradeoff is that sessions require server-side storage, but I think it's worth it for better control and security. I also used bcrypt to hash passwords and assigned roles on the server to prevent users from giving themselves admin access.

### Daniel Qi

#### Decision: Click a date to create an event

I decided to, UI wise, have a user create an event by clicking on the date they want the event to be at. The alternative would be for the user instead to fill out a form where they have to manually enter the month and the date along with the title and description. I felt like it would be easier for the user to just click on they day they wanted which would also prevent user related errors when entering the date. Another reason this system works is because right now the calendar only shows the current month. If we were to add the ability to move between months it could be useful for the user to so be able to create an event without having to cycle to that month in the calendar.

### Design Decision Sprint 3: Where the remove button was and how it affected the HTMX

When building the UI I decided to have the remove button within the popup instead of on the event object itself. The alternative would be for the remove button to be directly on the event. One upside to this method is that when setting up the HTMX, you can easily have the hx-target be itself, meaning when an empty send is sent it can easily be destroyed. One reason I chose not to do this method is that when the UI was shrunk to be the width of a phone (375 px), the size of the event was tiny and a remove button would completely block out the clickability of the event. To circumvent the above problem I had to dynamically set the hx-target based on what event was clicked.

### Design Decision Sprint 4:

When working on the focus functionality so the website was navigatable through keyboard only, I decided to implement a Alt-Shift-N keybind to recenter the focus back, specifically the top of the page or inside the popup if one was open. The alternative would be for there to be no keybind and just require the user to tab back manually. The problem with this is it took many tabs to recenter the focus, especially because with the popup open the user would really only want to select the elements inside the popup. My change helped the user's quality of life while still allowing full control of their focus.

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/danyman19/326_Project.git
cd 326_Project
```

### 2. Install dependencies

```bash
npm install
```

### 3. Authentication Setup

Copy `.env.example` to `.env` and set `MONGODB_URI` and `SESSION_SECRET`. Do not commit `.env`.

We use bcrypt to hash passwords and mongoDB sessions to manage logins.

How to use:

1. Sign up at `/signup` (default role: member).
2. Log in at `/login` to access calendar.
3. Click Log out to end the session.

To create an admin:

1. Sign up for an account.
2. Add its email to `ADMIN_EMAILS` in `.env`.
3. Run `node scripts/makeAdmin.js`.

Alternatively you can run `npm run seed`, which will seed an admin with email: admin@gmail.com and password: supersecret

### 4. Start MongoDB

Start MongoDB with:

```bash
dc-up mongo
```

The app uses mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin by default. Use MONGODB_URI to set a different connection

### 5. Build Tailwind CSS

```bash
npm run build:css
```

### 6. Start the server

```bash
npm start
```

### 7. Open app

Go to

```text
http://localhost:3000
```

To access the calendar

```text
http://localhost:3000/events
```

# Calendar Feature - Sprint 2

### Overview

For Sprint 2, our team implemented a calendar that allows users to add, view, and delete events. Users can select a date, view, and delete events. Events are saved in `events.json` and remain available after restarting the server.

### How to use the Calendar

1. Start the server using npm start
2. Open http://localhost:3000/events
3. Click on a date in the calendar to add an event
4. Enter an event title and description
5. Click "Add event" to save the event. The new event event will be on the selected date. lick "Cancel" if you don't want to add the event
6. Click on an existing event to view its title, date, and description
7. Click Delete to remove the event, or Close to return to the calendar without making changes

### How to do Health Check

Open http://localhost:3000/health
The expected json is the status of "ok" and a uptime in seconds.

### Validation and Error Handling

- **Day and month**: must be valid integers, with the month between 1 and 12 and the day within the allowed range. Invalid dates will return `400 Bad Request`.
- **Event title**: must be nonempty text. Missing or invalid titles return `400 Bad Request`.
- **Event description**: Optional, but must be text. Invalid descriptions return `400 Bad Request`.
- **Invalid JSON requests**: Malformed JSON and a request body of null return `400 Bad Request`.
- **Event deletion**: delete a nonexistent event return `404 Not Found`.
- **Unknown routes**: requests to nonexistent routes return `404 Not Found`.
- **Server errors**: Unexpected errors are logged and return `500 Internal Server Error`.
- **Frontend errors**: displays alerts for failed requests, connection errors, or timeouts.

### Sprint 3 - MongoDB, Jest, HTMX, and Tailwind CSS

For Sprint 3, our team focused on improving the application's data storage, testing, user interactions, and appearance.

We made four main changes:

- Replaced JSON file storage with MongoDB using Mongoose.

- Added automated service-layer tests using Jest.

- Implemented HTMX to update calendar content without reloading the entire page.

- Added Tailwind CSS to improve the application's appearance and responsive layout.

#### 1. MongoDB

We created a Mongoose schema for event details (day, month, title, and description). The repository supports:

- `getAll()` - Retrieves all events.
- `findById()` - Finds an event by ID.
- `create()` - Creates an event.
- `updateById()` - Updates an event.
- `removeById()` - Deletes an event.

MongoDB assigns unique ObjectIds to events, and a DTO converts them into string IDs for the frontend.

**Routes using MongoDB:**

- `GET /events` - Retrieves events from MongoDB.
- `POST /events` - Creates and saves an event.
- `DELETE /events/:id` - Deletes an event.

**How to verify:**

- Start MongoDB using dc-up mongo and run npm start.

- Open http://localhost:3000/events.

- Create an event using POST /events.

- Refresh the page or restart the server to verify the event is still saved.

- Delete the event using the calendar, which calls DELETE /events/:id.

#### 2. Jest Testing

We added Jest tests to check event validation, creation, deletion, and retrieval. We use jest.unstable_mockModule() to mock repository functions, allowing the tests to run without MongoDB.

**How to verify:**

Run:

```bash
npm test
```

The tests are located in `__tests__/eventsService.test.js`.

#### 3. HTMX

We added HTMX to update the calendar without reloading the entire page. We also created reusable EJS partials for the calendar and event popups.

**How to verify:**

- Open http://localhost:3000/events.

- Click the Previous or Next month button.

- The calendar should display the selected month without a full-page reload.

- Create or delete an event to see the calendar update.

#### 4. Tailwind CSS

We added Tailwind CSS to improve the calendar's layout, buttons, spacing, and responsive design. The source styles are in src/input.css, and the generated stylesheet is public/style.css.

**How to verify:**

- Run npm run build:css.

- Start the application using npm start.

- Open http://localhost:3000/events.

- Resize the browser or use Chrome Developer Tools to see how the calendar adapts to smaller screens.

#### Sprint 4 - Accessibility, Authentication, Authorization

#### 5. Accessibility audit / Changes

Initial Audit:
Currently the calendar has no keyboard control, as the events and days cannot be selected through tab, and nothing can be clicked without the mouse. There are missing labels within the add event popup form. The color contrast on some of the buttons and hover are not properly contrasted.
Changes: Added keyboard control, added missing labels, fixed colors.

**How to verify:**

- Navigate page with tab (all events and days can be selected.)
- Press space or enter to click on a selected event, day, or button.
- When popups are closed focus should fall on a relevant item
- Alt-Shift-N to reset focus to relevant starting point
- Inspect forms to verify labels exist
- Color contrast checker to check colors

#### 6. Authentication and Authorization

We added user authentication and role-based authorization. Users can sign up, log in, and log out. Passwords are hashed using bcrypt, and MongoDB sessions keep users logged in. New accounts are assigned the `member` role by default. We also added an `admin` role with additional permissions.

**How to verify Authentication:**

- Sign up at `/signup` and log in at `/login`.
- Log out using the Log out button.
- Confirm incorrect passwords return `401 Unauthorized` and duplicate signups return `409 Conflict`.
- Verify that signup always assigns the `member` role, even if an admin role is requested.

**How to verify Authorization (Event Ownership):**

Our authorization rules are enforced in the service layer. Members can only delete their own events, while admins can delete events belonging to any user.

To test the ownership rule:

1. Sign up for two separate accounts (User A and User B). Both accounts will have the default `member` role.
2. Log in as User A and create an event on the calendar.
3. Log out of User A and log in as User B.
4. Have User B attempt to delete the event created by User A.
5. The request should return `403 Forbidden` because User B does not own the event.
6. Log back in as User A and verify that User A can successfully delete their own event.
7. Log in using an admin account and attempt to delete an event created by User A. The admin should be able to successfully delete it.

**Creating an Admin Account:**

1. Sign up for an account.
2. Add its email to `ADMIN_EMAILS` in `.env`.
3. Run `node scripts/makeAdmin.js`.
4. Log in using the admin account to test admin permissions.

**Authorization Testing:**

We also added Jest service-layer tests using mocked repository functions to verify that:

- Event owners can delete their own events.
- Non-owners receive a `403 Forbidden` error when attempting to delete another user's event.
- Admins can delete events belonging to other users.
- Requests for nonexistent events return `404 Not Found`.

**Environment Variables:**

- MONGODB_URI: Connection string to connect to MongoDB. Application fails without it.
- SESSION_SECRET: Secret used to sign session IDs. Application fails without it.
- PORT: Port used by the server. Application defaults to a port of 3000.
- NODE_ENV: What mode code is running in. Defaults to development.
- ADMIN_EMAILS: Determines which users get to be an admin. Application runs without any admin users if left empty.

Example .env:
MONGODB_URI=mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin
SESSION_SECRET=8c71f4a2e9d063b5b6a18f42c0d97e31a5f8b2e6d4c0917fa3e85b2c6d7094e1
PORT=3000
NODE_ENV=development
ADMIN_EMAILS=admin@gmail.com,...

### System Diagram

![System Diagram Sprint 4](updated_sprint4_diagram.jpeg)
