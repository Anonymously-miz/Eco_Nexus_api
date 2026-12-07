import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";
import { fileURLToPath } from "url";
import { validateUser } from "../utils/validators.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const Data_File = path.join(__dirname, '..', 'data', 'user.json');

export async function readUsers(){
    try{
        const data = await fs.readFile(Data_File, 'utf-8');
        if (!data.trim()) return []
        return JSON.parse(data)
    } catch (err){
        if (err.code === "ENOENT") return [];
        throw err;
    }
};

export async function saveUsers(users){
   await fs.writeFile(Data_File, JSON.stringify(users, null, 2));
};

export async function createUser(data){
    const users = await readUsers();

    const existing = users.find(u => u.email === data.email);
    if (existing){
        throw new error ("Email already exists");
    }
    const passwordHash = await bcrypt.hash(data.password, 10);

    const newUser = {
        id: Date.now().toString(),
        name: data.name,
        email: data.email,
        passwordHash: passwordHash,
        phone: data.phone || '',
        role: data.role,
        address: data.address || '',
        area: data.area,
        availability: data.role === "collector" ? true : null,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
    users.push(newUser);
    await saveUsers(users);
    return newUser
};

export async function findUserByEmail(email) {
  const users = await readUsers();
  return users.find(u => u.email === email);
}

export async function findUserById(id) {
  const users = await readUsers();
  return users.find(u => u.id === id);
}


export async function findUsersByRole(role) {
  const users = await readUsers(); // or getAllUsers
  return users.filter(u => u.role === role);
}

export async function findAllUsers(role) {
  const users = await readUsers();
  if (role) {
    return users.filter(u => u.role === role);
  }
  return users;
};

export async function getUsersByRole(role) {
  const users = await readUsers();
  return users.filter(u => u.role === role);
}