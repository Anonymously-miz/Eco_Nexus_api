function isEmpty(value){
    return value === undefined || value === null || (typeof value === "string" && value.trim()==='');   
};

export function validateUser(data) {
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