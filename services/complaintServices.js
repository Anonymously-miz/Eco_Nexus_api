import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { findUserById } from './userService.js';
import { getScheduleById } from './scheduleService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.join(__dirname, '..', 'data', 'complaint.json');

async function readComplaints() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    if (!data.trim()) return [];
    return JSON.parse(data);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function saveComplaints(complaints) {
  await fs.writeFile(DATA_FILE, JSON.stringify(complaints, null, 2));
}

export async function createComplaint(data, residentId) {
  const complaints = await readComplaints();

  // Step 1: Get resident (from token, not from body)
  const resident = await findUserById(residentId);
  if (!resident) {
    throw new Error('Resident not found');
  }

  let collectorId = data.collectorId;
  let area = data.area;
  let dayOfWeek = null;
  let scheduleId = data.scheduleId || null;

  if (data.scheduleId) {
    const schedule = await findScheduleById(data.scheduleId);
    if (!schedule) {
      throw new Error('Schedule not found');
    }
    // Schedule wins - override body values with schedule truth
    collectorId = schedule.collectorId;
    area = schedule.area;
    dayOfWeek = schedule.dayOfWeek;
  }

  // Step 3: Check collector exists and is really a collector
  const collector = await findUserById(collectorId);
  if (!collector) {
    throw new Error('Collector not found');
  }
  if (collector.role !== 'collector') {
    throw new Error('User is not a collector');
  }

  const newComplaint = {
    id: Date.now().toString(),
    residentId: resident.id,
    residentName: resident.name,
    scheduleId: scheduleId,
    assignedCollectorId: assignedCollector.id,
    collectorName: collector.name,
    area: area,
    dayOfWeek: dayOfWeek,
    type: data.type,
    description: data.description,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  complaints.push(newComplaint);
  await saveComplaints(complaints);
  return newComplaint;
}

export async function findAllComplaints(filters = {}) {
  const complaints = await readComplaints();
  let result = complaints;

  if (filters.residentId) {
    result = result.filter(c => c.residentId === filters.residentId);
  }
  if (filters.assignedCollectorId) {
    result = result.filter(c => c.assignedCollectorId === filters.assignedCollectorId);
  }
  if (filters.area) {
    result = result.filter(c => c.area === filters.area);
  }
  if (filters.type) {
    result = result.filter(c => c.type === filters.type);
  }
  if (filters.status) {
    result = result.filter(c => c.status === filters.status);
  }
  if (filters.dayOfWeek) {
    result = result.filter(c => c.dayOfWeek === filters.dayOfWeek);
  }
  return result;
}

export async function findComplaintById(id) {
  const complaints = await readComplaints();
  return complaints.find(c => c.id === id);
}

export async function updateComplaintStatus(id, newStatus) {
  const complaints = await readComplaints();
  const index = complaints.findIndex(c => c.id === id);
  if (index === -1) return null;

  const currentStatus = complaints[index].status;

  const allowedTransitions = {
    open: ['in_progress'],
    in_progress: ['resolved'],
    resolved: []
  };

  if (!allowedTransitions[currentStatus].includes(newStatus)) {
    throw new Error(`Cannot change status from ${currentStatus} to ${newStatus}`);
  }

  complaints[index].status = newStatus;
  complaints[index].updatedAt = new Date().toISOString();
  await saveComplaints(complaints);
  return complaints[index];
}