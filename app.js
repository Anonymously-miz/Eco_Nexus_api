import express from 'express';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import collectionRoutes from './routes/collectionRoutes.js';
import schedulesRoutes from './routes/scheduleRoutes.js';
import complaintRoutes from './routes/complaintRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';



const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ECO NEXUS API' });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use("/collections", collectionRoutes);
app.use("/schedules", schedulesRoutes);
app.use("/complaints", complaintRoutes);
app.use('/notifications', notificationRoutes);
app.use('/dashboard', dashboardRoutes);


app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Something went wrong on the server' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
import 'dotenv/config';


const PORT = process.env.PORT;
