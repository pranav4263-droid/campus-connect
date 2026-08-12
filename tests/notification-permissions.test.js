const test = require('node:test');
const assert = require('node:assert/strict');

const { canSendNotifications, buildTargetIds } = require('../src/controllers/notificationController');

test('students are blocked from sending notifications', () => {
  assert.equal(canSendNotifications({ role: { name: 'student' } }), false);
  assert.equal(canSendNotifications({ role: { name: 'faculty' } }), true);
  assert.equal(canSendNotifications({ role: { name: 'admin' } }), true);
  assert.equal(canSendNotifications({ role: { name: 'manager' } }), true);
});

test('target ids can be built for broadcasts and specific recipients', () => {
  const users = [
    { _id: 'u1', role: { name: 'student' } },
    { _id: 'u2', role: { name: 'student' } },
    { _id: 'u3', role: { name: 'faculty' } },
    { _id: 'u4', role: { name: 'admin' } },
  ];

  assert.deepEqual(buildTargetIds({ target: 'all' }, users), ['u1', 'u2', 'u3', 'u4']);
  assert.deepEqual(buildTargetIds({ target: 'students' }, users), ['u1', 'u2']);
  assert.deepEqual(buildTargetIds({ target: 'faculty' }, users), ['u3']);
  assert.deepEqual(buildTargetIds({ recipient: 'u4' }, users), ['u4']);
  assert.deepEqual(buildTargetIds({ recipients: ['u1', 'u3'] }, users), ['u1', 'u3']);
});
