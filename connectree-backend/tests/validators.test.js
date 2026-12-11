const test = require('node:test');
const assert = require('node:assert/strict');
const {sanitizeText, normalizeEmail, validateRequired, validateEmail, validatePassword} = require('../utils/validators');

test('sanitizeText trims spaces and returns empty string for non-strings', () => {
    assert.equal(sanitizeText('  Cairo  '), 'Cairo')
    assert.equal(sanitizeText(null), '')
    assert.equal(sanitizeText(123), '')
})

test('normalizeEmail trims and lowercases email', () => {
    assert.equal(normalizeEmail('  Test@Example.COM '), 'test@example.com')
    assert.equal(normalizeEmail(undefined), '')
})

test('validateRequired catches missing or blank fields', () => {
    assert.equal(validateRequired({title: 'Tree day', cause: 'Environment'}, ['title', 'cause']), null)
    assert.equal(validateRequired({title: '   ', cause: 'Environment'}, ['title', 'cause']), 'title is required')
})

test('validateEmail accepts valid emails and rejects bad ones', () => {
    assert.equal(validateEmail('volunteer@test.com'), null)
    assert.equal(validateEmail(''), 'Email is required')
    assert.equal(validateEmail('not-an-email'), 'Invalid email format')
})

test('validatePassword enforces length and character rules', () => {
    assert.equal(validatePassword('Password123!'), null)
    assert.equal(validatePassword('short1!'), 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol')
    assert.equal(validatePassword('a'.repeat(73)), 'Password must be 72 characters or fewer')
})
