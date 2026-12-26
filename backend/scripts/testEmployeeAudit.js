
const assert = require("node:assert/strict");
const {
  buildEmployeeAuditChanges
} = require("../controllers/employeeController");

const oldEmployee = {
  employee_code: "EMP001",
  full_name: "Test Employee",
  phone: "9999999999",
  employment_status: "ACTIVE"
};

const updatedEmployee = {
  employee_code: "EMP001",
  full_name: "Updated Employee",
  phone: "8888888888",
  employment_status: "ACTIVE"
};

const result = buildEmployeeAuditChanges(
  oldEmployee,
  updatedEmployee
);

assert.ok(result, "Audit helper should return a result");

assert.equal(
  result.oldValues.full_name,
  "Test Employee",
  "Old name should be recorded"
);

assert.equal(
  result.newValues.full_name,
  "Updated Employee",
  "New name should be recorded"
);

assert.ok(
  !("phone" in result.oldValues) &&
  !("phone" in result.newValues),
  "Phone must not be included in audit logs"
);

assert.ok(
  !("employee_code" in result.oldValues) &&
  !("employee_code" in result.newValues),
  "Unchanged fields must not be recorded"
);

console.log("PASS: Changed name is recorded.");
console.log("PASS: Phone number is excluded.");
console.log("PASS: Unchanged fields are excluded.");
console.log("All employee audit tests passed.");
