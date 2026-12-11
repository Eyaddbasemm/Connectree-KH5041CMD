const test = require('node:test');
const assert = require('node:assert/strict');
const signToken = require('../utils/signToken');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret-key';

function makeRes(){
    const res = {
        statusCode: 200,
        body: null,
        status(code){
            this.statusCode = code
            return this
        },
        json(data){
            this.body = data
            return this
        }
    }
    return res
}

function makeReq({token, ua = 'Chrome/1.0', origin = 'http://localhost:5173', clientId = 'browser-1'} = {}){
    const headers = {
        'user-agent': ua,
        'origin': origin,
        'x-client-id': clientId
    }
    return {
        cookies: token ? {authToken: token} : {},
        get(name){
            return headers[name.toLowerCase()] || ''
        }
    }
}

test('authenticate rejects requests without an authToken cookie', () => {
    const req = makeReq()
    const res = makeRes()
    let nextCalled = false

    authenticate(req, res, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
})

test('authenticate accepts a token when browser headers match', () => {
    const token = signToken({id: 5, role: 'volunteer', clientId: 'browser-1', userAgent: 'Chrome/1.0', origin: 'http://localhost:5173'})
    const req = makeReq({token})
    const res = makeRes()
    let nextCalled = false

    authenticate(req, res, () => { nextCalled = true })

    assert.equal(nextCalled, true)
    assert.equal(req.user.id, 5)
    assert.equal(req.user.role, 'volunteer')
})

test('authenticate rejects a token used from a different browser or client id', () => {
    const token = signToken({id: 5, role: 'volunteer', clientId: 'browser-1', userAgent: 'Chrome/1.0', origin: 'http://localhost:5173'})
    const req = makeReq({token, clientId: 'other-browser'})
    const res = makeRes()
    let nextCalled = false

    authenticate(req, res, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 401)
})

test('authorizeRoles blocks users without the required role', () => {
    const middleware = authorizeRoles('admin')
    const req = {user: {id: 5, role: 'volunteer'}}
    const res = makeRes()
    let nextCalled = false

    middleware(req, res, () => { nextCalled = true })

    assert.equal(nextCalled, false)
    assert.equal(res.statusCode, 403)
})
