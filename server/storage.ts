import { type User, type InsertUser, type Application, type InsertApplication, users, applications } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Application operations
  createApplication(app: InsertApplication): Promise<Application>;
  getApplication(id: string): Promise<Application | undefined>;
  getAllApplications(): Promise<Application[]>;
  getApplicationsByStatus(status: string): Promise<Application[]>;
  updateApplicationStatus(id: string, status: string): Promise<Application | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser = { ...insertUser, id };
    await db.insert(users).values(newUser);
    return newUser as User;
  }

  async createApplication(app: InsertApplication): Promise<Application> {
    await db.insert(applications).values(app);
    const result = await db.select().from(applications).where(eq(applications.id, app.id)).limit(1);
    return result[0]!;
  }

  async getApplication(id: string): Promise<Application | undefined> {
    const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
    return result[0];
  }

  async getAllApplications(): Promise<Application[]> {
    return await db.select().from(applications).orderBy(applications.createdAt);
  }

  async getApplicationsByStatus(status: string): Promise<Application[]> {
    return await db.select().from(applications).where(eq(applications.status, status)).orderBy(applications.createdAt);
  }

  async updateApplicationStatus(id: string, status: string): Promise<Application | undefined> {
    await db.update(applications).set({ status }).where(eq(applications.id, id));
    const result = await db.select().from(applications).where(eq(applications.id, id)).limit(1);
    return result[0];
  }
}

export const storage = new DatabaseStorage();
