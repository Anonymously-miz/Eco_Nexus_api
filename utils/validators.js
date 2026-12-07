function isEmpty(value){
    return value === undefined || value === null || (typeof value === "string" && value.trim()==='');   
};

export function validateUser(data) {
    if (!data || typeof data !== 'object') {
    return { valid: false, message: 'Invalid user data' };
    }

    if (isEmpty(data.name)){
        return {valid: false, message: "name is required"};
    }
    if (typeof data.name !== 'string'){
        return {valid: false, message: "name must be a string"};
    }
    if (isEmpty(data.email)){
        return {valid: false, message: "email is required"};
    }
    if (typeof data.email !== 'string' || !data.email.includes('@')){
        return {valid: false, message: "email must be valid and a string"};
    }
    if (isEmpty(data.password)){
        return {valid: false, message: "password is required"};
    }
    if (typeof data.password !== 'string' || data.password.length < 8){
        return {valid: false, message: "password must be string and atleast 8 characters long"};
    }
    if (isEmpty(data.role)){
        return {valid: false, message: "role is required"};
    }
    const allowedRoles = ["resident", "administrator", "collector"];
    if (!allowedRoles.includes(data.role)){
        return {message: "role must be resident, administrator or collector"};
    }
    if (isEmpty(data.phone)){
        return {valid: false, message: "phone is required"};
    }
    if (typeof data.phone !== 'string'){
        return {valid: false, message: "phone must be a string"};
    }
    if (isEmpty(data.area)){
        return {valid: false, message: "area is required"};
    }
    return {valid: true};

}

// Validate login data for LOGIN
export function validateLogin(data) {
  if (!data || typeof data !== 'object') {
    return { valid: false, message: 'Invalid login data' };
  }

  if (isEmpty(data.email)) {
    return { valid: false, message: 'Email is required' };
  }

  if (!data.email.includes('@')) {
    return { valid: false, message: 'Email must be valid' };
  }

  if (isEmpty(data.password)) {
    return { valid: false, message: 'Password is required' };
  }

  return { valid: true };
}

export function validateCollection(data){
    if (!data || typeof data !== 'object') {
    return { valid: false, message: 'Invalid collection data' };
    }    
    if (isEmpty(data.wasteCategory)){
        return {valid: false, message: "Waste Category is required"};
    }

    if (typeof data.wasteCategory !== "string"){
        return ({valid: false, message: "waste category must be a string"});
    }

    const allowedCategories = ['household', 'plastic', 'organic', 'hazardous', 'other'];
    if (!allowedCategories.includes(data.wasteCategory)) {
    return { valid: false, message: 'Waste category must be household, plastic, organic, hazardous, or other' };
    }

    if (typeof data.wasteCategory !== "string"){
        return ({valid: false, message: "waste category must be a string"});
    }

    if (isEmpty(data.estimatedQuantity)) return {valid: false, message: "Quantity is required"};

    if (typeof data.estimatedQuantity !== 'number' || data.estimatedQuantity <= 0 ) return {valid: false, message: "Estimated Quantity must be a number and number must be greater than zero"};

    if (isEmpty(data.preferredCollectionDate)) return {valid: false, message: "Preferred Collection Date is required"};

    if (typeof data.preferredCollectionDate !== "string") return {valid: false, message: "Collection Date must be a string"};

    if (data.additionalInstructions !== undefined || data.additionalInstructions !== null){
        if (typeof data.additionalInstructions !== 'string') return {valid: false, message: "Additional Instruction must be string"};
    }

    return {valid: true}
}

export function validateSchedule(data){
    if (!data || typeof data !== 'object') return {valid: false, message: "Invalid Schedule Date"};

    if (isEmpty(data.assignedCollectorId)) return {valid: false, message: "Collector ID is required"};

    if(typeof data.assignedCollectorId !== 'string') return {valid: false, message: "Collector ID must be a string"};

    if (isEmpty(data.area)) return {valid: false, message: "Area/Location is required"};

    if(typeof data.area !== 'string') return {valid: false, message: "Area/Location must be a string"};

    if (isEmpty(data.dayOfWeek)) return {valid: false, message: "A Collection day is required"};

    const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    if (!validDays.includes(data.dayOfWeek)) return {valid: false, message: "Day of week must be Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday"};

    if(typeof data.dayOfWeek !== 'string') return {valid: false, message: "Collection day must be a string"};

    if (isEmpty(data.startTime)) return {valid: false, message: "Collection start time is required"};

    if(typeof data.startTime !== 'string') return {valid: false, message: "Collection start time must be a string"};

    if (isEmpty(data.endTime)) return {valid: false, message: "Collection end time is required"};

    if(typeof data.endTime !== 'string') return {valid: false, message: "Collection end time must be a string"};

    if (data.endTime <= data.startTime) {
    return { valid: false, message: 'Collection end time must be after start time' };
  }
  return {valid: true}
}

export function validateComplaint(data){
    if (!data || typeof data !== 'object') return {valid: false, message: "invalid complaint data"};

    if (isEmpty(data.scheduleId) && isEmpty(data.assignedCollectorId)) return { valid: false, message: "Schedule ID or Collector ID is required" };

    if (!isEmpty(data.scheduleId) && typeof data.id !== 'string') return {valid: false, message: "Schedule ID must be a string"};

    if (!isEmpty(data.assignedCollectorId) && typeof data.assignedCollectorId !== 'string') return {valid: false, message: "collector's ID must be a string"};

    if (isEmpty(data.scheduleId) && isEmpty(data.area)) return { valid: false, message: "Area is required when Schedule ID is not provided" };
    if (!isEmpty(data.area) && typeof data.area !== 'string') return { valid: false, message: "Area must be a string" };

    if (isEmpty(data.type)) return {valid: false, message: "Type is required"};

    if (typeof data.type !== 'string') return {valid: false, message: "Type must be string"};

    const allowedType = ['missed_collection', 'late_collection', 'rude_behavior', 'other'];
    if (!data.type.includes(allowedType)) return {valid: false, message: "Type must be missed_collection, late_collection, rude_behavior or other"};

    if (isEmpty(data.description)) return { valid: false, message: 'Description is required' };
    
    if (data.description.trim().length < 30) return { valid: false, message: 'Description must be at least 30 characters' };

    return {valid: true};
}

export function validateNotification(data) {
  if (!data || typeof data !== 'object') return { valid: false, message: 'Invalid notification data' };

  if (isEmpty(data.userId)) return { valid: false, message: 'User ID is required' };

  if (typeof data.userId !== 'string') return { valid: false, message: 'User ID must be a string' };

  if (isEmpty(data.title)) return { valid: false, message: 'Title is required' };

  if (data.title.trim().length > 100) return { valid: false, message: 'Title must be at most 100 characters' };

  if (isEmpty(data.message)) return { valid: false, message: 'Message is required' };
  
  if (data.message.trim().length < 5) return { valid: false, message: 'Message must be at least 5 characters' };

  const allowedTypes = ['schedule', 'complaint', 'collection', 'general'];
  if (isEmpty(data.type)) return { valid: false, message: 'Notification type is required' };

  if (typeof data.type !== 'string') return { valid: false, message: 'Notification type must be a string' };

  if (!allowedTypes.includes(data.type)) return { valid: false, message: 'Invalid notification type' };

  if (!isEmpty(data.relatedId) && typeof data.relatedId !== 'string') return { valid: false, message: 'Related ID must be a string' };

  return { valid: true };
}