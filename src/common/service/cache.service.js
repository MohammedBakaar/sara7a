import { Client } from "../../database/index.js";

export const set = async ({ key, value ,ttl = 300}) => {
  try {
    return await Client.set(key,value,{EX : ttl});
  } catch {
    value = JSON.stringify(value);
    return await Client.set(key, value,{EX : ttl});
  }
};
export const get = async ({ key }) => {
  try {
    return await Client.get(key);
  } catch {
    return JSON.parse(await Client.get(key));
  }
};
export const ttl = async ({ key }) => {
  return await Client.ttl(key);
};
export const expire = async ({ key, ttl = 300 }) => {
  return await Client.expire(key, ttl);
};
export const exists = async ({ key }) => {
  return await Client.exists(key);
};

export const keys = async ({ prefix }) => {
  return await Client.keys(prefix);
};
export const del = async ({keys}) => {
    return await Client.del(keys)
}

export const delByPrefix = async ({ prefix }) => {
  let array = await keys({ prefix })
    return await del({keys:array}); 
}
export const incrBy=async({ key, incr = 1 })=>{
 return await Client.incrBy(key,incr) 
}