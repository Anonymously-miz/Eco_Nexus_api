import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { findUserById } from "./userServices.js"
import { createNotification } from './notificationsService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const Data_File = path.join(__dirname, '..', 'data', 'schedule.json');

export async function readSchedule(){
    try{
        const data = await fs. readFile(Data_File, "utf-8");
        if (!data.trim()) return [];
        return JSON.parse(data);
    } catch (err){
        if (err.code === "ENOENT") return [];
        throw Error;
    }
}

export async function saveSchedule(schedule){
    await fs.writeFile(Data_File, JSON.stringify(schedule, null, 2));
}

export async function createSchedule(data){
    const schedule = await readSchedule();


    // check if collector exists
    const collector = await findUserById(data.assignedCollectorId);
    if (!collector) throw new Error("Collector not Found");
    if (collector.role !== 'collector') throw new Error ('User is not a Collector');

    // check if collector's schedule overlaps with new schedule
    const hasOverlap = schedule.some(s => {
    if (s.assignedCollectorId !== data.assignedCollectorId) return false;
    if (s.dayOfWeek !== data.dayOfWeek) return false;
    if (!s.isActive) return false;

    // Times overlap if: newStart < existingEnd AND newEnd > existingStart
    return data.startTime < s.endTime && data.endTime > s.startTime;
    });

    if (hasOverlap) {
    throw new Error('Collector already has a schedule at this time');
    };


    const newSchedule = {
    id: Date.now().toString(),
    assignedCollectorId: data.assignedCollectorId,
    assignedCollectorName: collector.assignedCollectorName,
    area: data.area,
    dayOfWeek: data.dayOfWeek,
    startTime: data.startTime,
    endTime: data.endTime,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
    }

    schedule.push(newSchedule);
    await saveSchedule(schedule);

      
    await createNotification({
      userId: newSchedule.collectorId,
      title: 'New Schedule Assigned',
      message: `You have a new schedule: ${newSchedule.dayOfWeek} ${newSchedule.startTime}-${newSchedule.endTime} in ${newSchedule.area}`,
      type: 'schedule',
      relatedId: newSchedule.id
      }
    );

    return newSchedule;
}

export async function findScheduleById (id){
    const schedule = await readSchedule();
    return schedule.find(s => s.id === id);
};


export async function findAllSchedules(filters = {}) {
  const schedules = await readSchedules();
  let result = schedules;

  if (filters.assignedCollectorId) {
    result = result.filter(s => s.assignedCollectorId === filters.assignedCollectorId);
  }
  if (filters.area) {
    result = result.filter(s => s.area === filters.area);
  }
  if (filters.dayOfWeek) {
    result = result.filter(s => s.dayOfWeek === filters.dayOfWeek);
  }
  if (filters.isActive !== undefined) {
    result = result.filter(s => s.isActive === filters.isActive);
  }

  // Search 
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(s =>
      (s.area && s.area.toLowerCase().includes(searchLower)) ||
      (s.assignedCollectorName && s.assignedCollectorName.toLowerCase().includes(searchLower)) ||
      (s.dayOfWeek && s.dayOfWeek.toLowerCase().includes(searchLower))
    );
  }

  //  Pagination 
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

};

export async function deactivateSchedule(id){
    const schedules = await readSchedule();
    const index = schedules.findIndex(s => s.id === id);
    if (index === -1) return null,

    schedules[index].isActive = false
    schedules[index].updatedAt = new Date(). toISOString();
    await saveSchedule(schedules);
    return schedules[index];
};




