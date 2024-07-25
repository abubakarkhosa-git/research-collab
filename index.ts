import express, { Request, Response } from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import folderRoutes from './routes/folderRoutes';
import fileRoutes from './routes/fileRoutes';
import teamRoutes from './routes/teamRoutes';
import stipeRoute from './routes/subscription';
import organizationRoute from "./routes/organizationRoutes"
import { subscribeCronJob } from './utils/crone';
import userRoutes from "./routes/userRoutes"

// import stripeCustomerRoute from './routes/stripeCustomer';


const port = 4000;

let corsOptions = {
    origin: '*',
    optionsSuccessStatus: 200 
}

const app = express();

app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use("/api/v1/users", userRoutes);
app.use('/api/folders',folderRoutes);
app.use('/api/files',fileRoutes);
app.use('/api/v1/team', teamRoutes);
app.use('/api/v1/stipe', stipeRoute);
app.use('/api/v1/organization', organizationRoute);

// app.use('/api/stripeCustomer', stripeCustomerRoute);




app.get('/api/', (req: Request, res: Response) => {
    res.send('default root path')
});

app.listen(port, () => {
    subscribeCronJob()
    console.log(`Example app listening on port ${port}`)
})