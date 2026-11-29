import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

export async function startTestApp() {
    dotenv.config({ path: path.resolve(process.cwd(), 'env') });

    const uri = process.env.MONGO_URI_TEST;
    if (!uri) throw new Error('Set MONGO_URI_TEST in server/.env');

    const dbName = new URL(uri).pathname.replace('/', '');
    if (!dbName.endsWith('_test')) {
        throw new Error('NOGO_URI_TEST must point to a database ending with _test');
    }

    process.env.NODE_ENV = 'test';
    process.env.MONGO_URI = uri;
    process.env.BCRYPT_COST = '4';

    const { connectDB } = await import('../../src/config/db.js');
    const { app } = await import('../../src/app.js');
    await connectDB(uri);
    return app;
}

export async function stopTestApp() {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
}