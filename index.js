import 'dotenv/config';
import express from "express";
import path from 'path';
import { MongoClient, ObjectId } from "mongodb";
const publicPath = path.resolve('public')
const dbName = 'node-project';
const collectionName = 'todo';
// const url = 'mongodb://localhost:27017/';
const url = process.env.MONGODB_URL;
const client = new MongoClient(url);
const connection = async () => {
    const db = await client.connect();
    return client.db(dbName);
}
const app = express();
app.use(express.static(publicPath));
app.use(express.urlencoded({ extended: false }));
app.set('view engine', 'ejs');
app.get('/', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.find().toArray();
    // console.log(result);
    resp.render('list', { result })
})
app.post('/add', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.insertOne(req.body);
    if (result) {
        resp.redirect('/')
    } else {
        resp.redirect('/add')
    }
})
app.get('/delete/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        resp.redirect('/')
    } else {
        resp.send('somthing went wrong..')
    }
})
app.get('/update/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (result) {
        resp.render('update', { result })
    }
})
app.post('/update/:id', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    const filter = { _id: new ObjectId(req.params.id) };
    const updatedData = { $set: { title: req.body.title, description: req.body.description } }
    const result = await collection.updateOne(filter, updatedData);
    if (result) {
        resp.redirect('/')
    } else {
        resp.send('something went wrong');
    }
})
app.post('/multi-delete', async (req, resp) => {
    const db = await connection();
    const collection = db.collection(collectionName);
    let selectedTask = undefined;
    if (Array.isArray(req.body.selectedTask)) {
        selectedTask = req.body.selectedTask.map((id) => new ObjectId(id))
    } else {
        selectedTask = [new ObjectId(req.body.selectedTask)];
    }
    const result = await collection.deleteMany({ _id: { $in: selectedTask } });
    if (result) {
        resp.redirect('/')
    } else {
        resp.send('something went wrong');
    }
    // resp.send('ok');
})
app.get('/add', (req, resp) => {
    resp.render('add')
})
app.get('/update', (req, resp) => {
    resp.render('update')
})
app.post('/update', (req, resp) => {
    resp.redirect('/')
})
const PORT = process.env.PORT || 2200;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});