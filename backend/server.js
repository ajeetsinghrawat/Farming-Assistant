import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import registerRouter from "./routes/registerRoutes.js"
import profileRouter from "./routes/profileRoutes.js"
import activityRouter from "./routes/activityRoutes.js"
import chatRouter from "./routes/chatRoutes.js"
import serviceRouter from "./routes/serviceRoutes.js"


const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.send('Server is running!');
});
app.use('/api/register', registerRouter)
app.use('/api/profile', profileRouter)
app.use('/api/activity', activityRouter)
app.use('/api/chat', chatRouter)
app.use('/api/services', serviceRouter)

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
