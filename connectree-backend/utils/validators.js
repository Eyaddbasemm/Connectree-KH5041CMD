

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/


function sanitizeText(value){

    if(typeof value !== 'string'){
        return ''
    }
    return value.trim()

}

function normalizeEmail(value){

    if(typeof value !== 'string'){
        return ''
    }
    return value.trim().toLowerCase()
}

function validateRequired(fields, requiredKeys){

    for(const key of requiredKeys){
        if(typeof fields[key] !== 'string' || !fields[key].trim()){
            return `${key} is required`
        }
    }
    return null
}

function validateEmail(email){

    if(typeof email !== 'string' || !email.trim()){
        return 'Email is required'
    }
    if(!emailRegex.test(email.trim())){
        return 'Invalid email format'
    }
    return null
}

function validatePassword(password){

    if(typeof password !== 'string' || !password){
        return 'Password is required'
    }
    if(password.length > 72){
        return 'Password must be 72 characters or fewer' //bcrypt silently truncates inputs beyond 72 bytes
    }
    if(!passRegex.test(password)){
        return 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol'
    }
    return null
}

module.exports = {
    sanitizeText,
    normalizeEmail,
    validateRequired,
    validateEmail,
    validatePassword

};