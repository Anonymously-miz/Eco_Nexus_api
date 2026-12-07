import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { validateSchedule } from "../utils/validators.js";
import { readFile, writeFile } from "fs"; 
import { createNotification } from './notificationsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const Data_File = path.join(__dirname, '..', 'data', 'collection.json');

export async function readCollections(){
    try{
        const data = await fs.readFile(Data_File, 'utf-8' );
        if (!data.trim()) return [];
        return JSON.parse(data);
    } catch (err){
        if (err.code === "ENOENT") return [];
        throw err;
    }
}
 
export async function saveCollection(collection){
    await fs.writeFile(Data_File, JSON.stringify(collection, null, 2));
}

export async function createCollection(data, residentId){
    const collection = await readCollections();

    const newCollection =  {
    id: Date.now().toString(),
    residentId: residentId,
    assignedCollectorId: null,
    wasteCategory: data.wasteCategory,
    estimatedQuantity: data.estimatedQuantity,
    preferredCollectionDate: data.preferredCollectionDate,
    scheduledDate: null,
    additionalInstructions: data.additionalInstructions || '',
    status: 'pending',
    failureReason: null,
    completedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  collection.push(newCollection);
  saveCollection(collection);
  return newCollection;
}

export async function findCollectionById(id){
    const collection = await readCollections();
    return collection.find(c => c.id === id);
}

export async function findAllCollections(filters = {}){
    const collections = await readCollections();
    let result = collections;


    if (filters.status) {
        result = result.filter(c => c.status === filters.status);
    }

    if (filters.residentId) {
        result = result.filter(c => c.residentId === filters.residentId);
    }

    if (filters.assignedCollectorId) {
        result = result.filter(c => c.assignedCollectorId === filters.assignedCollectorId);
    }

    if (filters.wasteCategory) {
        result = result.filter(c => c.wasteCategory === filters.wasteCategory);
    }

   // Search 
    if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        filtered = filtered.filter(c =>
        (c.area && c.area.toLowerCase().includes(searchLower)) ||
        (c.residentName && c.residentName.toLowerCase().includes(searchLower)) ||
        (c.wasteCategory && c.wasteCategory.toLowerCase().includes(searchLower))
        );
    }

    // Pagination
    const page = parseInt(filters.page) || 1;
    const limit = Math.min(parseInt(filters.limit) || 10, 50);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginated = filtered.slice(startIndex, endIndex);
    const totalPages = Math.ceil(filtered.length / limit);


    return {
        data: paginated,
        total: filtered.length,
        currentPage: page,
        totalPages: totalPages
    };    
}

const allowedTransitions = {
  pending: ['assigned', 'cancelled'],
  assigned: ['accepted', 'cancelled'],
  accepted: ['in-progress', 'cancelled'],
  'in-progress': ['completed', 'failed'],
  completed: [],
  failed: [],
  cancelled: []
}

export async function updateCollectionStatus(id, newStatus, extraData = {}){
    const collections = await readCollections();
    const index = collections.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    const collection = collections[index];
    const currentStatus = collection.status;

    const allowed = allowedTransitions[currentStatus];
    if (!allowed.includes(newStatus)) throw new Error(`cannot change status from ${currentStatus} to ${newStatus}`);

    collection.status = newStatus;
    collection.updatedAt = new Date().toISOString();

    if (newStatus === "completed") {
        collection.completedAt = new Date().toISOString();
    }

    if (newStatus === "failed") {
        collection.failureReason = extraData.failureReason || "No reason provided";
    }

    if (extraData.scheduledDate){
        collection.scheduledDate = extraData.scheduledDate;
    }

    collections[index] = collection;
    await saveCollection(collections);

  // Auto-notify resident
  const updatedCollection = collections[index];

  await createNotification({
    userId: updatedCollection.residentId,
    title: 'Collection Update',
    message: `Your collection is now ${updatedCollection.status}`,
    type: 'collection',
    relatedId: updatedCollection.id
  });

    return collection
}

export async function assignedCollector(id, collectorId, scheduledDate){
    const collections = await readCollections();
    const index = collections.findIndex(c => c.id === id);
    if (index === -1) return null;

    const collection = collections[index];
    collection.assignedCollectorId = collectorId;
    collection.scheduledDate = scheduledDate || collection.preferredCollectionDate;
    collection.updatedAt = new Date().toISOString();

    if (collection.status === "pending"){
        collection.status = "assigned";
    }

    collections[index] = collection;
    await saveCollection(collections);
    return collection;
}