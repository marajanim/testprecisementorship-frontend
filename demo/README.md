# Demo data

| File | What |
|---|---|
| `data/courses.json` | Sample courses. Bundles list the ids of their courses |
| `data/seed.js` | Made-up students, orders, exams, questions, earnings and site settings |
| `api.js` | Answers each request (`GET /course/get`, `POST /order/create`, ...) from that data |
| `adapter.js` | Sends every axios request to `api.js` instead of a server |

To use a real server later: remove the `@/demo/adapter` imports in `utils/EndPoints.js` and `lib/axios.js`, and set the server address there in place of `/demo-api`.
