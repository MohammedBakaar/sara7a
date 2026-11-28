import { createClient } from "redis";
export const Client = createClient();
Client.on('error', (err) => console.error('Redis Client Error', err));

